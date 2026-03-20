const { getConn } = require('../config/db');

const findAll = async () => {
    const conn = getConn();
    const [rows] = await conn.query('SELECT * FROM books');
    return rows;
};

const findById = async (id) => {
    const conn = getConn();
    const [rows] = await conn.query('SELECT * FROM books WHERE id = ?', [id]);
    return rows[0] || null;
};

const create = async ({ title, author, category, cover, status }) => {
    const conn = getConn();
    const [result] = await conn.query(
        'INSERT INTO books (title, author, category, cover, status) VALUES (?, ?, ?, ?, ?)',
        [title, author, category, cover, status || 'available']
    );
    return result;
};

const update = async (id, data) => {
    const conn = getConn();
    const [result] = await conn.query('UPDATE books SET ? WHERE id = ?', [data, id]);
    return result;
};

const updateStatus = async (id, status) => {
    const conn = getConn();
    const [result] = await conn.query('UPDATE books SET status = ? WHERE id = ?', [status, id]);
    return result;
};

const remove = async (id) => {
    const conn = getConn();
    const [result] = await conn.query('DELETE FROM books WHERE id = ?', [id]);
    return result;
};

module.exports = { findAll, findById, create, update, updateStatus, remove };