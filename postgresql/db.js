const { Pool } = require('pg');


const pool = new Pool({
    user: 'u0_a1344',
    host: '127.0.0.1',
    database: 'mytest_db',
    port: 5432,
    max: 20,
    idleTimeoutMillis: 30000,
});


async function testDbConnection() {
    try {
        
        const res = await pool.query('SELECT NOW()');
        console.log('✅ PostgreSQL Connected successfully! Current time:', res.rows[0].now);
    } catch (err) {
        console.error('❌ Database Connection Error:', err.message);
      
    }
}


testDbConnection();

module.exports = {
    
    query: (text, params) => pool.query(text, params), 
    pool :pool
};
