
import { useState } from "react";

export function Chatbot({ shows = [] }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  async function handleSend(e) {
    e.preventDefault();

    const question = message.trim();

    if (!question || loading) return;

    const updatedMessages = [
      ...messages,
      { text: question, sender: "user" },
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const messagesHistory = updatedMessages.map((item) => ({
        role: item.sender === "user" ? "user" : "assistant",
        content: item.text,
      }));

      const response = await fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messagesHistory,
          shows,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.reply || "Unable to connect to Claude.");
      }

      setMessages((previous) => [
        ...previous,
        {
          text: data.reply,
          sender: "bot",
        },
      ]);

    } catch (error) {
      console.error("Chatbot error:", error);

      setMessages((previous) => [
        ...previous,
        {
          text: error.message || "Unable to connect to Claude.",
          sender: "bot",
        },
      ]);

    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="chatbot">
      <h2>Marquee AI</h2>

      <p>Ask me anything about TV shows!</p>

      <div className="chat-messages">
        {messages.length === 0 && (
          <p className="chat-welcome">
            Hello! Ask me about your favorite TV shows.
          </p>
        )}

        {messages.map((item, index) => (
          <div key={index} className={`message ${item.sender}`}>
            {item.text}
          </div>
        ))}

        {loading && (
          <div className="message bot">
            Thinking...
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="chat-form">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about a TV show..."
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !message.trim()}
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </form>
    </section>
  );
}
