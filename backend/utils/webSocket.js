import { WebSocketServer } from "ws";
import { redisClient } from "../db/redis.js";
import {Site} from "../models/site.model.js"; // assuming you have a Site schema

async function startWebSocket(server) {
  const wss = new WebSocketServer({ server });

  // Setup Redis subscriber
  const subscriber = redisClient.duplicate();
  await subscriber.connect();
  await subscriber.subscribe("events", (message) => {
    const event = JSON.parse(message);

    // Broadcast only to matching site clients
    wss.clients.forEach((client) => {
      if (client.readyState === client.OPEN && client.siteId === event.siteId.toString()) {
        client.send(JSON.stringify(event));
      }
    });
  });

  // Handle new client connection
  wss.on("connection", async (ws, req) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const siteApiKey = url.searchParams.get("apiKey");

      // Lookup site from DB using apiKey
      const site = await Site.findOne({ apiKey: siteApiKey });
      if (!site) {
        ws.close(4001, "Invalid API Key");
        return;
      }

      ws.siteId = site._id.toString(); // bind siteId
      console.log("New WS client connected for site:", site.domain);
    } catch (err) {
      console.error("WS connection error:", err);
      ws.close();
    }
  });

  console.log("✅ WebSocket server running");
}

export default startWebSocket;
