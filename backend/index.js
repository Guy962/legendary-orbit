require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/chat', chatRoutes);

app.get('/', (req, res) => res.json({status: 'jarvis-backend', env: process.env.NODE_ENV || 'dev'}));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Jarvis backend running on http://localhost:${PORT}`));
