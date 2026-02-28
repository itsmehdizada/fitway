/**
 * FITWAY — server.js
 * Simple Node.js HTTP server (zero npm dependencies)
 *
 * Form submissions are saved to:
 *   ./data/submissions.json   — machine-readable JSON array
 *   ./data/submissions.csv    — spreadsheet-friendly CSV
 *   ./data/submissions.log    — human-readable log
 *
 * Run:  node server.js
 * Port: 3000  (override with PORT env var)
 */

'use strict';

const http = require('http');
const fs   = require('fs');
const path = require('path');

/* ─── CONFIG ─── */
const PORT      = process.env.PORT || 3000;
const DATA_DIR  = path.join(__dirname, 'data');
const JSON_FILE = path.join(DATA_DIR, 'submissions.json');
const CSV_FILE  = path.join(DATA_DIR, 'submissions.csv');
const LOG_FILE  = path.join(DATA_DIR, 'submissions.log');

/* ─── MIME TYPES ─── */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.woff2':'font/woff2',
};

/* ─── ENSURE DATA DIRECTORY ─── */
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    console.log(`📁 Created data directory: ${DATA_DIR}`);
  }

  // Seed empty JSON array if file doesn't exist
  if (!fs.existsSync(JSON_FILE)) {
    fs.writeFileSync(JSON_FILE, '[]', 'utf8');
  }

  // Write CSV header if file doesn't exist
  if (!fs.existsSync(CSV_FILE)) {
    const header = 'ID,Tarix,Ad Soyad,Telefon,Hədəf,Plan,Qeyd\n';
    fs.writeFileSync(CSV_FILE, '\ufeff' + header, 'utf8'); // BOM for Excel
  }
}

/* ─── SAVE SUBMISSION ─── */
function saveSubmission(data) {
  const record = {
    id:        Date.now(),
    createdAt: new Date().toISOString(),
    fullname:  sanitize(data.fullname),
    phone:     sanitize(data.phone),
    goal:      sanitize(data.goal),
    plan:      sanitize(data.plan  || 'Seçilməyib'),
    message:   sanitize(data.message || ''),
  };

  /* 1. JSON array */
  let all = [];
  try {
    all = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
  } catch (_) { /* corrupt file → start fresh */ }
  all.push(record);
  fs.writeFileSync(JSON_FILE, JSON.stringify(all, null, 2), 'utf8');

  /* 2. CSV row */
  const csvRow = [
    record.id,
    record.createdAt,
    `"${record.fullname.replace(/"/g, '""')}"`,
    `"${record.phone.replace(/"/g, '""')}"`,
    `"${record.goal.replace(/"/g, '""')}"`,
    `"${record.plan.replace(/"/g, '""')}"`,
    `"${record.message.replace(/"/g, '""')}"`,
  ].join(',') + '\n';
  fs.appendFileSync(CSV_FILE, csvRow, 'utf8');

  /* 3. Human-readable log */
  const logEntry = [
    '─'.repeat(60),
    `📩 Yeni Sorğu  — ${record.createdAt}`,
    `   Ad Soyad  : ${record.fullname}`,
    `   Telefon   : ${record.phone}`,
    `   Hədəf     : ${record.goal}`,
    `   Plan      : ${record.plan}`,
    record.message ? `   Qeyd      : ${record.message}` : null,
    '',
  ].filter(Boolean).join('\n') + '\n';
  fs.appendFileSync(LOG_FILE, logEntry, 'utf8');

  /* 4. Console */
  console.log(`\n📩 Yeni Sorğu [${record.id}]`);
  console.log(`   Ad     : ${record.fullname}`);
  console.log(`   Tel    : ${record.phone}`);
  console.log(`   Hədəf  : ${record.goal}`);
  console.log(`   Plan   : ${record.plan}`);
  if (record.message) console.log(`   Qeyd   : ${record.message}`);
  console.log(`   Fayl   : ${JSON_FILE}\n`);

  return record;
}

/* ─── SANITIZE ─── */
function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, 1000);
}

/* ─── PARSE BODY ─── */
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 50_000) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end',   () => resolve(body));
    req.on('error', reject);
  });
}

/* ─── SEND JSON ─── */
function sendJSON(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type':   'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

/* ─── HTTP SERVER ─── */
const server = http.createServer(async (req, res) => {
  /* CORS */
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const url = req.url.split('?')[0]; // strip query string

  /* ── POST /api/consultation ── */
  if (req.method === 'POST' && url === '/api/consultation') {
    try {
      const raw  = await readBody(req);
      const data = JSON.parse(raw);

      if (!data.fullname || !data.phone || !data.goal) {
        return sendJSON(res, 400, { error: 'Ad, telefon və hədəf mütləqdir.' });
      }

      const record = saveSubmission(data);
      return sendJSON(res, 200, {
        success: true,
        id:      record.id,
        message: 'Sorğunuz qeydə alındı! 24 saat ərzində sizinlə əlaqə saxlanılacaq.',
      });

    } catch (err) {
      console.error('API xətası:', err.message);
      return sendJSON(res, 500, { error: 'Server xətası. Zəhmət olmasa bir az sonra yenidən cəhd edin.' });
    }
  }

  /* ── GET /api/submissions  (admin) ── */
  if (req.method === 'GET' && url === '/api/submissions') {
    try {
      const all = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
      return sendJSON(res, 200, { count: all.length, submissions: all });
    } catch (_) {
      return sendJSON(res, 200, { count: 0, submissions: [] });
    }
  }

  /* ── GET /api/export  — returns CSV ── */
  if (req.method === 'GET' && url === '/api/export') {
    try {
      const csv = fs.readFileSync(CSV_FILE, 'utf8');
      const filename = `fitway-submissions-${Date.now()}.csv`;
      res.writeHead(200, {
        'Content-Type':        'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      });
      return res.end(csv);
    } catch (_) {
      return sendJSON(res, 404, { error: 'No data yet.' });
    }
  }

  /* ── Static files ── */
  let filePath = url === '/' ? '/index.html' : url;
  filePath = path.join(__dirname, filePath);

  // Security: prevent directory traversal
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  const ext         = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<h1 style="font-family:sans-serif;padding:40px;color:#333">404 — Səhifə tapılmadı</h1>');
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

/* ─── STARTUP ─── */
ensureDataDir();

server.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════════╗');
  console.log(`║  🏋️  FITWAY Server işə düşdü                 ║`);
  console.log('╠══════════════════════════════════════════════╣');
  console.log(`║  🌐  http://localhost:${PORT}                    ║`);
  console.log(`║  📊  Admin: http://localhost:${PORT}/api/submissions ║`);
  console.log(`║  📥  Export: http://localhost:${PORT}/api/export     ║`);
  console.log('╠══════════════════════════════════════════════╣');
  console.log(`║  💾  Məlumatlar: ./data/                     ║`);
  console.log(`║      submissions.json  — JSON array          ║`);
  console.log(`║      submissions.csv   — Excel-ready CSV     ║`);
  console.log(`║      submissions.log   — Human log           ║`);
  console.log('╚══════════════════════════════════════════════╝\n');
});
