import { PrismaClient } from '@prisma/client';
import Redis from 'redis';

// Prisma Client
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// Redis Client
export const redis = Redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redis.on('error', (err) => {
  console.error('Redis connection error:', err);
});

redis.on('connect', () => {
  console.log('✅ Conectado a Redis');
});

// Initialize connections
export const initializeDatabase = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Conectado a PostgreSQL');
    
    await redis.connect();
    console.log('✅ Redis inicializado');
  } catch (error) {
    console.error('❌ Error conectando a la base de datos:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
  await redis.quit();
});