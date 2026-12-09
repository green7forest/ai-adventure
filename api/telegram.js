
const TELEGRAM_API = "https://api.telegram.org";

async function sendTelegramMessage(chatId, text, replyMarkup) {
  const response = await fetch(
    `${TELEGRAM_API}/bot${process.env.BOT_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        reply_markup: replyMarkup,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  if (!process.env.BOT_TOKEN) {
    return res.status(500).send("Bot is not configured");
  }

  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;

  if (
    secret &&
    req.headers["x-telegram-bot-api-secret-token"] !== secret
  ) {
    return res.status(401).send("Unauthorized");
  }

  try {
    const update = req.body;
    const message = update?.message;
    const text = message?.text?.trim();

    if (!message || !text || message.chat?.type !== "private") {
      return res.status(200).json({ ok: true });
    }

    const command = text.split(/\s+/)[0]
      .split("@")[0]
      .toLowerCase();

    if (command === "/start" || command === "/help") {
      const keyboard = {
        inline_keyboard: [
          [
            {
              text: "⚔️ D&D Companion",
              web_app: {
                url: "https://green7forest-dndgame.vercel.app/"
              }
            }
          ],
          [
            {
              text: "📜 AI Adventure",
              web_app: {
                url: "https://ai-adventure-zshd.vercel.app/"
              }
            }
          ]
        ]
      };

      await sendTelegramMessage(
        message.chat.id,
        "Вітаю! Обери, у яку пригоду хочеш вирушити:",
        keyboard
      );
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Telegram webhook error:", error);
    return res.status(200).json({ ok: false });
  }
}
