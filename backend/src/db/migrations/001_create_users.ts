import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('provider').notNullable(); // 'google' or 'github'
    table.string('provider_user_id').notNullable();
    table.string('email');
    table.string('display_name').notNullable();
    table.string('avatar_url');
    table.timestamps(true, true);
    table.unique(['provider', 'provider_user_id']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists('users');
}
