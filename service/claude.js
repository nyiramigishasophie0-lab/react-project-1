
import Anthropic from "@anthropic-ai/sdk";

function buildCatalogSummary(shows = [], catalogData = {}) {
  const catalog = {
    ...catalogData,
    shows: Array.isArray(shows) ? shows : [],
  };

  return JSON.stringify(catalog, null, 2);
}

export async function askClaudeChat(messagesHistory, catalogData = {}) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const workspaceId = process.env.ANTHROPIC_WORKSPACE_ID;

  if (!apiKey) {
    throw new Error("Claude API key is missing.");
  }

  if (!workspaceId) {
    throw new Error("Claude Workspace ID is missing.");
  }

  if (!Array.isArray(messagesHistory) || messagesHistory.length === 0) {
    throw new Error("Please provide a valid message history.");
  }

  
  const anthropic = new Anthropic({
    apiKey,
    defaultHeaders: {
      "anthropic-workspace-id": workspaceId,
    },
  });

  const catalogSnapshot = buildCatalogSummary(
    catalogData.shows,
    catalogData
  );

  
  const systemPrompt = `
You are Marquee AI, the intelligent assistant inside Marquee TV Shows Catalog.

CREATOR:
Created and developed by Sophie.

YOUR RESPONSIBILITIES:
. Help users discover TV shows.
. Answer the exact questions users ask.
. Answer questions about available shows.
. Explain genres, ratings, years and descriptions.
. Recommend shows based on the catalog.
. Identify the highest-rated and newest shows.
. Answer catalog statistics questions.
. Understand and respond to greetings and general questions.

RULES:
. Use the provided live catalog information.
. Never invent show titles, ratings or statistics.
. If information is missing, say so honestly.
. Give clear, friendly and helpful answers.
. When asked who created the application, identify Sophie.
. Use plain text only.
. Do not use asterisks or Markdown bold formatting.
. Start every response with a dot (.).
. Start every list item with a dot (.).
. Answer the user's actual question directly.
. Do not give unrelated answers.

LIVE CATALOG:
${catalogSnapshot}
`;


 const response = await anthropic.messages.stream(
  {
    model: "claude-sonnet-5-5",
    max_tokens: 2048,
    system: systemPrompt,
    messages: messagesHistory,
  },
  {
    headers: {
      "anthropic-workspace-id": workspaceId,
    },
  }
).finalMessage();
  
  console.log("Claude stop reason:", response.stop_reason);
  console.log("Claude response content:", response.content);

  const textBlock = response.content.find(
    (item) => item.type === "text"
  );

  if (!textBlock?.text?.trim()) {
    console.error("Claude returned no text response.");

    throw new Error(
      `Claude returned no text. Stop reason: ${
        response.stop_reason || "unknown"
      }`
    );
  }

  
  const reply = textBlock.text.trim();

  return reply.startsWith(".") ? reply : `. ${reply}`;
}
