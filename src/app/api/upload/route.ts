import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;


export async function POST(request: NextRequest) {
  try {
    // Basic CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ error: "Supabase storage is not configured" }, { status: 501, headers: corsHeaders });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const formId = formData.get("formId") as string;

    if (!file || !formId) {
      return NextResponse.json({ error: "File and formId are required" }, { status: 400, headers: corsHeaders });
    }

    const ext = file.name.split('.').pop() || 'bin';
    const fileName = `${formId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

    // Upload using Supabase REST API
    const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/uploads/${fileName}`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${supabaseKey}`,
        "apikey": supabaseKey,
        "Content-Type": file.type || "application/octet-stream",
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

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
