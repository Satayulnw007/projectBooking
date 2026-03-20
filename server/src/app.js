const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const userRoutes = require('./routes/userRoutes');
const bookRoutes = require('./routes/bookRoutes');
const borrowRoutes = require('./routes/borrowRoutes');

const app = express();

app.use(cors());
app.use(bodyParser.json());

// ── Static files  ──────────────────────────────
app.use('/images', express.static(path.join(__dirname, '..', 'images')));

// Routes
app.use('/users', userRoutes);
app.use('/books', bookRoutes);
app.use('/borrows', borrowRoutes);

// Health check
app.get('/', (req, res) => {
    res.json({ message: '📚 Library API is running' });
});

module.exports = app;