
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

      const text = await response.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        console.error("Invalid server response:", text);
        throw new Error(
          `Invalid server response. Status: ${response.status}. Check Netlify Function logs.`
        );
      }

      if (!response.ok) {
        throw new Error(data.error || "Unable to connect to Claude.");
      }

      if (!data.reply) {
        throw new Error("Claude did not return a reply.");
      }

      setMessages((previous) => [
        ...previous,
        { text: data.reply, sender: "bot" },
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
      <h2>Sophie AI</h2>

      <p>Ask me anything about TV shows!</p>

      <div className="chat-messages">
        {messages.length === 0 && (
          <p className="chat-welcome">
            Hello! Welcome to Marquee TV Shows Catalog. I'm Marquee AI,
            and I'm here to help you discover your next favorite show.
            Here are a few things I can help with:
            <br />
            Find shows by genre: drama, comedy, sci-fi, horror, crime,
            anime, and more.
            <br />
            Recommend shows based on what you like.
            <br />
            Find highest-rated and newest shows in the catalog.
            <br />
            Show details: ratings, years, and descriptions.
            <br />
            Catalog stats: counts, averages, and more.
            <br />
            What are you in the mood to watch today?
          </p>
        )}

        {messages.map((item, index) => (
          <div key={index} className={`message ${item.sender}`}>
            {item.text}
          </div>
        ))}

        {loading && (
          <div className="message bot">Thinking...</div>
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
