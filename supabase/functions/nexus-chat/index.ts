import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization") || "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!token) return json({ error: "Bạn cần đăng nhập." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    const model = Deno.env.get("OPENAI_MODEL") || "gpt-4.1-mini";

    if (!supabaseUrl || !supabaseAnonKey || !openaiApiKey) {
      return json({ error: "Máy chủ chưa được cấu hình đầy đủ." }, 500);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) return json({ error: "Phiên đăng nhập không hợp lệ." }, 401);

    // Chỉ tài khoản quản trị NEXUS được gọi endpoint này.
    const { data: isAdmin, error: adminError } = await supabase.rpc("is_nexus_admin");
    if (adminError || isAdmin !== true) return json({ error: "Tài khoản chưa có quyền sử dụng NEXUS AI." }, 403);

    let body: { message?: unknown };
    try {
      body = await req.json();
    } catch {
      return json({ error: "Dữ liệu JSON không hợp lệ." }, 400);
    }

    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) return json({ error: "Tin nhắn không được để trống." }, 400);
    if (message.length > 8000) return json({ error: "Tin nhắn quá dài (tối đa 8.000 ký tự)." }, 400);

    const openaiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        instructions: "Bạn là trợ lý NEXUS AI. Trả lời hữu ích, rõ ràng và an toàn bằng ngôn ngữ người dùng.",
        input: message,
        max_output_tokens: 1200,
      }),
    });

    const result = await openaiResponse.json();
    if (!openaiResponse.ok) {
      console.error("OpenAI API error:", result);
      return json({ error: "OpenAI API từ chối yêu cầu. Hãy kiểm tra cấu hình máy chủ." }, 502);
    }

    const reply = typeof result.output_text === "string"
      ? result.output_text
      : (result.output || [])
          .flatMap((item: any) => item.content || [])
          .filter((part: any) => part.type === "output_text")
          .map((part: any) => part.text)
          .join("\n");

    return json({ reply: reply || "Chưa nhận được nội dung trả lời." });
  } catch (error) {
    console.error("nexus-chat error:", error);
    return json({ error: "Lỗi máy chủ. Vui lòng thử lại sau." }, 500);
  }
});
