require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });
        console.log("Connected successfully as " + process.env.DB_USER + "!");
        const [rows] = await connection.execute('SELECT 1 as success');
        console.log("Query result:", rows);
        await connection.end();
    } catch (e) {
        console.error("Connection failed:", e);
    }
}
testConnection();
