/**
 * Prompt-On-Demand Handler
 * Manages security verification and user confirmation before transactions or bookings are executed.
 */

class PromptHandler {
  constructor() {
    this.pendingTasks = new Map();
  }

  /**
   * Register a task requiring user confirmation
   */
  createConfirmationPrompt(taskType, taskPayload, clientDetails) {
    const taskId = 'task_' + Date.now().toString(36);
    const taskData = {
      id: taskId,
      type: taskType, // 'booking' | 'purchase'
      payload: taskPayload,
      clientDetails: clientDetails || { name: 'Manish Shukla', email: 'manish@example.com', phone: '+1 (555) 019-2831' },
      createdAt: new Date()
    };

    this.pendingTasks.set(taskId, taskData);

    let promptText = `🛡️ *Security Verification Required (Prompt-On-Demand)*\n\n`;
    
    if (taskType === 'booking') {
      promptText += `📅 *Action:* Book Appointment\n`;
      promptText += `🌐 *URL:* ${taskPayload.targetUrl}\n`;
      promptText += `🕒 *Time:* ${taskPayload.requestedDate} at ${taskPayload.requestedTime}\n`;
      promptText += `👤 *Name:* ${taskData.clientDetails.name}\n`;
      promptText += `📧 *Email:* ${taskData.clientDetails.email}\n\n`;
    } else if (taskType === 'purchase') {
      promptText += `🛍️ *Action:* Complete Purchase\n`;
      promptText += `📦 *Item:* ${taskPayload.title}\n`;
      promptText += `💰 *Total:* ${taskPayload.price}\n\n`;
    }

    promptText += `To authorize this action, type: *confirm ${taskId}* (or *cancel ${taskId}*)`;

    return {
      taskId,
      promptText,
      taskData
    };
  }

  /**
   * Verify and retrieve pending task by ID
   */
  getPendingTask(taskId) {
    return this.pendingTasks.get(taskId);
  }

  /**
   * Clear task after completion or cancellation
   */
  resolveTask(taskId) {
    return this.pendingTasks.delete(taskId);
  }
}

module.exports = new PromptHandler();
