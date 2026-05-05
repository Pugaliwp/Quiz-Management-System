require('dotenv').config();
const mysql = require('mysql2/promise');

console.log("=== DB Connection Debug ===");
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_PASSWORD:", process.env.DB_PASSWORD ? "***" : "undefined (or empty)");
console.log("DB_NAME:", process.env.DB_NAME);
console.log("===========================");

let poolConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

let pool = mysql.createPool(poolConfig);

// Create a wrapper so we can re-assign the pool if fallback is needed
const dbWrapper = {
    query: (...args) => pool.query(...args),
    execute: (...args) => pool.execute(...args),
    getConnection: () => pool.getConnection(),
};

// Test the connection immediately
pool.getConnection()
    .then(connection => {
        console.log(`Successfully connected to the database at ${poolConfig.host}.`);
        connection.release();
    })
    .catch(async (err) => {
        console.error("Database connection failed:", err);

        // Fallback logic for localhost
        if (poolConfig.host === '127.0.0.1' && err.message.includes('Access denied')) {
            console.log("Retrying database connection with host 'localhost'...");
            poolConfig.host = 'localhost';
            pool = mysql.createPool(poolConfig);

            try {
                const connection = await pool.getConnection();
                console.log(`Successfully connected to the database using fallback host ${poolConfig.host}.`);
                connection.release();
            } catch (fallbackErr) {
                console.error("Fallback database connection failed:", fallbackErr);
                
                // Second fallback: try quizuser
                if (poolConfig.user === 'root' && fallbackErr.message.includes('Access denied')) {
                    console.log("Retrying database connection with user 'quizuser'...");
                    poolConfig.user = 'quizuser';
                    pool = mysql.createPool(poolConfig);

                    try {
                        const connection2 = await pool.getConnection();
                        console.log(`Successfully connected to the database using fallback user ${poolConfig.user}.`);
                        connection2.release();
                    } catch (quizuserErr) {
                        console.error("Fallback quizuser database connection failed:", quizuserErr);
                    }
                }
            }
        } else if (poolConfig.user === 'root' && err.message.includes('Access denied')) {
            // If host wasn't 127.0.0.1 but we got an access denied, try quizuser directly
            console.log("Retrying database connection with user 'quizuser'...");
            poolConfig.user = 'quizuser';
            pool = mysql.createPool(poolConfig);

            try {
                const connection = await pool.getConnection();
                console.log(`Successfully connected to the database using fallback user ${poolConfig.user}.`);
                connection.release();
            } catch (quizuserErr) {
                console.error("Fallback quizuser database connection failed:", quizuserErr);
            }
        }
    });

module.exports = dbWrapper;
