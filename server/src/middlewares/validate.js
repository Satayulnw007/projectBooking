const validateUser = (req, res, next) => {
    const { firstname, lastname, email, phone } = req.body;
    const errors = [];
    if (!firstname) errors.push('กรุณากรอกชื่อ !!!');
    if (!lastname) errors.push('กรุณากรอกนามสกุล !!!');
    if (!email) errors.push('กรุณากรอกอีเมล !!!');
    if (!phone) errors.push('กรุณากรอกเบอร์โทรศัพท์ !!!');

    if (errors.length > 0) {
        return res.status(400).json({
            message: 'กรุณากรอกข้อมูลให้ครบถ้วน',
            errors,
        });
    }
    next();
};

const validateBook = (req, res, next) => {
    const { title, author } = req.body;
    if (!title || !author) {
        return res.status(400).json({ error: 'กรุณากรอก title และ author' });
    }
    next();
};

const validateBorrow = (req, res, next) => {
    const { user_id, book_id, borrow_date, due_date } = req.body;
    if (!user_id || !book_id || !borrow_date || !due_date) {
        return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน (user_id, book_id, borrow_date, due_date)' });
    }
    next();
};

module.exports = { validateUser, validateBook, validateBorrow };