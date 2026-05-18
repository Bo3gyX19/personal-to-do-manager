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

export interface Notification {
  id: string;
  type: 'overdue' | 'due_soon';
  task: Task;
  timestamp: Date;
  read?: boolean;
}
