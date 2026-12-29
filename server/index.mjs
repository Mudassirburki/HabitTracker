import http from 'node:http';

import { createPushService, redactToken } from './push-service.mjs';

const PORT = Number(process.env.PORT ?? 4000);
const pushService = createPushService();

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) {
        reject(new Error('Request body too large.'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  if (req.method === 'GET' && req.url === '/health') {
    sendJson(res, 200, { ok: true, service: 'habittracker-push-server' });
    return;
  }

  if (req.method === 'POST' && req.url === '/api/push/send') {
    try {
      const body = await readJsonBody(req);
      const result = await pushService.sendPushNotification(body);
      console.info(`[push/send] token=${redactToken(body?.to)} ok=${result.ok}`);
      sendJson(res, result.statusCode, result);
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad request' });
    }
    return;
  }

  if (req.method === 'POST' && req.url === '/api/push/receipts') {
    try {
      const body = await readJsonBody(req);
      const result = await pushService.checkPushReceipts(body?.ticketIds);
      console.info(`[push/receipts] count=${body?.ticketIds?.length ?? 0} ok=${result.ok}`);
      sendJson(res, result.statusCode, result);
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad request' });
    }
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Not found' });
});

server.listen(PORT, () => {
  console.info(`HabitTracker push server listening on http://localhost:${PORT}`);
});
