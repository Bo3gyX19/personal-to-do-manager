export interface User {
  id: string;
  provider: 'google' | 'github';
  provider_user_id: string;
  email?: string;
  display_name: string;
  avatar_url?: string;
  created_at: Date;
  updated_at: Date;
}

export interface List {
  id: string;
  user_id: string;
  name: string;
  created_at: Date;
  updated_at: Date;
}

export interface Task {
  id: string;
  list_id: string;
  title: string;
  description?: string;
  status: 'To Do' | 'In Progress' | 'Done';
  due_date?: string;
  priority: 'Low' | 'Medium' | 'High';
  created_at: Date;
  updated_at: Date;
}

export interface JWTPayload {
  userId: string;
  provider: string;
  email?: string;
  iat?: number;
  exp?: number;
}

export interface WebSocketMessage {
  type: 'subscribe' | 'ack' | 'initial' | 'notification';
  data?: any;
}

export interface NotificationMessage {
  id: string;
  type: 'overdue' | 'due_soon';
  task: Task;
  timestamp: Date;
}
