import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

interface DonationRecord {
  id: string;
  donor_name: string;
  amount: number;
  unique_code: number;
  total_transfer: number;
  message: string | null;
  proof_url: string | null;
  status: string;
  created_at: string;
}

interface WebhookPayload {
  type: "INSERT" | "UPDATE" | "DELETE";
  table: string;
  schema: string;
  record: DonationRecord;
  old_record: DonationRecord | null;
}

function formatRupiah(num: number): string {
  return `Rp ${Number(num || 0).toLocaleString("id-ID")}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
    const chatId = Deno.env.get("TELEGRAM_ADMIN_CHAT_ID");

    if (!botToken || !chatId) {
      return new Response(
        JSON.stringify({ error: "Missing Telegram environment variables" }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    const payload: WebhookPayload = await req.json();
    const record = payload.record;

    if (!record || payload.type !== "INSERT") {
      return new Response(JSON.stringify({ skipped: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const donorName = escapeHtml(record.donor_name || "Hamba Allah");
    const note = record.message ? escapeHtml(record.message) : "-";
    const proofLine = record.proof_url
      ? `\nBukti transfer: <a href="${record.proof_url}">Lihat Bukti</a>`
      : "\nBukti transfer: Belum diunggah";

    const messageText = [
      "<b>Donasi Baru Masuk (PENDING)</b>",
      `Donatur: <b>${donorName}</b>`,
      `Nominal pokok: ${formatRupiah(record.amount)}`,
      `Kode unik: <code>+${record.unique_code}</code>`,
      `Total transfer: <b>${formatRupiah(record.total_transfer)}</b>`,
      `Pesan: ${note}`,
      proofLine,
    ].join("\n");

    const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
    const tgRes = await fetch(telegramUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: messageText,
        parse_mode: "HTML",
        disable_web_page_preview: false,
        reply_markup: {
          inline_keyboard: [
            [
              { text: "Approve", callback_data: `approve:${record.id}` },
              { text: "Tolak", callback_data: `reject:${record.id}` },
            ],
          ],
        },
      }),
    });

    const tgData = await tgRes.json();
    if (!tgRes.ok || !tgData.ok) {
      return new Response(
        JSON.stringify({ error: "Telegram API error", details: tgData }),
        { status: 502, headers: { "Content-Type": "application/json" } },
      );
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message || "Unexpected error" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
