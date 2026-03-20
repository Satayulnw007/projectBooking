const borrowModel = require('../models/borrowModel');
const userModel = require('../models/userModel');
const bookModel = require('../models/bookModel');
const { sendMail } = require('../config/mailer');

// GET /borrows  
const getAllBorrows = async (req, res) => {
    try {
        const { user_id } = req.query;
        const borrows = await borrowModel.findAll(user_id || null);
        res.json(borrows);
    } catch (error) {
        console.error('getAllBorrows error:', error);
        res.status(500).json({ error: error.message });
    }
};

// POST /borrows
const createBorrow = async (req, res) => {
    try {
        await borrowModel.create(req.body);

        const user = await userModel.findById(req.body.user_id);
        const book = await bookModel.findById(req.body.book_id);

        if (user?.email) {
            sendMail({
                to: user.email,
                subject: '✅ ยืมหนังสือสำเร็จ - ระบบห้องสมุด',
                html: `
                    <div style="font-family:sans-serif;max-width:480px;margin:auto">
                        <h2 style="color:#ec5b13">📚 ยืมหนังสือสำเร็จ</h2>
                        <p>สวัสดี <b>${user.firstname}</b>,</p>
                        <p>คุณได้ยืมหนังสือ <b>"${book.title}"</b> เรียบร้อยแล้ว</p>
                        <table style="border-collapse:collapse;width:100%">
                            <tr><td style="padding:8px;background:#f8f6f6"><b>วันที่ยืม</b></td><td style="padding:8px">${req.body.borrow_date}</td></tr>
                            <tr><td style="padding:8px;background:#f8f6f6"><b>กำหนดคืน</b></td><td style="padding:8px;color:#ec5b13"><b>${req.body.due_date}</b></td></tr>
                        </table>
                        <p style="color:#666;font-size:13px;margin-top:16px">กรุณาคืนหนังสือภายในกำหนด ขอบคุณครับ</p>
                    </div>
                `,
            }).catch(err => console.error('📧 Email error (borrow):', err));
        }

        res.json({ message: 'ยืมหนังสือสำเร็จ' });
    } catch (error) {
        console.error('createBorrow error:', error);
        res.status(500).json({ error: error.message });
    }
};

// PUT /borrows/:id/return
const returnBorrow = async (req, res) => {
    try {
        const borrow = await borrowModel.findById(req.params.id);
        await borrowModel.returnBorrow(req.params.id);

        if (borrow) {
            const user = await userModel.findById(borrow.user_id);
            const book = await bookModel.findById(borrow.book_id);

            if (user?.email) {
                sendMail({
                    to: user.email,
                    subject: '📗 คืนหนังสือสำเร็จ - ระบบห้องสมุด',
                    html: `
                        <div style="font-family:sans-serif;max-width:480px;margin:auto">
                            <h2 style="color:#16a34a">📗 คืนหนังสือสำเร็จ</h2>
                            <p>สวัสดี <b>${user.firstname}</b>,</p>
                            <p>คุณได้คืนหนังสือ <b>"${book.title}"</b> เรียบร้อยแล้ว ขอบคุณครับ</p>
                        </div>
                    `,
                }).catch(err => console.error('📧 Email error (return):', err));
            }
        }

        res.json({ message: 'คืนหนังสือสำเร็จ' });
    } catch (error) {
        console.error('returnBorrow error:', error);
        res.status(error.statusCode || 500).json({ error: error.message });
    }
};

module.exports = { getAllBorrows, createBorrow, returnBorrow };