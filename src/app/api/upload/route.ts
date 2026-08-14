import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const MAX_FILE_SIZE = Number(process.env.MAX_UPLOAD_SIZE_MB || 10) * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set([
  "jpg", "jpeg", "png", "gif", "webp", "avif",
  "pdf", "txt", "csv", "md",
  "doc", "docx", "xls", "xlsx", "ppt", "pptx",
  "zip", "json",
]);

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg", "image/png", "image/gif", "image/webp", "image/avif",
  "application/pdf", "text/plain", "text/csv", "text/markdown",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/zip", "application/json", "application/octet-stream",
]);

export async function POST(request: NextRequest) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  try {
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ error: "Supabase storage is not configured" }, { status: 501, headers: corsHeaders });
    }

    // ── Determine request origin for domain allowlist ──────────────────
    const requestOrigin = request.headers.get("origin") || request.headers.get("referer") || ""
    let originHost = ""
    try {
      if (requestOrigin) originHost = new URL(requestOrigin).origin
    } catch {}

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const formId = formData.get("formId") as string;

    if (!file || !formId) {
      return NextResponse.json({ error: "File and formId are required" }, { status: 400, headers: corsHeaders });
    }

    // ── Validate the form exists, is published, and has a file field ──
    const form = await prisma.form.findUnique({
      where: { id: formId },
      select: { id: true, status: true, tenantId: true, fields: true, settings: true },
    });

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404, headers: corsHeaders });
    }
    if (form.status !== "published") {
      return NextResponse.json({ error: "Form is currently inactive" }, { status: 403, headers: corsHeaders });
    }

    const formFields = (form.fields || []) as any[];
    const hasFileField = formFields.some((f: any) => f.type === "file");
    if (!hasFileField) {
      return NextResponse.json({ error: "This form does not accept file uploads" }, { status: 403, headers: corsHeaders });
    }

    // ── Domain whitelist check (mirrors /api/submit) ───────────────────
    const formSettings = (form.settings as any) || {};
    const rawAllowedDomains: string = formSettings.allowedDomains || "";
    if (rawAllowedDomains.trim()) {
      const allowedList: string[] = rawAllowedDomains
        .split(/[\n,]+/)
        .map((d: string) => d.trim().replace(/\/+$/, ""))
        .filter(Boolean);

      const isAllowed = allowedList.some((allowed: string) => {
        try { return new URL(allowed).origin === originHost } catch { return allowed === originHost }
      });

      // If the form restricts domains, submissions without a valid Origin/Referer are rejected
      if (!isAllowed) {
        logger.warn(`[Security] Blocked upload to form ${formId} from unauthorized origin: ${originHost || "missing"}`)
        return NextResponse.json(
          { error: "This form is not authorized to accept uploads from your domain." },
          { status: 403, headers: corsHeaders }
        );
      }
    }

    // ── Size limit ─────────────────────────────────────────────────────
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File is too large. Maximum size is ${Math.round(MAX_FILE_SIZE / (1024 * 1024))}MB.` },
        { status: 413, headers: corsHeaders }
      );
    }

    // ── Extension + content-type allowlist ─────────────────────────────
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: `File type ".${ext}" is not allowed.` },
        { status: 415, headers: corsHeaders }
      );
    }

    const contentType = file.type || "application/octet-stream";
    if (!ALLOWED_MIME_TYPES.has(contentType)) {
      return NextResponse.json(
        { error: "File type is not allowed." },
        { status: 415, headers: corsHeaders }
      );
    }

    // ── Upload using Supabase REST API ─────────────────────────────────
    const fileName = `${formId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

    const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/uploads/${fileName}`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${supabaseKey}`,
        "apikey": supabaseKey,
        "Content-Type": contentType,
      },
      body: file
    });

    if (!uploadRes.ok) {
      const errorText = await uploadRes.text();
      logger.error("Supabase upload error:", errorText);
      return NextResponse.json({ error: "Failed to upload file to storage" }, { status: 500, headers: corsHeaders });
    }

    // Get public URL
    const publicUrl = `${supabaseUrl}/storage/v1/object/public/uploads/${fileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl
    }, { status: 200, headers: corsHeaders });

  } catch (error) {
    logger.error("Upload failed", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
