import { redisClient } from "../db/redis.js";

const streamEvents = async (req, res) => {
  // Setup headers for SSE
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // Duplicate Redis connection for this client
  const subscriber = redisClient.duplicate();
  await subscriber.connect();

  // Subscribe to "events" channel
  await subscriber.subscribe("events", (message) => {
    res.write(`data: ${message}\n\n`); // SSE format
  });

  // Clean up when client disconnects
  req.on("close", async () => {
    await subscriber.unsubscribe("events");
    await subscriber.disconnect();
    res.end();
  });
};

export { streamEvents };
