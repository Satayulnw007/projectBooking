const bookModel = require('../models/bookModel');

// GET /books 
const getAllBooks = async (req, res) => {
    try {
        const books = await bookModel.findAll();
        res.json(books);
    } catch (error) {
        console.error('getAllBooks error:', error);
        res.status(500).json({ error: error.message });
    }
};

// GET /books/:id 
const getBookById = async (req, res) => {
    try {
        const book = await bookModel.findById(req.params.id);
        if (!book) return res.status(404).json({ error: 'ไม่พบหนังสือ' });
        res.json(book);
    } catch (error) {
        console.error('getBookById error:', error);
        res.status(500).json({ error: error.message });
    }
};

// POST /books 
const createBook = async (req, res) => {
    try {
        const result = await bookModel.create(req.body);
        res.json({ message: 'เพิ่มหนังสือสำเร็จ', data: result });
    } catch (error) {
        console.error('createBook error:', error);
        res.status(500).json({ error: error.message });
    }
};

// PUT /books/:id
const updateBook = async (req, res) => {
    try {
        const result = await bookModel.update(req.params.id, req.body);
        res.json({ message: 'แก้ไขหนังสือสำเร็จ', data: result });
    } catch (error) {
        console.error('updateBook error:', error);
        res.status(500).json({ error: error.message });
    }
};

// PUT /books/:id/status 
const updateBookStatus = async (req, res) => {
    try {
        const result = await bookModel.updateStatus(req.params.id, req.body.status);
        res.json({ message: 'อัปเดตสถานะสำเร็จ', data: result });
    } catch (error) {
        console.error('updateBookStatus error:', error);
        res.status(500).json({ error: error.message });
    }
};

// DELETE /books/:id
const deleteBook = async (req, res) => {
    try {
        const result = await bookModel.remove(req.params.id);
        res.json({ message: 'ลบหนังสือสำเร็จ', data: result });
    } catch (error) {
        console.error('deleteBook error:', error);
        res.status(500).json({ error: error.message });
    }
};

// PUT /books/:id/rating 
const updateBookRating = async (req, res) => {
    const { id } = req.params;
    const { rating } = req.body; 

    try {
        const book = await bookModel.findById(id);
        if (!book) return res.status(404).json({ error: 'ไม่พบหนังสือ' });

        const currentCount = Number(book.rating_count) || 0;
        const currentAvg = Number(book.rating) || 0;
        const newRating = Number(rating);

        if (isNaN(newRating) || newRating < 1 || newRating > 5) {
            return res.status(400).json({ error: 'คะแนนต้องอยู่ระหว่าง 1-5' });
        }
        
        const newCount = currentCount + 1;
        const newAvg = ((currentAvg * currentCount) + newRating) / newCount;

        await bookModel.update(id, {
            rating: parseFloat(newAvg.toFixed(1)),
            rating_count: newCount
        });

        res.json({ 
            message: 'ขอบคุณสำหรับคะแนนรีวิว!', 
            newRating: newAvg.toFixed(1),
            totalReviews: newCount 
        });
    } catch (error) {
        console.error('updateBookRating error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการบันทึกคะแนน' });
    }
};

module.exports = { 
    getAllBooks, 
    getBookById, 
    createBook, 
    updateBook, 
    updateBookStatus, 
    deleteBook, 
    updateBookRating 
};