const { getConn } = require('../config/db');

const findAll = async (user_id) => {
    const conn = getConn();
    let sql = `
        SELECT borrows.*,
               users.firstname, users.lastname,
               books.title, books.cover, books.cover AS image, books.rating
        FROM borrows
        JOIN users ON borrows.user_id = users.id
        JOIN books ON borrows.book_id = books.id
    `;
    const params = [];
    if (user_id) {
        sql += ' WHERE borrows.user_id = ?';
        params.push(user_id);
    }
    const [rows] = await conn.query(sql, params);
    return rows;
};

const findById = async (id) => {
    const conn = getConn();
    const [rows] = await conn.query('SELECT * FROM borrows WHERE id = ?', [id]);
    return rows[0] || null;
};

const create = async ({ user_id, book_id, borrow_date, due_date }) => {
    const conn = getConn();
    await conn.query(
        'INSERT INTO borrows (user_id, book_id, borrow_date, due_date, status) VALUES (?, ?, ?, ?, "active")',
        [user_id, book_id, borrow_date, due_date]
    );
    await conn.query('UPDATE books SET status = "borrowed" WHERE id = ?', [book_id]);
};

const returnBorrow = async (id) => {
    const conn = getConn();
    const [rows] = await conn.query('SELECT book_id FROM borrows WHERE id = ?', [id]);
    if (!rows[0]) throw { statusCode: 404, message: 'ไม่พบรายการยืม' };
    const book_id = rows[0].book_id;
    await conn.query(
        'UPDATE borrows SET status = "returned", return_date = CURDATE() WHERE id = ?',
        [id]
    );
    await conn.query('UPDATE books SET status = "available" WHERE id = ?', [book_id]);
};

module.exports = { findAll, findById, create, returnBorrow };