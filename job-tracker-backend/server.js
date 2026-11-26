const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// 1. dotenv ko baaki saare imports se pehle config karna zaroori hai
dotenv.config();

const connectDB = require('./db');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');
const jobRoutes = require('./routes/jobRoutes');

connectDB();

const app = express();

app.use(cors({
  origin: [
    'https://careertrack-f3ywidbda-myproject-1137.vercel.app',
    'https://careertrack-ai-three.vercel.app',
    /\.vercel\.app$/
  ],
  credentials: true
}));

app.options('/{*splat}', cors());

app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/jobs', jobRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));