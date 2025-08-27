(function () {
  const config = {
    endpoint: "http://localhost:8000/api/v1/events", // change when deployed
    ws: "ws://localhost:8000", // use wss:// on production HTTPS
    batchSize: 5,
    flushInterval: 5000, // ms
  };

  // =========================
  // === Event Queue Logic ===
  // =========================
  const STORAGE_KEY = "useProofEventQueue";

  function loadQueue() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveQueue(queue) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  }

  let queue = loadQueue();

  function addEvent(event) {
    queue.push(event);
    saveQueue(queue);
    if (queue.length >= config.batchSize) flushQueue();
  }

  async function flushQueue() {
    if (queue.length === 0) return;

    const batch = queue.slice(0, config.batchSize);

    try {
      const res = await fetch(config.endpoint + "/track", {
        method: "POST",
        body: JSON.stringify(batch),
        headers: { "Content-Type": "application/json" },
        keepalive: true,
      });

      if (res.ok) {
        queue = queue.slice(batch.length);
        saveQueue(queue);
      } else {
        console.warn("useProof: failed to send batch, will retry");
      }
    } catch (e) {
      console.warn("useProof: network error, retry later", e);
    }
  }

  setInterval(flushQueue, config.flushInterval);
  window.addEventListener("beforeunload", flushQueue);
  window.addEventListener("online", flushQueue); // flush when connection returns

  // =========================
  // === Context + Tracking ===
  // =========================
  function getContext() {
    return {
      url: location.href,
      title: document.title,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      language: navigator.language,
      screen: { w: screen.width, h: screen.height },
      ts: new Date().toISOString(),
    };
  }

  function track(eventType, data = {}) {
    addEvent({
      type: eventType,
      data,
      ctx: getContext(),
    });
  }

  function identify(userId, traits = {}) {
    addEvent({
      type: "identify",
      userId,
      traits,
      ctx: getContext(),
    });
  }

  // =========================
  // === Auto Events ===
  // =========================
  function bindAutoEvents() {
    // Pageview
    track("pageview");

    // SPA Navigation
    let lastUrl = location.href;
    new MutationObserver(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        track("pageview");
      }
    }).observe(document, { subtree: true, childList: true });

    // Clicks
    document.addEventListener("click", (e) => {
      const t = e.target;
      if (!t) return;
      track("click", {
        tag: t.tagName,
        id: t.id,
        classes: t.className,
        text: t.innerText?.slice(0, 100),
      });
    });

    // Forms
    document.addEventListener("submit", (e) => {
      const form = e.target;
      if (!form) return;
      const data = {};
      new FormData(form).forEach((v, k) => {
        if (!k.toLowerCase().includes("password")) {
          data[k] = v;
        }
      });
      track("form_submit", { form: form.action, data });
    });

    // JS Errors
    window.addEventListener("error", (e) => {
      track("js_error", {
        msg: e.message,
        file: e.filename,
        line: e.lineno,
        col: e.colno,
      });
    });
  }

  // =========================
  // === Popup Notifications ===
  // =========================
  function showPopup(eventData) {
    const popup = document.createElement("div");
    popup.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 20px;
      background: #fff;
      color: #000;
      padding: 12px 16px;
      border-radius: 8px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.15);
      z-index: 9999;
      opacity: 0;
      transition: opacity 0.4s ease;
      max-width: 260px;
      font-size: 14px;
    `;
    popup.innerHTML = `
      <div style="font-weight:bold;">
        ${eventData.user || "Someone"}
      </div>
      <div>${eventData.message || "just took an action!"}</div>
    `;

    document.body.appendChild(popup);

    requestAnimationFrame(() => (popup.style.opacity = 1));
    setTimeout(() => {
      popup.style.opacity = 0;
      setTimeout(() => popup.remove(), 500);
    }, 4000);
  }

  // =========================
  // === WebSocket Client ===
  // =========================
  function initWebSocket() {
    const scriptTag = document.currentScript;
    const apiKey = scriptTag?.getAttribute("data-api-key");
    if (!apiKey) return;

    let ws;

    function connect() {
      ws = new WebSocket(config.ws + `/live?apiKey=${apiKey}`);

      ws.onopen = () => console.log("useProof: WS connected");

      ws.onmessage = (msg) => {
        try {
          const eventData = JSON.parse(msg.data);
          showPopup(eventData);
        } catch (e) {
          console.warn("useProof: invalid WS data", e);
        }
      };

      ws.onclose = () => {
        console.warn("useProof: WS closed, retrying...");
        setTimeout(connect, 3000);
      };

      ws.onerror = (err) => {
        console.warn("useProof: WS error", err);
        ws.close();
      };
    }

    connect();
  }

  // =========================
  // === Init ===
  // =========================
  bindAutoEvents();
  initWebSocket();

  window.useProof = { track, identify, flushQueue };
})();
