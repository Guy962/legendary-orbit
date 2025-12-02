/**
 * Conversation Store — Simple en-memory pour MVP
 * À remplacer par Postgres/Supabase en production
 */

class ConversationStore {
  constructor() {
    this.conversations = new Map(); // userId -> [{ timestamp, role, text }, ...]
  }

  addMessage(userId, role, text) {
    if (!this.conversations.has(userId)) {
      this.conversations.set(userId, []);
    }
    const conv = this.conversations.get(userId);
    conv.push({
      timestamp: new Date().toISOString(),
      role, // 'user' | 'assistant'
      text,
    });
    return conv[conv.length - 1];
  }

  getConversation(userId, limit = 50) {
    const conv = this.conversations.get(userId) || [];
    return conv.slice(-limit);
  }

  clearConversation(userId) {
    this.conversations.delete(userId);
  }

  getStats(userId) {
    const conv = this.conversations.get(userId) || [];
    return {
      messageCount: conv.length,
      userMessages: conv.filter(m => m.role === 'user').length,
      assistantMessages: conv.filter(m => m.role === 'assistant').length,
      firstMessage: conv[0]?.timestamp,
      lastMessage: conv[conv.length - 1]?.timestamp,
    };
  }
}

module.exports = { ConversationStore };
