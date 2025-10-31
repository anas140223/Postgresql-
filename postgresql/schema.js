const { query, pool } = require('./db');

// SQL for creating the schema
const createSchemaSql = `
-- Drop tables if they exist to allow clean re-runs during development
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS users;

-- 1. Create the Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);`

async function setupDatabaseSchema() {
    console.log('⏳ Starting database schema setup...');
    try {
        await query(createSchemaSql);
        console.log('✅ Database schema and sample data created successfully!');
    } catch (err) {
        console.error('❌ ERROR executing schema creation SQL:', err.stack);
    } finally {
        // Important: End the connection pool after the setup is complete
        console.log('👋 Closing database connection pool.');
        await pool.end();
    }
}

// Run the setup function
setupDatabaseSchema();
