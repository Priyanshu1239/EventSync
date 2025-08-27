import { createClient } from "redis";

const redisClient = createClient({
  username: "default",
  password: "GyAQX4iDw4ABelHKuiZbDNXENR1ZmvHt",
  socket: {
    host: "redis-14176.c52.us-east-1-4.ec2.redns.redis-cloud.com",
    port: 14176,
  },
});

redisClient.on("error", (err) => console.error("Redis Client Error", err));

async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.log("✅ Redis connected");
  }
}

export { redisClient, connectRedis };
