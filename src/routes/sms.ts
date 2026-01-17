import { Router, Request, Response } from 'express';
import twilio from 'twilio';
import { parseCommand, summarizeMessage } from '../services/claude.js';
import { createTodo, getTodosByPhoneNumber, completeTodoByIndex } from '../services/supabase.js';
import type { TwilioWebhookBody } from '../types.js';

const router = Router();
const { MessagingResponse } = twilio.twiml;

function sendTwimlResponse(res: Response, message: string): void {
  const twiml = new MessagingResponse();
  twiml.message(message);
  res.type('text/xml');
  res.send(twiml.toString());
}

router.post('/webhook', async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as TwilioWebhookBody;
    const { From: phoneNumber, Body: messageBody } = body;

    if (!phoneNumber || !messageBody) {
      sendTwimlResponse(res, 'Invalid request');
      return;
    }

    console.log(`Received message from ${phoneNumber}: ${messageBody}`);

    const command = await parseCommand(messageBody);

    switch (command.type) {
      case 'list': {
        const todos = await getTodosByPhoneNumber(phoneNumber);
        if (todos.length === 0) {
          sendTwimlResponse(res, 'You have no active todos. Send me a message to add one!');
        } else {
          const todoList = todos
            .map((todo, index) => `${index + 1}. ${todo.summary}`)
            .join('\n');
          sendTwimlResponse(res, `Your todos:\n${todoList}`);
        }
        break;
      }

      case 'complete': {
        if (!command.index) {
          sendTwimlResponse(res, 'Please specify which todo to complete (e.g., "done 1")');
          return;
        }
        const completedTodo = await completeTodoByIndex(command.index, phoneNumber);
        if (completedTodo) {
          sendTwimlResponse(res, `Completed: "${completedTodo.summary}"`);
        } else {
          sendTwimlResponse(res, `No todo found at position ${command.index}. Send "list" to see your todos.`);
        }
        break;
      }

      case 'help': {
        const helpMessage = `Todo Assistant Commands:
- Send any message to add a todo
- "list" - View your todos
- "done X" - Complete todo #X
- "help" - Show this message`;
        sendTwimlResponse(res, helpMessage);
        break;
      }

      case 'add':
      default: {
        const summary = await summarizeMessage(command.content || messageBody);
        await createTodo({
          phone_number: phoneNumber,
          original_message: messageBody,
          summary,
        });
        sendTwimlResponse(res, `Added: "${summary}"`);
        break;
      }
    }
  } catch (error) {
    console.error('Error processing SMS:', error);
    sendTwimlResponse(res, 'Sorry, something went wrong. Please try again.');
  }
});

export default router;
