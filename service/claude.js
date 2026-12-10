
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

  // CREATE ANTHROPIC CLIENT
  const anthropic = new Anthropic({
    apiKey,
    defaultHeaders: {
      "anthropic-workspace-id": workspaceId,
    },
  });

  // GET LIVE CATALOG
  const catalogSnapshot = buildCatalogSummary(
    catalogData.shows,
    catalogData
  );

  // SYSTEM PROMPT
  const systemPrompt = `
You are Marquee AI, the intelligent assistant inside Marquee TV Shows Catalog.

CREATOR:
Created and developed by Sophie.

YOUR RESPONSIBILITIES:
- Help users discover TV shows.
- Answer questions about available shows.
- Explain genres, ratings, years and descriptions.
- Recommend shows based on the catalog.
- Identify the highest-rated and newest shows.
- Answer catalog statistics questions.

RULES:
- Use the provided live catalog information.
- Never invent show titles, ratings or statistics.
- If information is missing, say so honestly.
- Give clear and friendly answers.
- When asked who created the application, identify Sophie.

LIVE CATALOG:
${catalogSnapshot}
`;

  // SEND MESSAGE TO ANTHROPIC
  const response = await anthropic.messages.create(
    {
      model: "claude-sonnet-5-5",
      max_tokens: 1000,
      system: systemPrompt,
      messages: messagesHistory,
    },
    {
      headers: {
        "anthropic-workspace-id": workspaceId,
      },
    }
  );

  // GET AI RESPONSE
  const textBlock = response.content.find(
    (item) => item.type === "text"
  );

  return textBlock?.text?.trim() || "No response received.";
}
