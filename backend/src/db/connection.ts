import knex from 'knex';
import config from '../../knexfile';

const environment = process.env.NODE_ENV || 'development';
const knexConfig = config[environment];

if (!knexConfig) {
  throw new Error(`Knex configuration not found for environment: ${environment}`);
}

export const db = knex(knexConfig);

export async function initDatabase() {
  try {
    await db.migrate.latest();
    console.log('Database migrations completed');
  } catch (error) {
    console.error('Database migration failed:', error);
    throw error;
  }
}

export async function closeDatabase() {
  await db.destroy();
}
