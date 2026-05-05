const mysql = require('mysql2/promise');

async function testConnection() {
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: ''
        });
        console.log("Connected successfully with empty password!");
        const [users] = await connection.execute('SELECT user, host, plugin FROM mysql.user');
        console.log("Users:", users);
        const [dbs] = await connection.execute('SHOW DATABASES');
        console.log("Databases:", dbs);
        connection.end();
    } catch (e) {
        console.log("Empty password failed:", e.message);
    }
}
testConnection();
