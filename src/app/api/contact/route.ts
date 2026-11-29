import { CONTACT_LIMITS } from "@/lib/contact";

export async function POST(req: Request) {
  const input: unknown = await req.json().catch(() => null);
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return Response.json({ error: "Please check your name, email, and message." }, { status: 400 });
  }
  const { name, email, message } = input as Record<string, unknown>;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !message.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    message.length > CONTACT_LIMITS.message ||
    name.length > CONTACT_LIMITS.name ||
    email.length > CONTACT_LIMITS.email
  ) {
    return Response.json({ error: "Please check your name, email, and message." }, { status: 400 });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return Response.json({ error: "Contact delivery is unavailable. Please use email." }, { status: 503 });
  }
  const text = [
    "✉️ Pesan baru dari portfolio",
    "",
    `Nama: ${name.trim()}`,
    `Email: ${email.trim()}`,
    "",
    message.trim(),
  ].join("\n");

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    const result = await res.json().catch(() => null);
    if (!res.ok || result?.ok !== true) throw new Error("Delivery not confirmed");
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Message could not be sent. Please try again or use email." }, { status: 502 });
  }
}
