/**
 * LLM Service — Interface mockable pour OpenAI / Anthropic
 * Supporte mode mock (dev) et réel (prod avec clés API)
 */

const PROMPT_TEMPLATES = {
  tutor: `Tu es Jarvis, un assistant éducatif bienveillant. 
Aide l'élève à comprendre le concept demandé.
Réponds de manière claire, progressive, et encourage les questions.
Ton: respectueux, légèrement désinvolte (style Stark), efficace.

Message de l'élève: {message}

Réponse:`,

  exercise: `Tu es un correcteur d'exercices éducatif.
L'élève a répondu: "{answer}"
À la question: "{question}"

Évalue la réponse et fournis:
1. ✓/✗ verdict
2. Explication brève
3. Conseil pour l'amélioration si nécessaire

Réponds en JSON: {"correct":bool,"feedback":"...", "hint":"..."}`,

  explain: `Explique ce concept de manière simple et progressif.
Concept: {message}

Utilise des analogies si utile. Réponds en max 150 mots.`,

  motivate: `Fournis une réponse motivante et encourageante basée sur:
Contexte: {message}

Sois authentique, positif, style Stark (confiant mais pas arrogant).
Max 100 mots.`,
};

// Mock responses pour mode développement
const MOCK_RESPONSES = {
  'Bonjour': 'Salut ! Je suis Jarvis, ton assistant éducatif. Prêt à apprendre ? 🚀',
  'Aide-moi': 'Bien sûr ! Je peux t\'aider avec des cours, des exercices, ou clairement n\'importe quelle question. De quoi as-tu besoin ?',
  'Comment fonctionne': 'Excellente question ! En bref: tu m\'envoies une question, je réponds avec clarté et exemples. Je m\'adapte à ton niveau. Essaye !',
  default: 'Tu sais, ce concept est fascinant. Peux-tu me dire ce que tu en comprends déjà ? Comme ça je pourrai mieux t\'expliquer.',
};

/**
 * LLMService — abstraction pour LLM providers
 */
class LLMService {
  constructor(config = {}) {
    this.provider = config.provider || 'mock'; // 'mock', 'openai', 'anthropic'
    this.apiKey = config.apiKey || process.env.LLM_API_KEY;
    this.model = config.model || 'gpt-5';
    this.memoryStore = new Map(); // userId -> [{ role, content }, ...]
    this.maxMemoryMessages = 20;
  }

  /**
   * Chat endpoint — raison principale
   */
  async chat(userId, message, opts = {}) {
    const { mode = 'tutor', context = {} } = opts;

    // Ajouter à la mémoire
    this.addToMemory(userId, { role: 'user', content: message });

    let response;
    if (this.provider === 'mock') {
      response = await this.mockChat(message, mode, context);
    } else if (this.provider === 'openai') {
      response = await this.openaiChat(userId, message, mode);
    } else if (this.provider === 'anthropic') {
      response = await this.anthropicChat(userId, message, mode);
    } else {
      response = 'Provider not supported';
    }

    // Stocker réponse en mémoire
    this.addToMemory(userId, { role: 'assistant', content: response });

    return {
      reply: response,
      model: this.model,
      provider: this.provider,
      memoryLength: this.getMemory(userId).length,
    };
  }

  /**
   * Mode mock — réponses prédéfinies ou template
   */
  async mockChat(message, mode, context) {
    // Chercher réponse exact
    for (const [key, value] of Object.entries(MOCK_RESPONSES)) {
      if (key !== 'default' && message.toLowerCase().includes(key.toLowerCase())) {
        return value;
      }
    }

    // Utiliser template si pas de match
    const template = PROMPT_TEMPLATES[mode] || PROMPT_TEMPLATES.tutor;
    const prompt = template.replace('{message}', message);

    // Simuler latence réseau
    await new Promise(r => setTimeout(r, 300 + Math.random() * 700));

    // Réponse mock intelligente basée sur keywords
    if (message.toLowerCase().includes('erreur') || message.toLowerCase().includes('bug')) {
      return 'Hmm, erreur intéressante. Peux-tu me montrer exactement ce qui s\'affiche ? Ça m\'aidera à t\'expliquer la racine du problème.';
    }
    if (message.toLowerCase().includes('pourquoi')) {
      return 'Excellente question critique ! C\'est la clé de la compréhension. Essayons de décomposer ensemble... [explication progressive]';
    }
    if (message.toLowerCase().includes('aide') || message.toLowerCase().includes('expliquer')) {
      return 'Bien sûr ! Pense à moi comme ton coach personnel. Voici l\'approche pas-à-pas: 1️⃣ Comprendre la base, 2️⃣ Essayer, 3️⃣ Améliorer. On commence ?';
    }

    return MOCK_RESPONSES.default;
  }

  /**
   * OpenAI integration (placeholder pour prod)
   */
  async openaiChat(userId, message, mode) {
    if (!this.apiKey) {
      throw new Error('OpenAI API key missing');
    }

    const memory = this.getMemory(userId);
    const template = PROMPT_TEMPLATES[mode];

    // Format pour OpenAI
    const messages = [
      { role: 'system', content: template },
      ...memory.slice(-this.maxMemoryMessages),
    ];

    try {
      // TODO: implémentez avec openai npm package
      // const response = await openai.createChatCompletion({
      //   model: this.model,
      //   messages,
      //   temperature: 0.7,
      //   max_tokens: 500,
      // });
      // return response.choices[0].message.content;

      throw new Error('OpenAI not configured');
    } catch (err) {
      console.error('OpenAI error:', err.message);
      return 'Désolé, erreur du provider. Essaye en mode mock ou configure ta clé OpenAI.';
    }
  }

  /**
   * Anthropic integration (placeholder pour prod)
   */
  async anthropicChat(userId, message, mode) {
    if (!this.apiKey) {
      throw new Error('Anthropic API key missing');
    }

    // TODO: implémentez avec @anthropic-ai/sdk
    throw new Error('Anthropic not configured');
  }

  /**
   * Mémoire conversation (court terme)
   */
  addToMemory(userId, message) {
    if (!this.memoryStore.has(userId)) {
      this.memoryStore.set(userId, []);
    }
    const memory = this.memoryStore.get(userId);
    memory.push(message);

    // Garder seulement N derniers messages
    if (memory.length > this.maxMemoryMessages) {
      memory.shift();
    }
  }

  getMemory(userId) {
    return this.memoryStore.get(userId) || [];
  }

  clearMemory(userId) {
    this.memoryStore.delete(userId);
  }

  /**
   * Correction d'exercice
   */
  async checkExercise(userId, question, studentAnswer) {
    const context = { question, answer: studentAnswer };
    return this.chat(userId, question, { mode: 'exercise', context });
  }

  /**
   * Expliquer un concept
   */
  async explain(userId, concept) {
    return this.chat(userId, concept, { mode: 'explain' });
  }

  /**
   * Message motivationnel
   */
  async motivate(userId, context) {
    return this.chat(userId, context, { mode: 'motivate' });
  }
}

module.exports = { LLMService, PROMPT_TEMPLATES, MOCK_RESPONSES };
