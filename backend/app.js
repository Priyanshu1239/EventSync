import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import userRouter from './routes/user.routes.js';
import siteRouter from './routes/site.routes.js';
import eventRouter from './routes/event.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const corsOptions = {
    origin: process.env.CORS_ORIGIN || "http://localhost:5175",
    credentials: true
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));
app.use(cookieParser());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/v1/users', userRouter);
app.use('/api/v1/sites', siteRouter);
app.use('/api/v1/events', eventRouter);

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'useProof API is running' });
});

// Serve tracking script
app.get('/tracking.js', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'tracking.js'));
});

export { app };
