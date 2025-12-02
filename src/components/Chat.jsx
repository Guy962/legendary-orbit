import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import * as api from '../utils/api';

export default function Chat() {
  const { token, user, logout } = useAuth();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const send = async (e) => {
    e && e.preventDefault();
    if (!input) return;
    const userMsg = { id: Date.now(), from: 'me', text: input };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await api.chat(token, userMsg.text);
      const reply = res.reply || res.message || 'Pas de réponse';
      setMessages((m) => [...m, { id: Date.now() + 1, from: 'jarvis', text: reply }]);
    } catch (e) {
      setMessages((m) => [...m, { id: Date.now() + 2, from: 'jarvis', text: 'Erreur de communication' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-root">
      <div className="chat-header">
        <div>
          <strong>{user?.email}</strong>
          <div className="muted">Connected</div>
        </div>
        <div>
          <button className="btn" onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="chat-box">
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.from === 'me' ? 'me' : 'jarvis'}`}>
            <div className="txt">{m.text}</div>
          </div>
        ))}
      </div>

      <form className="chat-compose" onSubmit={send}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={loading ? 'Envoi...' : 'Écris un message à Jarvis...'} />
        <button className="btn primary" type="submit">Envoyer</button>
      </form>
    </div>
  );
}
