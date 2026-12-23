import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { CLOSE, MAX_SAVE_BYTES, normalizeCode } from "@bros/shared";
import { WebSocketServer, type WebSocket } from "ws";
import { configFromEnv, originAllowed, type ServerConfig } from "./config";
import { loadDotEnv } from "./dotenv";
import { MAX_FEEDBACK, cleanFeedback } from "./feedback";
import { RoomRegistry } from "./rooms";
import { visitCounter } from "./stats";

/** Best-effort limit per IP. */
function limiter(perMinute = 10) {
  const seen = new Map<string, number[]>();
  return (ip: string, now = Date.now()) => {
    const list = (seen.get(ip) ?? []).filter((t) => now - t < 60_000);
    if (list.length >= perMinute) return false;
    list.push(now);
    seen.set(ip, list);
    if (seen.size > 10_000) seen.clear();
    return true;
  };
}

export function startServer(cfg: ServerConfig = configFromEnv()) {
  const rooms = new RoomRegistry(cfg);
  const allowCreate = limiter(cfg.roomsPerMinute);
  const allowFeedback = limiter(6);
  const visits = visitCounter(cfg.quiet ? () => {} : undefined);
  const clientIp = (req: IncomingMessage) => {
    const fwd = cfg.trustProxy ? String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() : "";
    return fwd || req.socket.remoteAddress || "?";
  };

  const reply = (res: ServerResponse, status: number, data: unknown, origin?: string) => {
    const headers: Record<string, string> = { "content-type": "application/json", "cache-control": "no-store" };
    if (origin !== undefined) {
      headers["access-control-allow-origin"] = origin || "*";
      headers["access-control-allow-methods"] = "GET, POST, OPTIONS";
      headers["access-control-allow-headers"] = "content-type";
      headers["access-control-max-age"] = "86400";
      headers.vary = "origin";
    }
    res.writeHead(status, headers);
    res.end(data === null ? undefined : JSON.stringify(data));
  };

  const http = createServer((req, res) => {
    const origin = req.headers.origin;
    const allowed = originAllowed(origin, cfg.allowedOrigins);
    const cors = allowed ? origin ?? "" : undefined;
    const path = (req.url ?? "/").split("?")[0];

    if (req.method === "OPTIONS") return reply(res, allowed ? 204 : 403, null, cors);
    if (!allowed) return reply(res, 403, { error: "origin_not_allowed" });

    // the title screen says so when it wakes the server up
    if (path === "/api/health" && (req.url ?? "").endsWith("?title")) visits.count();
    if (path === "/api/health" || path === "/") return reply(res, 200, { ok: true, rooms: rooms.count }, cors);

    if (path === "/api/rooms" && req.method === "POST") {
      if (!allowCreate(clientIp(req))) {
        req.resume();
        return reply(res, 429, { error: "rate_limited" }, cors);
      }
      // the body is optional: {"code": "K7QX2"} reopens a room after a restart
      let body = "";
      req.on("data", (d) => {
        if (body.length < 200) body += d;
      });
      req.on("end", () => {
        let wanted: unknown;
        try {
          wanted = JSON.parse(body.slice(0, 200)).code;
        } catch {
          /* no body: any code will do */
        }
        const room = rooms.create(wanted);
        if (!room) return reply(res, 503, { error: "busy" }, cors);
        reply(res, 200, { code: room.code }, cors);
      });
      return;
    }
    if (path === "/api/feedback" && req.method === "POST") {
      if (!allowFeedback(clientIp(req))) {
        req.resume();
        return reply(res, 429, { error: "rate_limited" }, cors);
      }
      let body = "";
      req.on("data", (d) => {
        if (body.length < MAX_FEEDBACK) body += d;
      });
      req.on("end", () => {
        const line = body.length <= MAX_FEEDBACK ? cleanFeedback(body) : null;
        if (!line) return reply(res, 400, { error: "bad_request" }, cors);
        console.log(`[feedback] ${JSON.stringify(line)}`);
        reply(res, 200, { ok: true }, cors);
      });
      return;
    }
    return reply(res, 404, { error: "not_found" }, cors);
  });

  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_SAVE_BYTES + 1024,
    // game states are repetitive JSON: compressing them saves most of the traffic
    perMessageDeflate: { threshold: 1024, zlibDeflateOptions: { level: 3 }, serverNoContextTakeover: true, clientNoContextTakeover: true, concurrencyLimit: 8 },
  });
  http.on("upgrade", (req, socket, head) => {
    const path = (req.url ?? "").split("?")[0];
    const m = path.match(/^\/ws\/([^/]+)$/);
    if (!m || !originAllowed(req.headers.origin, cfg.allowedOrigins)) {
      socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws: WebSocket) => {
      const code = normalizeCode(decodeURIComponent(m[1]));
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ws.close(CLOSE.notFound, "not_found");
        return;
      }
      const conn = room.attach(ws);
      let alive = true;
      ws.on("pong", () => (alive = true));
      const beat = setInterval(() => {
        if (!alive) return ws.terminate();
        alive = false;
        ws.ping();
      }, 25_000);
      ws.on("message", (data, isBinary) => {
        if (!isBinary) room.message(conn, data.toString());
      });
      ws.on("close", (code) => {
        clearInterval(beat);
        room.close(conn, code === 1000); // 1000: left on purpose
      });
      ws.on("error", () => ws.terminate());
    });
  });

  http.listen(cfg.port, cfg.host, () => {
    console.log(`Bros Inc. server on http://${cfg.host}:${cfg.port} · smart callers`);
  });

  const stop = () => {
    visits.stop();
    rooms.closeAll();
    wss.close();
    http.close();
  };
  return { http, rooms, stop };
}

// started directly (node dist/main.js / tsx src/main.ts)
const self = process.argv[1] ?? "";
if (/main\.(ts|js|mjs)$/.test(self)) {
  if (process.env.NO_DOTENV !== "1") loadDotEnv();
  const { stop } = startServer();
  for (const sig of ["SIGINT", "SIGTERM"] as const) process.on(sig, () => (stop(), process.exit(0)));
}
