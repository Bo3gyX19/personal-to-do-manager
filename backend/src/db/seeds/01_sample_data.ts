import { Knex } from 'knex';
import { v4 as uuidv4 } from 'uuid';

export async function seed(knex: Knex): Promise<void> {
  // Only seed in development
  if (process.env.NODE_ENV === 'production') {
    return;
  }

  await knex('tasks').del();
  await knex('lists').del();
  await knex('users').del();

  const userId = uuidv4();
  const listId = uuidv4();

  await knex('users').insert({
    id: userId,
    provider: 'google',
    provider_user_id: 'demo-user-123',
    email: 'demo@example.com',
    display_name: 'Demo User',
    avatar_url: null,
  });

  await knex('lists').insert({
    id: listId,
    user_id: userId,
    name: 'My First Project',
  });

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 5);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  await knex('tasks').insert([
    {
      id: uuidv4(),
      list_id: listId,
      title: 'Implement authentication',
      description: 'Set up Google and GitHub OAuth',
      status: 'Done',
      due_date: yesterday.toISOString().split('T')[0],
      priority: 'High',
    },
    {
      id: uuidv4(),
      list_id: listId,
      title: 'Build task list UI',
      description: 'Create responsive task list component',
      status: 'In Progress',
      due_date: today.toISOString().split('T')[0],
      priority: 'High',
    },
    {
      id: uuidv4(),
      list_id: listId,
      title: 'Add search functionality',
      description: 'Implement task search with filters',
      status: 'To Do',
      due_date: tomorrow.toISOString().split('T')[0],
      priority: 'Medium',
    },
    {
      id: uuidv4(),
      list_id: listId,
      title: 'Setup WebSocket notifications',
      description: 'Real-time task notifications',
      status: 'To Do',
      due_date: nextWeek.toISOString().split('T')[0],
      priority: 'Medium',
    },
    {
      id: uuidv4(),
      list_id: listId,
      title: 'Write tests',
      description: 'Unit and integration tests',
      status: 'To Do',
      due_date: null,
      priority: 'Low',
    },
  ]);
}
