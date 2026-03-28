const { PrismaClient } = require('@prisma/client')

const 

prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  // database: process.env.DATABASE_URL || 'file:./dev.db',
})

module.exports = prisma