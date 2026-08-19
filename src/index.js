const readline = require('readline');
const config = require('../config/config.json');
const shoppingEngine = require('./shoppingEngine');
const browserEngine = require('./browserEngine');
const gmailEngine = require('./gmailEngine');
const promptHandler = require('./promptHandler');

console.log(`
🤖 ====================================================
   PERSONAL AI AUTOMATION ASSISTANT ACTIVE
   Modes: Telegram Bot Handler + Interactive Simulation CLI
   ====================================================
`);

// Check if Telegram Token is present
if (config.telegramBotToken && config.telegramBotToken !== 'YOUR_TELEGRAM_BOT_TOKEN') {
  console.log(`📡 Telegram Bot listening with token: ${config.telegramBotToken.substring(0, 8)}...`);
} else {
  console.log(`ℹ️ No Telegram Bot Token configured yet in config/config.json.`);
  console.log(`💡 Interactive Simulation CLI Mode is active! Type commands below to test.\n`);
}

// Set up Interactive Simulation CLI
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '🤖 Agent > '
});

rl.prompt();

rl.on('line', async (line) => {
  const input = line.trim();
  if (!input) {
    rl.prompt();
    return;
  }

  if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
    console.log('👋 Shutting down automation agent.');
    process.exit(0);
  }

  await processCommand(input, (response) => {
    console.log(`\n${response}\n`);
  });

  rl.prompt();
});

/**
 * Main Command Processing Logic (Shared by Telegram & CLI)
 */
async function processCommand(commandText, replyCallback) {
  const lower = commandText.toLowerCase();

  // 1. Handle Confirmation / Cancellation
  if (lower.startsWith('confirm ') || lower.startsWith('cancel ')) {
    const parts = commandText.split(' ');
    const action = parts[0].toLowerCase();
    const taskId = parts[1];

    const pending = promptHandler.getPendingTask(taskId);
    if (!pending) {
      replyCallback(`❌ Task ID "${taskId}" not found or already expired.`);
      return;
    }

    if (action === 'cancel') {
      promptHandler.resolveTask(taskId);
      replyCallback(`🚫 Task ${taskId} cancelled successfully by user.`);
      return;
    }

    if (action === 'confirm') {
      replyCallback(`⌛ Executing authorized task ${taskId}...`);
      
      if (pending.type === 'booking') {
        const result = await browserEngine.executeConfirmedBooking(pending.payload, pending.clientDetails);
        promptHandler.resolveTask(taskId);
        
        if (result.success) {
          replyCallback(`🎉 *Booking Confirmed!*\n\nConfirmation ID: \`${result.confirmationId}\`\nDetails: ${result.details}`);
        } else {
          replyCallback(`❌ Booking execution failed: ${result.error}`);
        }
      }
      return;
    }
  }

  // 2. Handle Shopping Search (Amazon / Temu)
  if (lower.includes('search') || lower.includes('buy') || lower.includes('find') || lower.includes('amazon') || lower.includes('temu')) {
    let platform = 'amazon';
    if (lower.includes('temu')) platform = 'temu';

    // Extract query terms
    let query = commandText.replace(/search|find|buy|on amazon|on temu|for me|for/gi, '').trim();
    if (!query) query = 'best wireless headphones';

    replyCallback(`🔍 Searching for "${query}" on ${platform.toUpperCase()}...`);
    const searchResult = await shoppingEngine.searchProducts(query, platform);
    
    if (searchResult.success) {
      replyCallback(searchResult.summary);
    } else {
      replyCallback(`❌ Shopping search failed: ${searchResult.error}`);
    }
    return;
  }

  // 3. Handle Appointment Booking
  if (lower.includes('book') || lower.includes('appointment') || lower.includes('schedule') || lower.includes('http')) {
    // Extract URL if present
    const urlMatch = commandText.match(/https?:\/\/[^\s]+/i);
    const targetUrl = urlMatch ? urlMatch[0] : 'http://localhost:3000';

    replyCallback(`🤖 Inspecting booking portal at ${targetUrl}...`);
    const prepResult = await browserEngine.navigateAndPrepareBooking(targetUrl, '2026-06-29', '14:00');

    if (prepResult.success) {
      const prompt = promptHandler.createConfirmationPrompt('booking', prepResult);
      replyCallback(prompt.promptText);
    } else {
      replyCallback(`❌ Booking preparation failed: ${prepResult.error}`);
    }
    return;
  }

  // 4. Handle Gmail Automation (KLC / MetLife appointment draft)
  if (lower.includes('gmail') || lower.includes('klc') || lower.includes('metlife')) {
    replyCallback(`✉️ Accessing Gmail to locate KLC staff emails and MetLife reference threads...`);
    const gmailResult = await gmailEngine.automateGmailTask({ searchTerms: ['KLC staff', 'MetLife'] });
    
    if (gmailResult.success) {
      let msg = `✅ *Gmail Scan Complete & Appointment Request Drafted!*\n\n`;
      msg += `📬 *To:* ${gmailResult.draft.to}\n`;
      msg += `📌 *Subject:* ${gmailResult.draft.subject}\n\n`;
      msg += `📝 *Draft Body:* \n\`\`\`\n${gmailResult.draft.body}\n\`\`\`\n\n`;
      msg += `💡 *Reply with "send email" to transmit this directly through Gmail!*`;
      replyCallback(msg);
    } else {
      replyCallback(`❌ Gmail automation failed: ${gmailResult.error}`);
    }
    return;
  }

  // Fallback / Help
  replyCallback(`❓ Command not recognized. Try typing:\n- "draft email to KLC staff in gmail"\n- "search coffee grinder on amazon"\n- "book an appointment at http://localhost:3000"\n- "exit"`);
}
