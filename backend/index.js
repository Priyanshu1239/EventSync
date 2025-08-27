import dotenv from 'dotenv';
import connectDB from './db/db.js';
import { app } from './app.js';
import { connectRedis } from './db/redis.js';
import startWebSocket from './utils/webSocket.js';

dotenv.config({ path: "./.env" });

const PORT = process.env.PORT || 8000;

connectDB()
connectRedis()
.then(() => {
    console.log("Connected to MongoDB");

    const server = app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });

    // Start WebSocket server
    startWebSocket(server);
})
.catch((err) => {
    console.error("Database connection error:", err);
});


