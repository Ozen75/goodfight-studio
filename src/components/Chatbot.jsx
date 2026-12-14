import { useState, useRef, useEffect, useCallback } from "react";
import { getBotReply, QUICK_REPLIES } from "../utils/chatbotEngine";
import { studioProfile } from "../data/studio";
import "./Chatbot.css";

const INITIAL_MESSAGE = {
  role: "assistant",
  content: `Halo! 👋 Saya asisten virtual ${studioProfile.name}. Ada yang bisa saya bantu soal harga, fasilitas, jam buka, atau cara booking?`,
};

export default function Chatbot({ onClose }) {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const sendMessage = useCallback(
    (rawText) => {
      const text = (rawText ?? input).trim();
      if (!text || isTyping) return;

      setMessages((prev) => [...prev, { role: "user", content: text }]);
      setInput("");
      setIsTyping(true);

      setTimeout(() => {
        const reply = getBotReply(text);
        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
        setIsTyping(false);
      }, 400 + Math.random() * 400);
    },
    [input, isTyping]
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      <div
        className="gf-chat-overlay"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="gf-chat-panel" role="dialog" aria-label="Chat Asisten Virtual">
        {/* Header */}
        <div className="gf-chat-header">
          <div className="gf-chat-header__left">
            <div className="gf-chat-avatar">🎸</div>
            <div>
              <div className="gf-chat-title">{studioProfile.name}</div>
              <div className="gf-chat-subtitle">
                <span className="gf-chat-dot" />
                Asisten Virtual · Online
              </div>
            </div>
          </div>
          <button
            className="gf-chat-close"
            onClick={onClose}
            aria-label="Tutup chat"
            type="button"
          >
            ×
          </button>
        </div>

        {/* Messages */}
        <div className="gf-chat-messages">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`gf-chat-row ${
                m.role === "user" ? "gf-chat-row--user" : "gf-chat-row--bot"
              }`}
            >
              <div
                className={`gf-chat-bubble ${
                  m.role === "user"
                    ? "gf-chat-bubble--user"
                    : "gf-chat-bubble--bot"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="gf-chat-row gf-chat-row--bot">
              <div className="gf-chat-typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          {messages.length === 1 && !isTyping && (
            <div className="gf-chat-quick">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="gf-chat-quick-btn"
                  onClick={() => sendMessage(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="gf-chat-input-area">
          <input
            ref={inputRef}
            type="text"
            className="gf-chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tulis pertanyaan..."
            disabled={isTyping}
          />
          <button
            type="button"
            className="gf-chat-send"
            onClick={() => sendMessage()}
            disabled={!input.trim() || isTyping}
          >
            Kirim
          </button>
        </div>
      </div>
    </>
  );
}