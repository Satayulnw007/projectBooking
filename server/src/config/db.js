const mysql = require('mysql2/promise');

let conn;

const initMySQL = async () => {
    conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'root',
        database: process.env.DB_NAME || 'webdb',
        port: process.env.DB_PORT || 8809,
    });
    console.log('✅ Connected to MySQL database');
};

const getConn = () => conn;

module.exports = { initMySQL, getConn };