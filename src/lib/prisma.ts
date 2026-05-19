import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient;

if (process.env.NODE_ENV === 'production') {
  const isPostgres = process.env.DATABASE_URL?.startsWith('postgres') || false;
  if (isPostgres) {
    try {
      // Dynamic imports for production Postgres adapters
      const { PrismaPg } = require('@prisma/adapter-pg');
      const { Pool } = require('pg');
      const pool = new Pool({ connectionString: process.env.DATABASE_URL });
      const adapter = new PrismaPg(pool);
      prisma = new PrismaClient({ adapter });
    } catch (e) {
      console.error(
        'Failed to load PostgreSQL driver adapter. Please run: npm install @prisma/adapter-pg pg',
        e
      );
      // Fallback or throw
      throw e;
    }
  } else {
    const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
    const adapter = new PrismaBetterSqlite3({
      url: process.env.DATABASE_URL || 'file:./dev.db',
    });
    prisma = new PrismaClient({ adapter });
  }
} else {
  // Development: cache client on global context to prevent hot-reload socket leaks
  const globalForPrisma = global as unknown as { prisma: PrismaClient };
  if (!globalForPrisma.prisma) {
    const isPostgres = process.env.DATABASE_URL?.startsWith('postgres') || false;
    if (isPostgres) {
      try {
        const { PrismaPg } = require('@prisma/adapter-pg');
        const { Pool } = require('pg');
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });
        const adapter = new PrismaPg(pool);
        globalForPrisma.prisma = new PrismaClient({ adapter });
      } catch (e) {
        console.error(
          'Failed to load PostgreSQL driver adapter in dev. Please run: npm install @prisma/adapter-pg pg',
          e
        );
        throw e;
      }
    } else {
      const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
      const adapter = new PrismaBetterSqlite3({
        url: process.env.DATABASE_URL || 'file:./dev.db',
      });
      globalForPrisma.prisma = new PrismaClient({ adapter });
    }
  }
  prisma = globalForPrisma.prisma;
}

export { prisma };
