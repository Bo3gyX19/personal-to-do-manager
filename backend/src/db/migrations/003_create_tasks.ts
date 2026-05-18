import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('tasks', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('list_id').notNullable().references('id').inTable('lists').onDelete('cascade');
    table.string('title').notNullable();
    table.text('description');
    table.enum('status', ['To Do', 'In Progress', 'Done']).defaultTo('To Do');
    table.date('due_date');
    table.enum('priority', ['Low', 'Medium', 'High']).defaultTo('Medium');
    table.timestamps(true, true);
    table.index('list_id');
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists('tasks');
}
