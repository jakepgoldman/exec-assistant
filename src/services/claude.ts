import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';

const anthropic = new Anthropic({
  apiKey: config.anthropic.apiKey,
});

export async function summarizeMessage(message: string): Promise<string> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 150,
    messages: [
      {
        role: 'user',
        content: `Summarize the following message into a brief, actionable todo item. Keep it concise (under 100 characters if possible). Just return the summary, no prefix or explanation.

Message: "${message}"`,
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from Claude');
  }

  return textBlock.text.trim();
}

export interface ParsedCommand {
  type: 'add' | 'list' | 'complete' | 'help' | 'unknown';
  content?: string;
  index?: number;
}

export async function parseCommand(message: string): Promise<ParsedCommand> {
  const lowerMessage = message.toLowerCase().trim();

  // Simple command detection
  if (lowerMessage === 'list' || lowerMessage === 'todos' || lowerMessage === 'show') {
    return { type: 'list' };
  }

  if (lowerMessage === 'help' || lowerMessage === '?') {
    return { type: 'help' };
  }

  // Check for "done X" or "complete X" pattern
  const completeMatch = lowerMessage.match(/^(done|complete|finish|check)\s+(\d+)$/);
  if (completeMatch) {
    return { type: 'complete', index: parseInt(completeMatch[2], 10) };
  }

  // Default: treat as a new todo item
  return { type: 'add', content: message };
}
