const { getConn } = require('../config/db');

const findAll = async () => {
    const conn = getConn();
    const [rows] = await conn.query('SELECT * FROM users');
    return rows;
};

const findByEmail = async (email) => {
    const conn = getConn();
    const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
};

const findById = async (id) => {
    const conn = getConn();
    const [rows] = await conn.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
};

const create = async (userData) => {
    const conn = getConn();
    const [result] = await conn.query('INSERT INTO users SET ?', userData);
    const [rows] = await conn.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
    return rows[0];
};

const update = async (id, userData) => {
    const conn = getConn();
    const [result] = await conn.query('UPDATE users SET ? WHERE id = ?', [userData, id]);
    return result;
};

const remove = async (id) => {
    const conn = getConn();
    const [result] = await conn.query('DELETE FROM users WHERE id = ?', [id]);
    return result;
};

module.exports = { findAll, findByEmail, findById, create, update, remove };