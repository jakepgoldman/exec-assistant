export interface Todo {
  id: string;
  phone_number: string;
  original_message: string;
  summary: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateTodoInput {
  phone_number: string;
  original_message: string;
  summary: string;
}

export interface TwilioWebhookBody {
  MessageSid: string;
  AccountSid: string;
  From: string;
  To: string;
  Body: string;
  NumMedia?: string;
}
