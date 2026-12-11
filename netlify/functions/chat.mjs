
import { askClaudeChat } from "../../service/claude.js";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({
        error: "Method not allowed.",
      }),
      {
        status: 405,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }

  try {
    const { messagesHistory, shows = [] } = await req.json();

    if (
      !Array.isArray(messagesHistory) ||
      messagesHistory.length === 0
    ) {
      return new Response(
        JSON.stringify({
          error: "Please provide a message.",
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
    }

    const reply = await askClaudeChat(
      messagesHistory,
      { shows }
    );

    return new Response(
      JSON.stringify({ reply }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

  } catch (error) {
    console.error("Claude API error:", error);

    return new Response(
      JSON.stringify({
        error: error.message || "Unable to connect to Claude.",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
};
