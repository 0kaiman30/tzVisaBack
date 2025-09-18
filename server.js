import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

app.get("/api/test-chat", async (req, res) => {
  try {
    const response = await fetch(
      `https://api.telegram.org/bot${process.env.BOT_TOKEN}/getChat?chat_id=${process.env.CHAT_ID}`
    );
    const data = await response.json();
    console.log("Test chat response:", data);
    res.json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});


app.post("/api/send", async (req, res) => {
  const { text, bot_token, chat_id } = req.body;

  if (!text || typeof text !== "string" || text.trim() === "") {
    return res
      .status(400)
      .json({ error: "Текст обязателен и должен быть строкой" });
  }

  const token = bot_token || process.env.BOT_TOKEN;
  const chatId = chat_id || process.env.CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({ error: "Не настроен BOT_TOKEN или CHAT_ID" });
  }

  try {
    const escapedText = escapeHtml(text);

    const telegramRes = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: escapedText,
          parse_mode: "HTML",
        }),
      }
    );

    const data = await telegramRes.json();
    if (!data.ok) {
      return res
        .status(500)
        .json({ error: `Telegram API: ${data.description}` });
    }

    res.json(data);
  } catch (e) {
    console.error("Ошибка при отправке:", e.message);
    res.status(500).json({ error: "Ошибка при отправке в Telegram" });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
