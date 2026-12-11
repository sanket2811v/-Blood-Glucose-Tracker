import { PrismaClient } from '@prisma/client';
import env from './env.js';

const globalForPrisma = globalThis;

function createPrismaClient() {
  try {
    return new PrismaClient({
      log: env.nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
    });
  } catch (error) {
    console.error('Failed to initialize Prisma Client:', error);
    throw error;
  }
}

const prisma = globalForPrisma.__sweetyPrisma ?? createPrismaClient();

if (env.nodeEnv !== 'production') {
  globalForPrisma.__sweetyPrisma = prisma;
}

/**
 * Verifies PostgreSQL connectivity through Prisma.
 * Returns { connected: true } or { connected: false, error }.
 */
export async function verifyDatabaseConnection() {
  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    return { connected: true };
  } catch (error) {
    return { connected: false, error: error.message };
  }
}

export default prisma;
