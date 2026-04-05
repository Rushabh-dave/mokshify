import { useState, useRef, useEffect } from 'react';
import './PujaChatbot.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const CHAT_API_URL = `${API_BASE}/chat`;

export default function PujaChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  function handleOpen() {
    setIsOpen(true);
  }

  function handleClose() {
    setIsOpen(false);
    // Reset conversation on close
    setMessages([]);
    setInput('');
    setLoading(false);
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', content: text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Something went wrong.');
      }

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'error', content: err.message || 'Unable to reach the assistant. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <>
      {/* ── Chat Window ── */}
      {isOpen && (
        <div className="puja-chatbot-window" id="puja-chatbot-window">
          {/* Header */}
          <div className="puja-chatbot-header">
            <span className="puja-chatbot-header__title">
              Puja Assistant 🙏
            </span>
            <button
              className="puja-chatbot-header__close"
              onClick={handleClose}
              aria-label="Close chat"
              id="puja-chatbot-close"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div className="puja-chatbot-messages" id="puja-chatbot-messages">
            {messages.length === 0 && !loading && (
              <div className="puja-chatbot-welcome">
                <span className="puja-chatbot-welcome__icon">🙏</span>
                <p className="puja-chatbot-welcome__text">
                  <strong>Namaste!</strong> I'm your Puja Assistant.<br />
                  Ask me about any Hindu ritual, puja, hawan, or ceremony.
                </p>
              </div>
            )}

            {messages.map((msg, idx) =>
              msg.role === 'error' ? (
                <div key={idx} className="puja-chatbot-msg--error">
                  ⚠ {msg.content}
                </div>
              ) : (
                <div
                  key={idx}
                  className={`puja-chatbot-msg puja-chatbot-msg--${msg.role}`}
                >
                  {msg.content}
                </div>
              )
            )}

            {loading && (
              <div className="puja-chatbot-typing">
                <span className="puja-chatbot-typing__dot" />
                <span className="puja-chatbot-typing__dot" />
                <span className="puja-chatbot-typing__dot" />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="puja-chatbot-input">
            <input
              ref={inputRef}
              className="puja-chatbot-input__field"
              type="text"
              placeholder="Ask about pujas, rituals..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              id="puja-chatbot-input"
            />
            <button
              className="puja-chatbot-input__send"
              onClick={handleSend}
              disabled={loading || !input.trim()}
              aria-label="Send message"
              id="puja-chatbot-send"
            >
              {/* Send arrow SVG */}
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* ── Floating Trigger Button ── */}
      <button
        className="puja-chatbot-trigger"
        onClick={isOpen ? handleClose : handleOpen}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        id="puja-chatbot-trigger"
      >
        {isOpen ? '✕' : '💬'}
      </button>
    </>
  );
}
