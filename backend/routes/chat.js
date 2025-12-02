const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { LLMService } = require('../services/llm');
const { ConversationStore } = require('../services/conversationStore');

// Init LLM & Conversation Store
const llm = new LLMService({
  provider: process.env.LLM_PROVIDER || 'mock',
  model: process.env.LLM_MODEL || 'gpt-5',
  apiKey: process.env.LLM_API_KEY,
});

const conversationStore = new ConversationStore();

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'no auth header' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'malformed auth header' });
  const token = parts[1];
  try {
    const data = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
    req.user = data;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'invalid token' });
  }
}

/**
 * POST /chat — Chat endpoint principal avec LLM
 * Body: { message, mode?, context? }
 * Mode: 'tutor', 'exercise', 'explain', 'motivate'
 */
router.post('/', authMiddleware, async (req, res) => {
  const { message, mode = 'tutor', context = {} } = req.body || {};
  
  if (!message) {
    return res.status(400).json({ error: 'message required' });
  }

  try {
    // Ajouter le message utilisateur à l'historique
    conversationStore.addMessage(req.user.id, 'user', message);

    // Appeler LLM
    const llmResponse = await llm.chat(req.user.id, message, { mode, context });

    // Ajouter réponse à l'historique
    conversationStore.addMessage(req.user.id, 'assistant', llmResponse.reply);

    // Retourner réponse
    return res.json({
      reply: llmResponse.reply,
      model: llmResponse.model,
      provider: llmResponse.provider,
      memoryLength: llmResponse.memoryLength,
      timestamp: new Date().toISOString(),
    });
  } catch (e) {
    console.error('Chat error:', e);
    return res.status(500).json({ error: e.message || 'chat failed' });
  }
});

/**
 * GET /chat/history — Récupérer historique conversation
 * Query: ?limit=50
 */
router.get('/history', authMiddleware, (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const history = conversationStore.getConversation(req.user.id, limit);
  return res.json({ history, count: history.length });
});

/**
 * GET /chat/stats — Stats de la conversation
 */
router.get('/stats', authMiddleware, (req, res) => {
  const stats = conversationStore.getStats(req.user.id);
  return res.json(stats);
});

/**
 * DELETE /chat/history — Effacer historique
 */
router.delete('/history', authMiddleware, (req, res) => {
  conversationStore.clearConversation(req.user.id);
  llm.clearMemory(req.user.id);
  return res.json({ success: true, message: 'history cleared' });
});

/**
 * POST /chat/exercise — Endpoint pour corriger un exercice
 * Body: { question, studentAnswer }
 */
router.post('/exercise', authMiddleware, async (req, res) => {
  const { question, studentAnswer } = req.body || {};

  if (!question || !studentAnswer) {
    return res.status(400).json({ error: 'question and studentAnswer required' });
  }

  try {
    const result = await llm.checkExercise(req.user.id, question, studentAnswer);
    
    conversationStore.addMessage(req.user.id, 'user', `Exercice: ${question}`);
    conversationStore.addMessage(req.user.id, 'assistant', result.reply);

    return res.json({
      feedback: result.reply,
      provider: result.provider,
      timestamp: new Date().toISOString(),
    });
  } catch (e) {
    console.error('Exercise check error:', e);
    return res.status(500).json({ error: e.message || 'exercise check failed' });
  }
});

/**
 * POST /chat/explain — Endpoint pour expliquer un concept
 * Body: { concept }
 */
router.post('/explain', authMiddleware, async (req, res) => {
  const { concept } = req.body || {};

  if (!concept) {
    return res.status(400).json({ error: 'concept required' });
  }

  try {
    const result = await llm.explain(req.user.id, concept);
    
    conversationStore.addMessage(req.user.id, 'user', `Explique: ${concept}`);
    conversationStore.addMessage(req.user.id, 'assistant', result.reply);

    return res.json({
      explanation: result.reply,
      provider: result.provider,
      timestamp: new Date().toISOString(),
    });
  } catch (e) {
    console.error('Explain error:', e);
    return res.status(500).json({ error: e.message || 'explain failed' });
  }
});

module.exports = router;

