import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

const STICKERS: { WIN: string[], JACKPOT: string[], LOSS: string[] } = {
  WIN: [
    "CAACAgUAAxkBAAERN7VqBquZvvK5nUK-rNm7y6qzndWe4AACIg0AAgWzUVWx7haPgBJo1TsE",
    "CAACAgUAAxkBAAERN7dqBqubQoGiJl0i4J07TgABg8DPHD0AAokQAAKWsVFVjvYNofQGHhA7BA",
    "CAACAgUAAxkBAAERN7lqBqvQm2COS5vSz02vEh01efmj2AACcx4AAnFF-VXmo_r2n3vBGjsE",
    "CAACAgUAAxkBAAERN7tqBqvuMoObEMyluuDGkLQNBkUZ-QAC4w8AAm4pUFVitvfM55255jsE",
    "CAACAgUAAxkBAAERN71qBqvybtdD7b1eL_uiXZ34jYndxQACIw4AAvmSMVWnH3GI5-snJDsE",
    "CAACAgUAAxkBAAERN8FqBqwUwxEvYfxN_eWgw65IiN1MKgACxRsAAmnbsVdx4YsbNbIKcDsE",
    "CAACAgUAAxkBAAERN8NqBqx2aEjLNV8jVN5qHUrShgNcJAAC_x0AAvESsFXF0mPUQoxaVzsE",
    "CAACAgUAAxkBAAERN8VqBqyAOyBb0jkENGpRf7r7O09vVQAClyIAAutrqVUxYyQ0DXDrUDsE",
    "CAACAgIAAxkBAAERN8dqBqywrfVt0e6gDXziIkfC6UT8-AACFw0AAia1OUh4W8VthREAAes7BA",
    "CAACAgIAAxkBAAERN9B1Bq0E6KzQ0q0T6Y7CjIysf8k_wQACCg4AAk2bOFRz5Ua4fU688zsE",
    "CAACAgUAAxkBAAERO85qCORu282DbotI3kMbFIuwiq1SVgACHA8AAoDx8FeNTBNmJ-aBCDsE",
    "CAACAgUAAxkBAAERO8xqCORtEYgKxF5EGY9g4l16LDyMtgAC2BIAApvv2Fe8uar8b4JLaDsE",
    "CAACAgUAAxkBAAERO8pqCORp-8b11SPr-En81WKKPZIEPwACVQ8AAoCR2Vdbbkj9NAS_sjsE",
    "CAACAgUAAxkBAAERO8hqCORlRct9JQxbG0Q662heZpLNxgAClg0AApq82Vdk_Js2jo_kTjsE",
    "CAACAgUAAxkBAAERO8ZqCOReREw_KB9HafKLCp8Py_kYJAACIBAAAtNd2VfERZ1gVS-ZtDsE",
    "CAACAgUAAxkBAAERO8RqCORcRSPYUdfB5SjqhsVQb6ARKAACIBkAAhWR2VcZ3j91R8kpoDsE",
    "CAACAgUAAxkBAAERO8JqCORaGIBjsk61o6A_-IY_FKGTVwAC5REAAtRR2VevnJoT0X9R4zsE",
    "CAACAgUAAxkBAAERO8BqCORUdgkUxB8CzLNPxF5YOMcnCAACqw8AAhKHwVfJiLW1lhps3zsE",
    "CAACAgUAAxkBAAERO75qCORS3Mjz0NGsfhSahMZZvCnBxAACCQ8AAjK0wVcNGq2QlbWozjsE",
    "CAACAgUAAxkBAAERO7xqCORSolLgYn36oTpKKw30mcnjGgACkBMAAjwJuFcco4zT32liQDsE",
    "CAACAgUAAxkBAAERO7pqCORRum4n1LUqlwsVZrUZNlt3hAACVg4AAqpEwFfZ6Khmh0TlzjsE",
    "CAACAgUAAxkBAAERO7hqCORMxyEVqQGi4oNtrkMxGvREegACjA8AAhkHwVcZow3kwA6NMDsE",
    "CAACAgUAAxkBAAERO7ZqCORM-ZNcihKUX6KtTWqHYxWgXwAC-w4AAowkwVcyesxugx9OVzsE",
    "CAACAgUAAxkBAAERO7RqCORKIh6hk_HZcXkmDGdryiqZfAACbRAAAtucwVe7pn4GypYOFTsE",
    "CAACAgUAAxkBAAERO7JqCORJIymHOEjopOE-kvwMdtLxeAAC6RMAAsgIuFeKXy9EE26jWjsE",
    "CAACAgUAAxkBAAERO7BqCORIb8J0zB1Dd2-41iZ7UnJdzwAC3RMAAhiquVfcoiIyFzJg1TsE",
    "CAACAgUAAxkBAAERO65qCORFZCwUoYnSRGltxYj_43GRigACbA4AApRrWFejdrQR-Csc7zsE",
    "CAACAgUAAxkBAAERO6xqCORFG3_f_IGF4nMG_E_-3_ImVAACsBMAAprIWFc2bbJCNGPswjsE",
    "CAACAgUAAxkBAAERO6pqCORD2ewfaNMRalTFdyoImzY4GQACug0AAty8WVeBzG-fryCrQDsE",
    "CAACAgUAAxkBAAERO6hqCORCP1NYNj7UhJgqAtVn8rVkxwACiw8AAiRMUFeumJKSPOB9uDsE",
    "CAACAgUAAxkBAAERO6ZqCOQ-PWkOlJaNfqbdTjdqdA5WxwACoA0AAosm8FYBksNvqPuQ2TsE",
    "CAACAgUAAxkBAAERO6RqCOQ8ej0k2-OxXvrBElUQOUUWoAAC0AwAAoI_4Fa_yes3M2RdvDsE",
    "CAACAgUAAxkBAAERO6JqCOQ5r9sglPp42zgs1NIkkV4LQwACFw0AAqfN4FZdC2gyhwRN7TsE",
    "CAACAgUAAxkBAAERO5tqCOQzcmOS4NvkE4u2851KRIebEAACshIAAuzR2VZsb5pgShJfrDsE",
    "CAACAgUAAxkBAAERO5lqCOQyR3S6N7qT_OHyaPOv-n0rNgACRRMAAmnI2Fb1QjoxC9aygzsE",
    "CAACAgUAAxkBAAERO45qCOQs7oMcWrNGcfh51hFlkD_pnwACORUAAqcC2VbyZYNXUrGFTTsE"
  ],
  JACKPOT: [
    "CAACAgUAAxkBAAERN79qBqwPZugqDhhgkA6NlXfRnNfpWAACIRsAAhS8sFc8CWNlhlWjwjsE",
    "CAACAgUAAxkBAAERN8VqBqyAOyBb0jkENGpRf7r7O09vVQAClyIAAutrqVUxYyQ0DXDrUDsE"
  ],
  LOSS: [
    "CAACAgIAAxkBAAERN8lqBqy0JwoxDwy-AAHmBTS9Od2470MAAhoPAAJx0DhIBE6mnTWAJ-k7BA",
    "CAACAgUAAxkBAAERN8tqBqzftRTAO-5IHngCIVYkjIRZ0wAC6g8AAtbhKFf5o3toEtzkojsE",
    "CAACAgIAAxkBAAERO95qCOSg9iYsW4qUkGWg02GjBrGfAQACuDkAAm9xyEtLHs9yoPkoUDsE",
    "CAACAgIAAxkBAAERO9xqCOSXlZwXCY2jNDw_mWZrCMm_WgACWj8AAt3w0EtjaF2uwl9c1TsE",
    "CAACAgIAAxkBAAERO9pqCOSSWGqMcc1UAjcqGp5mJ6HRQAAC-DsAAjCH0UsYQjIaArwGyTsE",
    "CAACAgIAAxkBAAERO9hqCOSOVGPG3tzLJfySV_zgvy2eRgAC_DcAAhqiyUtCo9cMM2ciFDsE",
    "CAACAgIAAxkBAAERO9ZqCOSJxt2yqCwpA3ji_908XBtCpwACpT0AAlXK0UsNVQT43VwNczsE",
    "CAACAgIAAxkBAAERO9RqCOSIYWnjWpNLKQIKQCnawemYGAACOjsAAjJ-yUuk1U2a-UOjGjsE",
    "CAACAgIAAxkBAAERO9JqCOSCNlH_AAFWVMo200xcmXboGr0AAkk7AAIPWdFLxb4mJ40dyoM7BA",
    "CAACAgIAAxkBAAERO9BqCOR_f5vkvs9mEW2bzU3bv59klAAC5zwAAu0l0UuKNM0AATUBzBU7BA"
  ]
};

function getRandomSticker(type: keyof typeof STICKERS) {
  const list = STICKERS[type];
  return list[Math.floor(Math.random() * list.length)];
}

async function sendTelegramMessageToChat(chatId: string, text: string) {
  if (!TELEGRAM_BOT_TOKEN) return;
  try {
    // Escaping underscores that are outside markdown code blocks (backticks)
    // to prevent Telegram's Markdown parser from crashing with a 400 Bad Request error.
    const parts = text.split('`');
    for (let i = 0; i < parts.length; i += 2) {
      parts[i] = parts[i].replace(/_/g, '\\_');
    }
    const safeText = parts.join('`');

    await axios.post(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      chat_id: chatId,
      text: safeText,
      parse_mode: 'Markdown',
      disable_web_page_preview: true
    });
  } catch (error: any) {
    console.error(`Send message error (${chatId}):`, error.response?.data || error.message);
  }
}

async function sendTelegramMessage(text: string) {
  for (const chatId of activeChats) {
    await sendTelegramMessageToChat(chatId, text);
  }
}

async function sendTelegramStickerToChat(chatId: string, stickerId: string) {
  if (!TELEGRAM_BOT_TOKEN) return;
  try {
    await axios.post(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendSticker`, {
      chat_id: chatId,
      sticker: stickerId
    });
  } catch (error: any) {
    console.error(`Send sticker error (${chatId}):`, error.response?.data || error.message);
  }
}

async function sendTelegramSticker(stickerId: string) {
  for (const chatId of activeChats) {
    await sendTelegramStickerToChat(chatId, stickerId);
  }
}

// Videos database for promo videos
const VIDEOS: string[] = [];

// Promotional Caption
const PROMO_CAPTION = `🚀👑 𝐉𝐎𝐈!!𝐍 𝐑𝐎𝐘𝐀𝐋𝐋 𝐄𝐋𝐈𝐓𝐄 ⚡ 𝐒𝐏𝐀𝐑𝐊 𝐓𝐄𝐀𝐌 👑🚀

❌ 𝐉𝐎 𝐌𝐈𝐒𝐒 𝐊𝐀𝐑𝐄𝐆𝐀 𝐕𝐎 𝐑𝐄𝐒𝐔𝐋𝐓 𝐃𝐄𝐊𝐇𝐊𝐀𝐑 𝐏𝐀𝐂𝐇𝐓𝐀𝐘𝐄𝐆𝐀… 😍🔥

✅ 𝐉𝐎 𝐉𝐎𝐈𝐍 𝐊𝐀𝐑𝐄𝐆𝐀 𝐕𝐎 𝐍𝐄𝐗𝐓 𝐋𝐄𝐕𝐄𝐋 𝐄𝐗𝐏𝐄𝐑𝐈𝐄𝐍𝐂𝐄 𝐋𝐄𝐆𝐀 ✈️💸💎

🔥 𝐋𝐎𝐒𝐒 𝐂𝐎𝐕𝐄𝐑 𝐊𝐀𝐑𝐍𝐄 𝐊𝐀 𝐌𝐀𝐔𝐊𝐀
🔥 𝐒𝐌𝐀𝐑𝐓 𝐄𝐍𝐓𝐑𝐘 + 𝐁𝐈𝐆 𝐓𝐀𝐑𝐆𝐄𝐓𝐒
🔥 𝐋𝐈𝐌𝐈𝐓𝐄𝐃 𝐓𝐄𝐀𝐌 𝐀𝐂𝐂𝐄𝐒𝐒

𝐉𝐈𝐒 𝐁𝐀𝐍𝐃𝐄 𝐊𝐎 𝐀𝐏𝐍𝐀 𝐆𝐀𝐌𝐄 𝐋𝐄𝐕𝐄𝐋 𝐔𝐏 𝐊𝐀𝐑𝐍𝐀 𝐇𝐀𝐈 𝐀𝐔𝐑 𝐌𝐀𝐔𝐊𝐀 𝐍𝐀𝐇𝐈 𝐂𝐇𝐎𝐃𝐍𝐀 𝐇𝐀𝐈 𝐕𝐎 𝐀𝐁𝐇𝐈 𝐍𝐄𝐄𝐂𝐇𝐄 𝐃𝐈𝐘𝐄 𝐆𝐀𝐘𝐄 𝐋𝐈𝐍𝐊 𝐏𝐄 𝐂𝐋𝐈𝐂𝐊 𝐊𝐀𝐑𝐊𝐄 𝐀𝐏𝐍𝐈 🆔 𝐁𝐀𝐍𝐀 𝐋𝐎 👇👇

💥 𝐑𝐄𝐆𝐈𝐒𝐓𝐑𝐀𝐓𝐈𝐎𝐍 𝐋𝐈𝐍𝐊 💥

https://bdg5840.com//#/register?invitationCode=4333520468220

⚡ 𝐑𝐎𝐘𝐀𝐋𝐋 𝐄𝐋𝐈𝐓𝐄 𝐒𝐏𝐀𝐑𝐊 — 𝐃𝐎𝐍’𝐓 𝐖𝐀𝐓𝐂𝐇 𝐑𝐄𝐒𝐔𝐋𝐓𝐒… 𝐁𝐄 𝐏𝐀𝐑𝐓 𝐎𝐅 𝐓𝐇𝐄𝐌 👑🔥`;

function getRandomVideo(): string | null {
  if (VIDEOS.length === 0) return null;
  return VIDEOS[Math.floor(Math.random() * VIDEOS.length)];
}

async function sendTelegramVideoToChat(chatId: string, videoIdOrUrl: string, caption: string) {
  if (!TELEGRAM_BOT_TOKEN) return;
  try {
    const parts = caption.split('`');
    for (let i = 0; i < parts.length; i += 2) {
      parts[i] = parts[i].replace(/_/g, '\\_');
    }
    const safeCaption = parts.join('`');

    await axios.post(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendVideo`, {
      chat_id: chatId,
      video: videoIdOrUrl,
      caption: safeCaption,
      parse_mode: 'Markdown'
    });
  } catch (error: any) {
    console.error(`Send video error (${chatId}):`, error.response?.data || error.message);
  }
}

async function sendSessionPromo(chatId: string) {
  const videoId = getRandomVideo();
  if (videoId) {
    await sendTelegramVideoToChat(chatId, videoId, PROMO_CAPTION);
  } else {
    // Fallback if no videos are configured
    await sendTelegramMessageToChat(chatId, PROMO_CAPTION);
  }
}

// Stats/State for the server
let lastProcessedIssue = "";
let currentPrediction: any = null;
let pendingPrediction: any = null;
let botOffset = 0;
let activeChats = new Set<string>();

let customEmojis = {
  win: "🔥🔥",
  loss: "🫧🫧",
  jackpot: "⚡⚡"
};

interface CompSession {
  balance: number;
  targetBalance: number;
  initialBalance: number;
  initialTarget: number;
  isHighRisk: boolean;
  history: { 
    period: string, 
    type: string, 
    n1: number, 
    n2: number, 
    amount: number, 
    result: "WIN" | "LOSS" | "JACKPOT" | null,
    balanceAtTime: number
  }[];
}

const chatModes = new Map<string, "NORMAL" | "COMPOUNDING">();
const compoundSessions = new Map<string, CompSession>();

function getCompSession(chatId: string): CompSession {
  if (!compoundSessions.has(chatId)) {
    compoundSessions.set(chatId, { 
      balance: 1000, 
      targetBalance: 5000, 
      initialBalance: 1000, 
      initialTarget: 5000, 
      isHighRisk: false,
      history: [] 
    });
  }
  return compoundSessions.get(chatId)!;
}

// Initialize activeChats with default ID from env
if (TELEGRAM_CHAT_ID) {
  activeChats.add(TELEGRAM_CHAT_ID);
}

async function getBotUpdates() {
  if (!TELEGRAM_BOT_TOKEN) return;
  try {
    const response = await axios.get(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?offset=${botOffset}`);
    const updates = response.data?.result || [];
    for (const update of updates) {
      botOffset = update.update_id + 1;
      
      const msg = update.message || update.channel_post;
      if (!msg) continue;

      const chatId = msg.chat.id.toString();

      // Handle Sticker Learning
      if (msg.sticker) {
        const stickerId = msg.sticker.file_id;
        const caption = (msg.caption || "").toLowerCase();
        
        if (caption.includes("win")) {
          if (!STICKERS.WIN.includes(stickerId)) STICKERS.WIN.push(stickerId);
          await sendTelegramMessageToChat(chatId, "✅ Added to WIN stickers!");
        } else if (caption.includes("loss")) {
          if (!STICKERS.LOSS.includes(stickerId)) STICKERS.LOSS.push(stickerId);
          await sendTelegramMessageToChat(chatId, "❌ Added to LOSS stickers!");
        } else if (caption.includes("jackpot")) {
          if (!STICKERS.JACKPOT.includes(stickerId)) STICKERS.JACKPOT.push(stickerId);
          await sendTelegramMessageToChat(chatId, "💰 Added to JACKPOT stickers!");
        } else {
          await sendTelegramMessageToChat(chatId, `Sticker ID: \`${stickerId}\`\n\nTo add this permanently, send it again with caption "win", "loss", or "jackpot".`);
        }
      }

      // Handle Video Learning
      const isDocVideo = msg.document && msg.document.mime_type && msg.document.mime_type.startsWith("video/");
      if (msg.video || isDocVideo) {
        const videoId = msg.video ? msg.video.file_id : msg.document.file_id;
        const caption = (msg.caption || "").toLowerCase();
        
        if (caption.includes("promo") || caption.includes("video")) {
          if (!VIDEOS.includes(videoId)) VIDEOS.push(videoId);
          await sendTelegramMessageToChat(chatId, `✅ *ADDED TO PROMO VIDEOS!*\n\nTotal Promo Videos: ${VIDEOS.length}`);
        } else {
          await sendTelegramMessageToChat(chatId, `📹 *VIDEO RECEIVED!*\n\nFile ID:\n\`${videoId}\`\n\nTo use this as a promo video, send it again with caption "promo" or "video".`);
        }
      }

      // Handle commands
      if (msg.text) {
        const text = msg.text.toLowerCase();
        if (text.includes("/start") || text.includes("/setup")) {
          if (!activeChats.has(chatId)) {
            activeChats.add(chatId);
            await sendTelegramMessageToChat(chatId, `⚡️ *SPARK WINGO BOT ACTIVATED!*\n\nSignal and result will be sent here automatically.\n\n*COMMANDS:*\n/mode - Toggle Compounding\n/restart 100to5000 - Start new session\n/high - Toggle High Risk\n/reset - Reset current session\n/win <emoji> - Change Win Emoji\n/loss <emoji> - Change Lose Emoji\n/jackpot <emoji> - Change Jackpot Emoji\n\n*TIP:* You can add custom stickers by sending a sticker with caption "win", "loss", or "jackpot".`);
          } else {
            await sendTelegramMessageToChat(chatId, `🔄 *SPARK WINGO BOT IS ALREADY ACTIVE!*`);
          }
        } else if (text.includes("/stop")) {
          if (activeChats.has(chatId)) {
            activeChats.delete(chatId);
            await sendTelegramMessageToChat(chatId, `🛑 *SPARK WINGO BOT STOPPED!*\n\nYou will no longer receive signals here. Send /start to reactivate.`);
          } else {
            await sendTelegramMessageToChat(chatId, `❌ *BOT IS NOT ACTIVE IN THIS CHAT.*`);
          }
        } else if (text.includes("/mode")) {
          const currentMode = chatModes.get(chatId) || "NORMAL";
          const newMode = currentMode === "NORMAL" ? "COMPOUNDING" : "NORMAL";
          chatModes.set(chatId, newMode);
          if (newMode === "COMPOUNDING") {
            compoundSessions.set(chatId, { 
              balance: 1000, 
              targetBalance: 5000, 
              initialBalance: 1000, 
              initialTarget: 5000, 
              isHighRisk: false,
              history: [] 
            });
          }
          await sendTelegramMessageToChat(chatId, `🎯 *MODE CHANGED TO: ${newMode}* ${newMode === "COMPOUNDING" ? "\n\nSession started with 1000 balance." : ""}`);
        } else if (text.includes("/reset")) {
          if (chatModes.get(chatId) === "COMPOUNDING") {
            const session = getCompSession(chatId);
            session.balance = session.initialBalance;
            session.targetBalance = session.initialTarget;
            session.history = [];
            await sendTelegramMessageToChat(chatId, `♻️ *COMPOUNDING SESSION RESET TO ${formatAmount(session.balance)} BALANCE.*`);
          } else {
            await sendTelegramMessageToChat(chatId, `❌ *RESET ONLY WORKS IN COMPOUNDING MODE.*`);
          }
        } else if (text.includes("/restart")) {
          const match = text.match(/\/restart\s+(\d+(?:\.\d+)?[kK]?)\s*to\s*(\d+(?:\.\d+)?[kK]?)/i);
          if (match) {
            const startVal = parseKAmount(match[1]);
            const targetVal = parseKAmount(match[2]);
            chatModes.set(chatId, "COMPOUNDING");
            compoundSessions.set(chatId, { 
              balance: startVal, 
              targetBalance: targetVal, 
              initialBalance: startVal,
              initialTarget: targetVal,
              isHighRisk: false,
              history: [] 
            });
            await sendTelegramMessageToChat(chatId, `🔄 *COMPOUNDING RESTARTED!*\n\nStart Balance: ${formatAmount(startVal)}\nTarget: ${formatAmount(targetVal)}`);
          } else {
            await sendTelegramMessageToChat(chatId, `❌ *INVALID FORMAT!*\n\nUse: \`/restart 100to10000\` or \`/restart 2k to 100k\``);
          }
        } else if (text.includes("/high")) {
          if (chatModes.get(chatId) === "COMPOUNDING") {
            const session = getCompSession(chatId);
            session.isHighRisk = !session.isHighRisk;
            await sendTelegramMessageToChat(chatId, `⚠️ *HIGH RISK MODE: ${session.isHighRisk ? "ON" : "OFF"}*`);
          } else {
            await sendTelegramMessageToChat(chatId, `❌ *ACTIVATE COMPOUNDING MODE FIRST.*`);
          }
        } else if (text.includes("/listvideos") || text.includes("/list_videos")) {
          if (VIDEOS.length === 0) {
            await sendTelegramMessageToChat(chatId, "📹 No promo videos learned yet. Upload a video with caption \"promo\" to add!");
          } else {
            const listText = VIDEOS.map((v, idx) => `${idx + 1}. \`${v}\``).join("\n");
            await sendTelegramMessageToChat(chatId, `📹 *PROMO VIDEOS LIST:*\n\n${listText}`);
          }
        } else if (text.includes("/list")) {
          const status = `📊 *BOT STATUS:*\n\n✅ WIN Stickers: ${STICKERS.WIN.length}\n💰 JACKPOT Stickers: ${STICKERS.JACKPOT.length}\n❌ LOSS Stickers: ${STICKERS.LOSS.length}\n📹 PROMO Videos: ${VIDEOS.length}`;
          await sendTelegramMessageToChat(chatId, status);
        } else if (text.startsWith("/win")) {
          const parts = msg.text.trim().split(/\s+/);
          if (parts.length > 1) {
            customEmojis.win = parts.slice(1).join(" ");
            await sendTelegramMessageToChat(chatId, `✅ *WIN EMOJI CHANGED TO:* ${customEmojis.win}`);
          } else {
            await sendTelegramMessageToChat(chatId, `🏆 *CURRENT WIN EMOJI:* ${customEmojis.win}\n\nTo change it, send:\n\`/win <new emoji>\``);
          }
        } else if (text.startsWith("/loss") || text.startsWith("/lose")) {
          const parts = msg.text.trim().split(/\s+/);
          if (parts.length > 1) {
            customEmojis.loss = parts.slice(1).join(" ");
            await sendTelegramMessageToChat(chatId, `❌ *LOSE EMOJI CHANGED TO:* ${customEmojis.loss}`);
          } else {
            await sendTelegramMessageToChat(chatId, `📉 *CURRENT LOSE EMOJI:* ${customEmojis.loss}\n\nTo change it, send:\n\`/loss <new emoji>\``);
          }
        } else if (text.startsWith("/jackpot")) {
          const parts = msg.text.trim().split(/\s+/);
          if (parts.length > 1) {
            customEmojis.jackpot = parts.slice(1).join(" ");
            await sendTelegramMessageToChat(chatId, `⚡️ *JACKPOT EMOJI CHANGED TO:* ${customEmojis.jackpot}`);
          } else {
            await sendTelegramMessageToChat(chatId, `💎 *CURRENT JACKPOT EMOJI:* ${customEmojis.jackpot}\n\nTo change it, send:\n\`/jackpot <new emoji>\``);
          }
        }
      }
    }
  } catch (error) {
    console.error("Bot update error:", error);
  }
}

function parseKAmount(valStr: string): number {
  valStr = valStr.trim().toLowerCase();
  if (valStr.endsWith("k")) {
    const num = parseFloat(valStr.slice(0, -1));
    return Math.round(num * 1000);
  }
  return parseInt(valStr);
}

function formatAmount(amt: number): string {
  if (amt > 999) {
    if (amt % 1000 === 0) {
      return (amt / 1000) + "k";
    } else {
      return (amt / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    }
  }
  return amt.toString();
}

function stylizeText(text: string) {
  const charMap: { [key: string]: string } = {};
  for (let i = 0; i < 26; i++) {
    charMap[String.fromCharCode(65 + i)] = String.fromCodePoint(0x1D400 + i);
    charMap[String.fromCharCode(97 + i)] = String.fromCodePoint(0x1D41A + i);
  }
  for (let i = 0; i < 10; i++) {
    charMap[String.fromCharCode(48 + i)] = String.fromCodePoint(0x1D7CE + i);
  }
  return text.split('').map(char => charMap[char] || char).join('');
}

async function fetchLotteryHistory() {
  try {
    const response = await axios.get(`https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json?t=${Date.now()}`);
    const list = response.data?.data?.list;
    if (!list || list.length === 0) return;

    const latest = list[0];
    const latestIssue = latest.issueNumber;

    // 1. Process Result for the previous pending prediction
    if (pendingPrediction && latestIssue === pendingPrediction.period) {
      const actualNum = parseInt(latest.number);
      const actualSize = actualNum >= 5 ? "BIG" : "SMALL";
      
      const isJackpot = (actualNum === pendingPrediction.n1 || actualNum === pendingPrediction.n2);
      const isWin = isJackpot || (actualSize === pendingPrediction.size);

      // Update Compounding Sessions
      for (const chatId of activeChats) {
        if (chatModes.get(chatId) === "COMPOUNDING") {
          const session = getCompSession(chatId);
          const lastEntry = session.history[session.history.length - 1];
          if (lastEntry && latestIssue.endsWith(lastEntry.period)) {
            if (isJackpot) {
              lastEntry.result = "JACKPOT";
              session.balance += lastEntry.amount * 8; // Approx jackpot payout
            } else if (isWin) {
              lastEntry.result = "WIN";
              session.balance += lastEntry.amount;
            } else {
              lastEntry.result = "LOSS";
              session.balance -= lastEntry.amount;
            }
            lastEntry.balanceAtTime = session.balance;
          }
        }
      }

      if (isJackpot) {
        await sendTelegramMessage("*NUMBER JACKPOT 🎯*");
        await sendTelegramSticker(getRandomSticker("JACKPOT"));
      } else if (isWin) {
        await sendTelegramSticker(getRandomSticker("WIN"));
      }
      
      pendingPrediction = null; // Clear so we don't repeat
    }

    // 2. detect new period starting
    if (lastProcessedIssue !== latestIssue) {
      lastProcessedIssue = latestIssue;
      
      // Calculate prediction for the NEXT period
      const nextP = (BigInt(latestIssue) + 1n).toString();
      const seed = parseInt(latestIssue.slice(-3));
      const history = list.slice(0, 10).map((x: any) => parseInt(x.number));
      
      let bigBias = history.filter((n: number) => n >= 5).length;
      let trend = (seed % 2 === 0) ? (bigBias >= 5 ? "BIG" : "SMALL") : (history[0] >= 5 ? "SMALL" : "BIG");

      let n1, n2;
      if (trend === "BIG") {
        n1 = [5, 6, 7, 8, 9][(seed + history[0]) % 5];
        n2 = [0, 1, 2, 3, 4][(seed * 3) % 5];
      } else {
        n1 = [0, 1, 2, 3, 4][(seed + history[0]) % 5];
        n2 = [5, 6, 7, 8, 9][(seed * 7) % 5];
      }

      currentPrediction = {
        period: nextP,
        size: trend,
        n1: n1,
        n2: n2,
        time: new Date().toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };
      
      pendingPrediction = currentPrediction;

      // Send Signal to each chat based on its mode
      for (const chatId of activeChats) {
        const mode = chatModes.get(chatId) || "NORMAL";
        if (mode === "COMPOUNDING") {
          const session = getCompSession(chatId);
          
          // 1. Check if previous period completed the session
          const isComplete = session.balance >= session.targetBalance;
          const isLow = session.balance <= 0;

          if (isComplete || isLow) {
             const finalHistoryText = session.history.map(h => {
                const trendText = h.result === "JACKPOT" ? "JAK " : (h.type === "BIG" ? "BIG " : "SML ");
                const numText = `${stylizeText(h.n1.toString())}/${stylizeText(h.n2.toString())}`;
                const balK = (h.balanceAtTime / 1000).toFixed(1) + "k";
                const icon = h.result === "JACKPOT" ? customEmojis.jackpot : (h.result === "WIN" ? customEmojis.win : customEmojis.loss);
                return stylizeText(`${h.period} ${trendText} ${numText} ${formatAmount(h.amount)} `) + `${icon} ${stylizeText(balK)}`;
             }).join("\n");

             const footer = isComplete 
                ? `${stylizeText("Target")} 🎯 ${stylizeText("COMPLETE")} 💯💯💯🤍🤍🤍\n\n${stylizeText("WALLET")} ${stylizeText(formatAmount(session.balance))}\n\n${stylizeText("JOIINN!! BIIIOOOOO!!")} 😉😉\n${stylizeText("FOR FREE SIG OR HACK")} 🤍`
                : stylizeText("LOW BALANCE RESTARTING...");

             const summaryMsg = `
${stylizeText(session.isHighRisk ? "HIGH RISK SPARK PRE" : "SPARK 2-3 LEVEL PRE")}
${stylizeText("WALLET")} ${stylizeText(formatAmount(session.initialBalance))} ${stylizeText("TO")} ${stylizeText(formatAmount(session.targetBalance))}

${finalHistoryText}

${footer}
             `.trim();
             await sendTelegramMessageToChat(chatId, summaryMsg);
             
             // Send Promo Video
             await sendSessionPromo(chatId);

             // Reset for new session
             session.balance = session.initialBalance;
             session.targetBalance = session.initialTarget;
             session.history = [];
          }

          // 2. Send the prediction for the (new or ongoing) session
          const riskFactor = session.isHighRisk ? 0.6 : 0.3;
          let suggestedAmount = Math.max(10, Math.floor(session.balance * riskFactor));
          if (suggestedAmount > session.balance) suggestedAmount = session.balance;
          
          session.history.push({ 
            period: nextP.slice(-4), 
            type: trend, 
            n1: n1,
            n2: n2,
            amount: suggestedAmount, 
            result: null,
            balanceAtTime: session.balance
          });

          const isFirstPrediction = session.history.length === 1;

          const currentHistoryText = session.history.map(h => {
             const trendText = h.result === "JACKPOT" ? "JAK " : (h.type === "BIG" ? "BIG " : "SML ");
             const numText = `${stylizeText(h.n1.toString())}/${stylizeText(h.n2.toString())}`;
             const balK = (h.balanceAtTime / 1000).toFixed(1) + "k";

             if (h.result === null) return stylizeText(`${h.period} ${trendText} ${numText} ${formatAmount(h.amount)}`);
             const icon = h.result === "JACKPOT" ? customEmojis.jackpot : (h.result === "WIN" ? customEmojis.win : customEmojis.loss);
             return stylizeText(`${h.period} ${trendText} ${numText} ${formatAmount(h.amount)} `) + `${icon} ${stylizeText(balK)}`;
          }).join("\n");

          const compSignal = `
${stylizeText(session.isHighRisk ? "HIGH RISK SPARK PRE" : "SPARK 2-3 LEVEL PRE")}
${stylizeText("WALLET")} ${stylizeText(formatAmount(session.initialBalance))} ${stylizeText("TO")} ${stylizeText(formatAmount(session.targetBalance))}

${currentHistoryText}

${stylizeText("JOIINN!! BIIIOOOOO!!")} 😉😉
${stylizeText("FOR FREE SIG OR HACK")} 🤍
          `.trim();
          await sendTelegramMessageToChat(chatId, compSignal);

          // If first prediction of the session, send Promo Video
          if (isFirstPrediction) {
            await sendSessionPromo(chatId);
          }
        } else {
          // Send Professional Prediction Signal with newest requested style
          const signalMessage = `
╭━━━ ✦ 𖤍 ${stylizeText("SPARK X 1M")} 𖤍 ✦ ━━━╮
⟁ ${stylizeText("SIG")} ➤ ${stylizeText(trend)} ⦿🫧
⌬ ${stylizeText("NUM")} ➤ ${stylizeText(n1.toString())} ✧ ${stylizeText(n2.toString())}😘
◈ ${stylizeText("PERI")} ➤ ${stylizeText(nextP.slice(-4))} 🤍
╰━━━ ⚡️ ${stylizeText("HIGH WIN ZONE")} ⚡️ ━━━╯
          `.trim();
          await sendTelegramMessageToChat(chatId, signalMessage);
        }
      }
    }
  } catch (error) {
    console.error("Fetch Error:", error);
  }
}

// Start Polling removed from top level to move inside startServer

async function startServer() {
  app.use(express.json());

  // API Route to get current prediction for the frontend
  app.get("/api/prediction", (req, res) => {
    res.json(currentPrediction || { status: "loading" });
  });

  // Fetch immediately on startup
  await fetchLotteryHistory();
  // Start Polling with optimization: only fetch lottery if active chats exist
  setInterval(async () => {
    await getBotUpdates(); // Check for start/stop commands always
    if (activeChats.size > 0) {
      await fetchLotteryHistory();
    }
  }, 7500); // 7.5 seconds interval to balance responsiveness and quota preservation

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
