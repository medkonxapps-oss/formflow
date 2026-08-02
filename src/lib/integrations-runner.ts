import { logger } from "@/lib/logger"
import { google } from "googleapis";
import { Client as NotionClient } from "@notionhq/client";
import Airtable from "airtable";
import * as hubspot from "@hubspot/api-client";
// @ts-ignore
import mailchimp from "@mailchimp/mailchimp_marketing";

export async function runIntegration(integration: any, data: any) {
  const { type, config } = integration;
  const { submissionId, formName, dashboardUrl, payload, meta } = data || {};
  const timestamp = new Date().toISOString();

  try {
    switch (type) {
      case "google_sheets": {
        if (!config.sheetId || !config.clientEmail || !config.privateKey) return;
        const auth = new google.auth.JWT({
          email: config.clientEmail,
          key: config.privateKey.replace(/\\n/g, "\n"),
          scopes: ["https://www.googleapis.com/auth/spreadsheets"]
        });
        const sheets = google.sheets({ version: "v4", auth });
        
        const keys = Object.keys(payload || {});
        const values = Object.values(payload || {}).map(v => typeof v === "object" ? JSON.stringify(v) : String(v));
        
        // Ensure headers exist if this is the first submission
        try {
          const res = await sheets.spreadsheets.values.get({
            spreadsheetId: config.sheetId,
            range: "A1:Z1"
          });
          if (!res.data.values || res.data.values.length === 0) {
            await sheets.spreadsheets.values.append({
              spreadsheetId: config.sheetId,
              range: "A1",
              valueInputOption: "USER_ENTERED",
              requestBody: { values: [keys] },
            });
          }
        } catch (e) {}

        await sheets.spreadsheets.values.append({
          spreadsheetId: config.sheetId,
          range: "A1",
          valueInputOption: "USER_ENTERED",
          requestBody: { values: [values] },
        });
        break;
      }
      
      case "notion": {
        if (!config.apiKey || !config.databaseId) return;
        const notion = new NotionClient({ auth: config.apiKey });
        const properties: Record<string, any> = {};
        
        Object.entries(payload || {}).forEach(([k, v]) => {
          properties[k] = { rich_text: [{ text: { content: String(v) } }] };
        });
        properties["Form Name"] = { title: [{ text: { content: formName || "Submission" } }] };
        properties["Submitted At"] = { date: { start: timestamp } };
        
        await notion.pages.create({
          parent: { database_id: config.databaseId },
          properties
        });
        break;
      }

      case "airtable": {
        if (!config.pat || !config.baseId || !config.tableId) return;
        const base = new Airtable({ apiKey: config.pat }).base(config.baseId);
        
        const recordData: Record<string, any> = {};
        Object.entries(payload || {}).forEach(([k, v]) => {
          recordData[k] = String(v);
        });
        
        await base(config.tableId).create([{ fields: recordData }]);
        break;
      }

      case "hubspot": {
        if (!config.apiKey) return;
        const hubspotClient = new hubspot.Client({ accessToken: config.apiKey });
        const email = payload?.email || payload?.Email;
        
        const properties: Record<string, string> = {};
        Object.entries(payload || {}).forEach(([k, v]) => {
          properties[k.toLowerCase()] = String(v);
        });
        
        if (email) {
          await hubspotClient.crm.contacts.basicApi.create({
            properties: { ...properties, email }
          });
        }
        break;
      }

      case "salesforce": {
        if (!config.oid) return;
        const formData = new URLSearchParams();
        formData.append("oid", config.oid);
        
        Object.entries(payload || {}).forEach(([k, v]) => {
          formData.append(k, String(v));
        });
        
        await fetch("https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8", {
          method: "POST",
          body: formData,
          headers: { "Content-Type": "application/x-www-form-urlencoded" }
        });
        break;
      }

      case "mailchimp": {
        if (!config.apiKey || !config.serverPrefix || !config.listId) return;
        mailchimp.setConfig({ apiKey: config.apiKey, server: config.serverPrefix });
        const email = payload?.email || payload?.Email;
        
        if (email) {
          await mailchimp.lists.addListMember(config.listId, {
            email_address: email,
            status: "subscribed",
            merge_fields: payload
          });
        }
        break;
      }

      case "brevo": {
        if (!config.apiKey || !config.listId) return;
        const email = payload?.email || payload?.Email;
        if (!email) return;
        
        await fetch("https://api.brevo.com/v3/contacts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "api-key": config.apiKey
          },
          body: JSON.stringify({
            email,
            listIds: [Number(config.listId)],
            attributes: payload
          })
        });
        break;
      }

      case "meta_capi": {
        if (!config.apiKey || !config.pixelId) return;
        await fetch(`https://graph.facebook.com/v19.0/${config.pixelId}/events?access_token=${config.apiKey}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: [{
              event_name: "Lead",
              event_time: Math.floor(Date.now() / 1000),
              action_source: "website",
              user_data: {
                client_ip_address: meta?.ip,
                client_user_agent: meta?.userAgent
              }
            }]
          })
        });
        break;
      }

      case "ga4": {
        if (!config.measurementId || !config.apiSecret) return;
        await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${config.measurementId}&api_secret=${config.apiSecret}`, {
          method: "POST",
          body: JSON.stringify({
            client_id: submissionId,
            events: [{
              name: "generate_lead",
              params: { form_name: formName }
            }]
          })
        });
        break;
      }

      case "slack":
      case "discord": {
        if (!config.url) return;
        const text = `*New submission received for ${formName || "your form"}*\n\n` + 
                     Object.entries(payload || {}).map(([k, v]) => `*${k}*: ${v}`).join("\n") +
                     (dashboardUrl ? `\n\n<${dashboardUrl}|View in Dashboard>` : "");
        
        await fetch(config.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(type === "discord" ? { content: text } : { text })
        });
        break;
      }

      case "webhook":
      case "zapier":
      case "make": {
        if (!config.url) return;
        await fetch(config.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event: "submission.created", data, timestamp })
        });
        break;
      }
    }
  } catch (error) {
    logger.error(`Integration ${type} failed:`, error);
  }
}
