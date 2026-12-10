
import { askClaudeChat } from "../../service/claude.js";

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { reply: "Method not allowed." },
      { status: 405 }
    );
  }

  try {
    const { messagesHistory, shows = [] } = await req.json();

    if (!Array.isArray(messagesHistory) || messagesHistory.length === 0) {
      return Response.json(
        { reply: "Please provide a message." },
        { status: 400 }
      );
    }

    const reply = await askClaudeChat(
      messagesHistory,
      { shows }
    );

    return Response.json({ reply });
  } catch (error) {
    console.error("Claude API error:", error);

    return Response.json(
      { reply: error.message || "Unable to connect to Claude." },
      { status: 500 }
    );
  }
};
