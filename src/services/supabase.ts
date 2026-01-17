import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';
import type { Todo, CreateTodoInput } from '../types.js';

const supabase = createClient(config.supabase.url, config.supabase.anonKey);

export async function createTodo(input: CreateTodoInput): Promise<Todo> {
  const { data, error } = await supabase
    .from('todos')
    .insert(input)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create todo: ${error.message}`);
  }

  return data;
}

export async function getTodosByPhoneNumber(phoneNumber: string): Promise<Todo[]> {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .eq('phone_number', phoneNumber)
    .eq('completed', false)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch todos: ${error.message}`);
  }

  return data || [];
}

export async function completeTodo(id: string, phoneNumber: string): Promise<Todo | null> {
  const { data, error } = await supabase
    .from('todos')
    .update({ completed: true })
    .eq('id', id)
    .eq('phone_number', phoneNumber)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to complete todo: ${error.message}`);
  }

  return data;
}

export async function deleteTodo(id: string, phoneNumber: string): Promise<boolean> {
  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('id', id)
    .eq('phone_number', phoneNumber);

  if (error) {
    throw new Error(`Failed to delete todo: ${error.message}`);
  }

  return true;
}

export async function completeTodoByIndex(index: number, phoneNumber: string): Promise<Todo | null> {
  const todos = await getTodosByPhoneNumber(phoneNumber);

  if (index < 1 || index > todos.length) {
    return null;
  }

  const todo = todos[index - 1];
  return completeTodo(todo.id, phoneNumber);
}
