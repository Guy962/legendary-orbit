# Intégration LLM — Documentation

## Architecture

Le système LLM est conçu pour être **mockable** en développement et **produit-ready** en production.

### Composants

1. **LLMService** (`backend/services/llm.js`)
   - Interface abstraite pour providers (mock, OpenAI, Anthropic)
   - Mémoire conversation (court terme en-memory)
   - Prompt templates pour différents modes
   - Modes: `tutor`, `exercise`, `explain`, `motivate`

2. **ConversationStore** (`backend/services/conversationStore.js`)
   - Stockage simple des messages (MVP)
   - Stats et historique
   - À remplacer par Postgres/Supabase en prod

3. **Routes Chat** (`backend/routes/chat.js`)
   - POST `/chat` — Chat principal (LLM)
   - GET `/chat/history` — Récupérer historique
   - GET `/chat/stats` — Stats conversation
   - DELETE `/chat/history` — Effacer historique
   - POST `/chat/exercise` — Correction exercice
   - POST `/chat/explain` — Expliquer concept

## Modes de chat

### Tutor (défaut)
Assistance éducative générale, style Jarvis (respectueux, dynamique).

```bash
curl -X POST http://localhost:4000/chat \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message":"Explique les boucles for", "mode":"tutor"}'
```

### Exercise
Correction automatique d'exercice.

```bash
curl -X POST http://localhost:4000/chat/exercise \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"question":"Qu'est-ce que 2+2?", "studentAnswer":"5"}'
```

### Explain
Explication progressive d'un concept.

```bash
curl -X POST http://localhost:4000/chat/explain \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"concept":"Programmation orientée objet"}'
```

### Motivate
Message encourageant.

```bash
curl -X POST http://localhost:4000/chat \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message":"Je suis frustré", "mode":"motivate"}'
```

## Configuration

### Variables d'environnement

```bash
# backend/.env
LLM_PROVIDER=mock          # mock | openai | anthropic
LLM_MODEL=gpt-5            # modèle à utiliser
LLM_API_KEY=sk-...         # clé API (si non-mock)
JWT_SECRET=your-secret
```

### Mode Mock (défaut, développement)

Utilise des réponses prédéfinies et templates. **Aucune clé API requise.**

```bash
LLM_PROVIDER=mock
```

### Mode OpenAI (production)

1. Installer `openai` npm package:
```bash
cd backend && npm install openai
```

2. Configurer:
```bash
LLM_PROVIDER=openai
LLM_MODEL=gpt-4
LLM_API_KEY=sk-...
```

3. Décommenter code OpenAI dans `llm.js`:
```javascript
// const response = await openai.createChatCompletion({...})
```

### Mode Anthropic (production, futur)

Configuration similaire pour Anthropic Claude.

## Mémoire conversation

Chaque utilisateur a une mémoire courte (max 20 messages).

- Permet contexte persistant dans une session
- Auto-cleanup des anciens messages
- Pas de stockage persistant (MVP)

Pour accéder à la mémoire:

```bash
# Voir historique complet
curl -X GET "http://localhost:4000/chat/history?limit=50" \
  -H "Authorization: Bearer TOKEN"

# Voir stats
curl -X GET http://localhost:4000/chat/stats \
  -H "Authorization: Bearer TOKEN"

# Effacer
curl -X DELETE http://localhost:4000/chat/history \
  -H "Authorization: Bearer TOKEN"
```

## Prompt Templates

Les templates sont définis dans `PROMPT_TEMPLATES` (llm.js).

Exemples:

```javascript
tutor: `Tu es Jarvis, un assistant éducatif...`
exercise: `Tu es un correcteur d'exercices...`
explain: `Explique ce concept de manière simple...`
motivate: `Fournis une réponse motivante...`
```

**À personnaliser** selon ton style Jarvis préféré.

## Migration vers production

1. **Stockage persistant** : 
   - Remplacer `ConversationStore` par requêtes Postgres/Supabase
   - Ajouter table `conversations (id, user_id, role, text, timestamp)`

2. **Provider réel** :
   - Décommenter code OpenAI/Anthropic dans `llm.js`
   - Activer `LLM_PROVIDER=openai`
   - Setup monitoring (Sentry, logs)

3. **Rate limiting** :
   - Ajouter middleware rate limit pour `/chat`
   - Limiter N appels par user/minute

4. **Caching** :
   - Cache réponses similaires (embedding + milvus)
   - Réduire coûts API

5. **Fine-tuning** :
   - Collecter données conversations
   - Fine-tune modèle sur style éducatif
   - Benchmark vs OpenAI vanilla

## Tests

Tous les endpoints testables avec `curl` ci-dessus.

Pour tester rapidement:

```bash
# 1. Signup
curl -X POST http://localhost:4000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Copie le token renvoyé

# 2. Chat
curl -X POST http://localhost:4000/chat \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message":"Bonjour Jarvis"}'
```

## Troubleshooting

| Problème | Cause | Solution |
|----------|-------|----------|
| "message required" | Body manquant ou vide | Vérifier JSON body |
| "no auth header" | Token manquant | Ajouter `Authorization: Bearer <token>` |
| Chat lent | Modo mock avec latence simulée | Normal en dev, rapide en OpenAI |
| API key error | Provider non-mock mais pas de clé | Set `LLM_API_KEY` ou utiliser `mock` |

## Roadmap

- [ ] Fine-tuning pour domaine éducatif
- [ ] Streaming responses (Server-Sent Events)
- [ ] Vector embeddings pour semantic search
- [ ] Feedback user → amélioration itérative
- [ ] Multi-langue (EN, FR, ES...)
- [ ] Voice input/output (Whisper + TTS)
