import { SYSTEM_PROMPT } from './sections';
import type { SectionDef } from './sections';
import type { Message } from './store';

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function getCoachFeedback(
  apiKey: string,
  section: SectionDef,
  allSectionsContext: string,
  currentInputsSummary: string,
  conversationHistory: Message[],
  userMessage?: string
): Promise<string> {
  const systemPrompt = `${SYSTEM_PROMPT}\n\n${section.coachInstructions}`;

  const messages: AnthropicMessage[] = [];

  // First message: inject all context
  let contextMessage = `Here is the student's work so far across their PRD:\n${allSectionsContext}\n\n[Current Section: ${section.title}]\n${currentInputsSummary}`;

  if (conversationHistory.length === 0) {
    contextMessage += '\n\nPlease provide coaching feedback on the current section.';
    messages.push({ role: 'user', content: contextMessage });
  } else {
    messages.push({ role: 'user', content: contextMessage + '\n\nPlease provide coaching feedback on the current section.' });

    // Add conversation history
    for (const msg of conversationHistory) {
      messages.push({ role: msg.role, content: msg.content });
    }

    // Add new user message if present
    if (userMessage) {
      messages.push({ role: 'user', content: userMessage });
    }
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      (error as Record<string, unknown>)?.error
        ? JSON.stringify((error as Record<string, unknown>).error)
        : `API error: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  const content = (data as { content: Array<{ type: string; text: string }> }).content;
  if (content && content.length > 0 && content[0].type === 'text') {
    return content[0].text;
  }
  throw new Error('Unexpected response format from API');
}
