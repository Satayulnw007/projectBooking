const express = require('express');
const router = express.Router();

const { 
    getAllBooks, 
    getBookById, 
    createBook, 
    updateBook, 
    updateBookStatus, 
    deleteBook, 
    updateBookRating 
} = require('../controllers/bookController');

const { validateBook } = require('../middlewares/validate');

router.get('/', getAllBooks);
router.get('/:id', getBookById);
router.post('/', validateBook, createBook);
router.put('/:id', updateBook);
router.put('/:id/status', updateBookStatus);
router.delete('/:id', deleteBook);
router.put('/:id/rating', updateBookRating); 

module.exports = router;