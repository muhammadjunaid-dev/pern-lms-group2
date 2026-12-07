const { Pool, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');
require('dotenv').config();

// Route PostgreSQL queries over WebSocket (port 443) so university firewalls don't block port 5432
neonConfig.webSocketConstructor = ws;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Log unexpected errors on idle database clients without crashing the process
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL idle client error:', err.message);
});

module.exports = pool;