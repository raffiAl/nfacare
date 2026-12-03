import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

interface TelegramCallbackQuery {
  id: string;
  from: { id: number; username?: string; first_name?: string };
  message?: {
    message_id: number;
    chat: { id: number };
    text?: string;
  };
  data?: string;
}

interface TelegramUpdate {
  update_id: number;
  callback_query?: TelegramCallbackQuery;
}

async function answerCallback(
  botToken: string,
  callbackQueryId: string,
  text: string,
) {
  await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      callback_query_id: callbackQueryId,
      text,
      show_alert: false,
    }),
  });
}

async function editMessageStatus(
  botToken: string,
  chatId: number,
  messageId: number,
  originalText: string,
  statusLabel: string,
) {
  const cleanBaseText = originalText.split("\n\nStatus diperbarui:")[0];
  const updatedText = `${cleanBaseText}\n\n<b>Status diperbarui: ${statusLabel}</b>`;

  await fetch(`https://api.telegram.org/bot${botToken}/editMessageText`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      message_id: messageId,
      text: updatedText,
      parse_mode: "HTML",
      reply_markup: { inline_keyboard: [] },
    }),
  });
}

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const adminChatId = Deno.env.get("TELEGRAM_ADMIN_CHAT_ID");
  const webhookSecret = Deno.env.get("TELEGRAM_WEBHOOK_SECRET");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (
    !botToken ||
    !adminChatId ||
    !webhookSecret ||
    !supabaseUrl ||
    !serviceRoleKey
  ) {
    return new Response(
      JSON.stringify({ error: "Missing required environment variables" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const incomingSecret = req.headers.get("x-telegram-bot-api-secret-token");
  if (!incomingSecret || incomingSecret !== webhookSecret) {
    return new Response(
      JSON.stringify({ error: "Unauthorized webhook secret" }),
      {
        status: 401,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  try {
    const update: TelegramUpdate = await req.json();
    const cb = update.callback_query;

    if (!cb || !cb.data || !cb.message) {
      return new Response(JSON.stringify({ ok: true, ignored: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const chatId = cb.message.chat.id;
    const messageId = cb.message.message_id;
    const baseText = cb.message.text || "Donasi";

    if (String(chatId) !== String(adminChatId)) {
      await answerCallback(botToken, cb.id, "Akses ditolak: bukan chat admin.");
      return new Response(JSON.stringify({ ok: false, forbidden: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const [action, donationId] = cb.data.split(":");
    if (!donationId || (action !== "approve" && action !== "reject")) {
      await answerCallback(botToken, cb.id, "Aksi tidak dikenali.");
      return new Response(JSON.stringify({ ok: true, invalid_action: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const nextStatus = action === "approve" ? "VERIFIED" : "REJECTED";
    const statusLabel =
      action === "approve" ? "VERIFIED (Disetujui)" : "REJECTED (Ditolak)";

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });

    const { data: existing, error: fetchError } = await supabaseAdmin
      .from("donations")
      .select("id, status")
      .eq("id", donationId)
      .single();

    if (fetchError || !existing) {
      await answerCallback(botToken, cb.id, "Data donasi tidak ditemukan.");
      return new Response(JSON.stringify({ error: "Donation not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (existing.status !== "PENDING") {
      await editMessageStatus(
        botToken,
        chatId,
        messageId,
        baseText,
        `${existing.status} (Sudah diproses)`,
      );
      await answerCallback(
        botToken,
        cb.id,
        `Donasi sudah berstatus ${existing.status}.`,
      );
      return new Response(
        JSON.stringify({
          ok: true,
          already_processed: true,
          status: existing.status,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from("donations")
      .update({ status: nextStatus })
      .eq("id", donationId)
      .eq("status", "PENDING")
      .select("id, status")
      .maybeSingle();

    if (updateError) {
      await answerCallback(botToken, cb.id, "Gagal memperbarui status donasi.");
      return new Response(JSON.stringify({ error: updateError.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!updated) {
      await answerCallback(
        botToken,
        cb.id,
        "Donasi baru saja diproses oleh aksi lain.",
      );
      return new Response(JSON.stringify({ ok: true, race_skipped: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    await editMessageStatus(botToken, chatId, messageId, baseText, statusLabel);
    await answerCallback(botToken, cb.id, `Status diubah ke ${nextStatus}`);

    return new Response(
      JSON.stringify({ ok: true, id: updated.id, status: updated.status }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message || "Unexpected error" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
