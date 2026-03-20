const express = require('express');
const router = express.Router();
const { getAllBorrows, createBorrow, returnBorrow } = require('../controllers/borrowController');
const { validateBorrow } = require('../middlewares/validate');

router.get('/', getAllBorrows);
router.post('/', validateBorrow, createBorrow);
router.put('/:id/return', returnBorrow);

module.exports = router;