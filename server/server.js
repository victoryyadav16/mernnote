import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import noteRoutes from './routes/noteRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: '*', // Allows Vercel frontend requests
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);


app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Express server listening on port ${PORT}`);
});

const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('❌ Missing MONGO_URI in server/.env');
} else {
  mongoose
    .connect(mongoUri)
    .then(() => console.log('✅ Connected to MongoDB Atlas'))
    .catch((err) => console.error('❌ MongoDB error:', err.message));
}