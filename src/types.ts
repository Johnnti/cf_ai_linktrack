// Type definitions for the Worker environment
export interface Env {
  DB: D1Database;
  AI: Ai;
}

export interface Connection {
  id?: number;
  name: string;
  title?: string;
  company?: string;
  category: string;
  connected_at?: string;
  created_at?: string;
}
