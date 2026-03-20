const userModel = require('../models/userModel');
const { sendMail } = require('../config/mailer');

const createUser = async (req, res) => {
    try {
        const user = await userModel.create(req.body);

        sendMail({
            to: user.email,
            subject: '🎉 ยินดีต้อนรับสู่ระบบห้องสมุด',
            html: `
                <div style="font-family:sans-serif;max-width:480px;margin:auto">
                    <h2 style="color:#ec5b13">📚 ยินดีต้อนรับ!</h2>
                    <p>สวัสดี <b>${user.firstname} ${user.lastname}</b>,</p>
                    <p>บัญชีของคุณถูกสร้างเรียบร้อยแล้ว สามารถยืมหนังสือได้สูงสุด <b>5 เล่ม</b> ต่อครั้ง</p>
                    <p style="color:#666;font-size:13px">อีเมล: ${user.email}</p>
                </div>
            `,
        }).catch(err => console.error('📧 Email error (register):', err));

        res.json({ message: 'User added successfully', user });
    } catch (error) {
        res.status(500).json({ message: error.message, errors: error.errors || [] });
    }
};

// GET /users
const getAllUsers = async (req, res) => {
    try {
        const { email } = req.query;
        if (email) {
            const user = await userModel.findByEmail(email);
            if (!user) return res.status(404).json({ message: 'ไม่พบผู้ใช้นี้' });
            return res.json(user);
        }
        const users = await userModel.findAll();
        res.json(users);
    } catch (error) {
        console.error('getAllUsers error:', error);
        res.status(500).json({ error: error.message });
    }
};
// GET /users/:id
const getUserById = async (req, res) => {
    try {
        const user = await userModel.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        console.error('getUserById error:', error);
        res.status(500).json({ error: error.message });
    }
};

// PUT /users/:id
const updateUser = async (req, res) => {
    try {
        const result = await userModel.update(req.params.id, req.body);
        res.json({ message: 'User updated successfully', data: result });
    } catch (error) {
        console.error('updateUser error:', error);
        res.status(500).json({ error: error.message });
    }
};

// DELETE /users/:id
const deleteUser = async (req, res) => {
    try {
        const result = await userModel.remove(req.params.id);
        res.json({ message: 'User deleted successfully', data: result });
    } catch (error) {
        console.error('deleteUser error:', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };