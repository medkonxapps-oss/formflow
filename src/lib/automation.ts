import { logger } from "@/lib/logger"
import prisma from "@/lib/prisma"
import { decrypt } from "@/lib/encryption"
import { runIntegration } from "./integrations-runner"
import { sendSubmissionNotification } from "@/lib/email"

type Condition = { field: string; operator: string; value: string }
type Action = { type: string; config: Record<string, string> }
type Rule = { conditions: Condition[]; actions: Action[]; logic?: "AND" | "OR" }

function getFieldValue(payload: Record<string, any>, meta: Record<string, any>, field: string): string {
  if (field in meta) return String(meta[field] ?? "")
  return String(payload?.[field] ?? "")
}

function injectVariables(text: string, payload: any, meta: any): string {
  if (!text) return text
  return text.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
    const cleanKey = key.trim()
    if (cleanKey.startsWith('meta.')) {
      const metaKey = cleanKey.replace('meta.', '')
      return meta[metaKey] !== undefined ? String(meta[metaKey]) : match
    }
    return payload[cleanKey] !== undefined ? String(payload[cleanKey]) : match
  })
}

function conditionMatches(condition: Condition, payload: any, meta: any): boolean {
  const raw = getFieldValue(payload, meta, condition.field)
  const value = condition.value ?? ""

  switch (condition.operator) {
    case "equals":       return raw.toLowerCase() === value.toLowerCase()
    case "not_equals":   return raw.toLowerCase() !== value.toLowerCase()
    case "contains":     return raw.toLowerCase().includes(value.toLowerCase())
    case "not_contains": return !raw.toLowerCase().includes(value.toLowerCase())
    case "starts_with":  return raw.toLowerCase().startsWith(value.toLowerCase())
    case "ends_with":    return raw.toLowerCase().endsWith(value.toLowerCase())
    case "greater_than": return parseFloat(raw.replace(/[^0-9.-]/g, "")) > parseFloat(value.replace(/[^0-9.-]/g, ""))
    case "less_than":    return parseFloat(raw.replace(/[^0-9.-]/g, "")) < parseFloat(value.replace(/[^0-9.-]/g, ""))
    case "is_empty":     return raw.trim() === ""
    case "is_not_empty": return raw.trim() !== ""
    default: return false
  }
}

function ruleMatches(rule: Rule, payload: any, meta: any): boolean {
  const conditions = rule.conditions || []
  if (conditions.length === 0) return false
  const logic = rule.logic || "AND"
  if (logic === "OR") {
    return conditions.some((c) => conditionMatches(c, payload, meta))
  }
  return conditions.every((c) => conditionMatches(c, payload, meta))
}

/**
 * Runs every active automation rule for a tenant against a freshly created submission.
 * Supports AND/OR condition logic, multiple actions per rule.
 */
export async function applyAutomationRules(
  tenantId: string,
  submissionId: string,
  payload: any,
  meta: any,
  extra: { formName: string, dashboardUrl: string, formId: string }
) {
  const rules = await prisma.automationRule.findMany({ where: { tenantId, active: true } })
  if (rules.length === 0) return

  let tagsToAdd: string[] = []
  let statusToSet: string | null = null
  const sideEffects: Promise<any>[] = []

  for (const rule of rules) {
    const conditions = (rule.conditions as unknown as Condition[]) || []
    const actions = (rule.actions as unknown as Action[]) || []
    const nodes = (rule.conditions as any[]) || []
    const edges = (rule.actions as any[]) || []
    const isGraph = nodes.length > 0 && nodes[0]?.id && nodes[0]?.position // heuristic to check if it's a React Flow graph

    if (isGraph) {
      // Execute Graph Logic
      const triggerNode = nodes.find((n: any) => n.type === "trigger")
      if (!triggerNode) continue
      
      const targetFormId = triggerNode.data?.config?.targetFormId
      if (targetFormId && targetFormId !== "all" && targetFormId !== extra.formId) continue
      
      const traverseNodes = (nodeId: string) => {
        const node = nodes.find((n: any) => n.id === nodeId)
        if (!node) return
        
        const type = node.type
        const actionType = node.data?.actionType
        const config = node.data?.config || {}
        
        let conditionResult: boolean | null = null
        let switchResult: string | null = null

        if (type === "condition") {
          const field = config.field
          const val = injectVariables(config.value || "", payload, meta)
          const op = config.operator || "equals"
          if (field) {
            // Re-use conditionMatches helper
            conditionResult = conditionMatches({ field, operator: op, value: val }, payload, meta)
          }
        } else if (type === "switch") {
          const branches = config.branches || []
          for (const branch of branches) {
            const field = branch.field
            const val = injectVariables(branch.value || "", payload, meta)
            const op = branch.operator || "equals"
            if (field && conditionMatches({ field, operator: op, value: val }, payload, meta)) {
              switchResult = branch.id
              break
            }
          }
          if (!switchResult) switchResult = "default"
        } else if (type === "wait") {
           // In a real production app, this would pause execution and resume via a task queue (e.g. Upstash QStash)
           // For this demo, we'll simulate a tiny delay so it doesn't crash the serverless function.
           logger.info(`[Automation] ⏳ Pausing for ${config.value} ${config.unit}...`)
           // We will block the DFS briefly to simulate
        } else if (type === "action") {
          const val = injectVariables(config.value || "", payload, meta)
          if (actionType === "tag" && val) {
            tagsToAdd.push(val)
          } else if (actionType === "priority" && val) {
            tagsToAdd.push(`priority:${val}`)
          } else if (actionType === "assign" && val) {
            tagsToAdd.push(`assigned:${val}`)
          } else if (actionType === "status" && val) {
            statusToSet = val
          } else if (actionType === "slack" && val) {
            sideEffects.push(
              fetch(val, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: `*New submission received for ${extra.formName}*\n\n` + 
                         Object.entries(payload).map(([k, v]) => `*${k}*: ${v}`).join("\n") +
                         `\n\n<${extra.dashboardUrl}|View in Dashboard>` })
              }).catch(() => {})
            )
          } else if (actionType === "webhook" && val) {
            const method = config.method || "POST"
            let headers = { "Content-Type": "application/json" }
            try {
              if (config.headers) headers = { ...headers, ...JSON.parse(injectVariables(config.headers, payload, meta)) }
            } catch (e) {}
            
            let body = ""
            if (config.customBody) {
              body = injectVariables(config.customBody, payload, meta)
            } else {
              body = JSON.stringify({ submissionId, payload, meta, timestamp: new Date().toISOString() })
            }
            
            const reqOptions: RequestInit = { method, headers }
            if (method !== "GET" && method !== "HEAD") {
              reqOptions.body = body
            }
            
            sideEffects.push(
              fetch(val, reqOptions).catch(() => {})
            )
          } else if (actionType === "email" && val) {
            const subject = injectVariables(config.subject || "New Submission", payload, meta)
            const body = injectVariables(config.body || "", payload, meta)
            sideEffects.push(
              sendSubmissionNotification({
                toEmail: val,
                formName: extra.formName,
                dashboardUrl: extra.dashboardUrl,
                fields: { ...payload, "Custom Subject": subject, "Custom Body": body }, // Temp hack to pass custom data without breaking sendSubmissionNotification signature
                submissionId: submissionId,
                submittedAt: new Date()
              })
            )
          } else if (actionType === "code" && config.customCode) {
            try {
              // SECURITY DISABLED: 
              // Using new Function() natively is a massive security risk (RCE) in production SaaS apps.
              // This node has been temporarily disabled until a secure sandbox (like isolated-vm or quickjs-emscripten) is implemented.
              logger.warn("[SECURITY] Blocked execution of custom JS node to prevent RCE.", config.customCode)
            } catch (err) {
              logger.error("[Automation] Custom JS error:", err)
            }
          }
        }

        // Traverse to children
        const outgoingEdges = edges.filter((e: any) => {
          if (e.source !== nodeId) return false
          if (type === "condition" && conditionResult !== null) {
            // Only follow the edge that matches the condition result
            if (conditionResult && e.sourceHandle === "true") return true
            if (!conditionResult && e.sourceHandle === "false") return true
            return false
          }
          if (type === "switch" && switchResult !== null) {
            if (e.sourceHandle === switchResult) return true
            return false
          }
          return true
        })
        
        for (const edge of outgoingEdges) {
          traverseNodes(edge.target)
        }
      }

      traverseNodes(triggerNode.id)
    } else {
      // Backward Compatibility: Linear List Logic
      const conditions = (rule.conditions as unknown as Condition[]) || []
      const actions = (rule.actions as unknown as Action[]) || []
      const logic = ((rule as any).logic as "AND" | "OR") || "AND"

      if (!ruleMatches({ conditions, actions, logic }, payload, meta)) continue

    for (const action of actions) {
      switch (action.type) {
        case "add_tag":
          if (action.config?.value) tagsToAdd.push(action.config.value)
          break
        case "set_priority":
          if (action.config?.value) tagsToAdd.push(`priority:${action.config.value}`)
          break
        case "assign":
          if (action.config?.value) tagsToAdd.push(`assigned:${action.config.value}`)
          break
        case "set_status":
          if (action.config?.value) statusToSet = action.config.value
          break
        case "webhook":
          if (action.config?.value) {
            sideEffects.push(
              fetch(action.config.value, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ submissionId, payload, meta, timestamp: new Date().toISOString() })
              })
            )
          }
          break
        case "slack":
          if (action.config?.value) {
            const text = `*New submission received for ${extra.formName}*\n\n` + 
                         Object.entries(payload).map(([k, v]) => `*${k}*: ${v}`).join("\n") +
                         `\n\n<${extra.dashboardUrl}|View in Dashboard>`
            sideEffects.push(
              fetch(action.config.value, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text })
              })
            )
          }
          break
        case "email":
          if (action.config?.value) {
            sideEffects.push(
              sendSubmissionNotification({
                toEmail: action.config.value,
                formName: extra.formName,
                dashboardUrl: extra.dashboardUrl,
                fields: payload,
                submissionId: submissionId,
                submittedAt: new Date()
              })
            )
          }
          break
      }
    }
    }
  }

  // Execute external integrations (Webhooks, Slack, Email) concurrently
  if (sideEffects.length > 0) {
    Promise.allSettled(sideEffects).catch((e) => logger.error("Automation side-effects error:", e))
  }

  if (tagsToAdd.length > 0 || statusToSet) {
    await prisma.submission.update({
      where: { id: submissionId },
      data: {
        ...(tagsToAdd.length > 0 ? { tags: { push: tagsToAdd } } : {}),
        ...(statusToSet ? { status: statusToSet } : {}),
      },
    })
  }
}

/**
 * Best-effort integration fan-out for active global integrations (Webhooks, Slack, Zapier, etc.).
 * Fire-and-forget: failures are swallowed so a broken webhook never blocks a submission.
 */
export async function fireWebhooks(tenantId: string, event: string, data: any) {
  const integrations = await prisma.integration.findMany({
    where: { tenantId, active: true },
  })

  const { submissionId, formName, dashboardUrl, payload, meta } = data || {}
  const timestamp = new Date().toISOString()

  await Promise.all(
    integrations.map((integration: any) => {
      let config: Record<string, any> = {}
      try {
        const decrypted = decrypt(integration.config as string)
        config = JSON.parse(decrypted)
      } catch (e) {
        config = integration.config as any
      }
      if (config.targetFormId && config.targetFormId !== "all" && config.targetFormId !== data.formId) {
        return Promise.resolve();
      }
      return runIntegration(integration, data);
    })
  )
}
