// Бэкенд: встроенные модули Node.js, база данных — SQLite (node:sqlite)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(path.join(__dirname, 'notes.db'));
db.exec(`CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now', 'localtime'))
)`);

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); } catch (e) { reject(e); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return fs.createReadStream(path.join(__dirname, 'index.html')).pipe(res);
  }

  if (req.method === 'GET' && pathname === '/api/notes') {
    return sendJson(res, 200, db.prepare('SELECT * FROM notes ORDER BY id DESC').all());
  }

  if (req.method === 'POST' && pathname === '/api/notes') {
    try {
      const { text } = await readBody(req);
      if (!text || !text.trim()) return sendJson(res, 400, { error: 'Текст заметки пустой' });
      const result = db.prepare('INSERT INTO notes (text) VALUES (?)').run(text.trim());
      return sendJson(res, 201, db.prepare('SELECT * FROM notes WHERE id = ?').get(result.lastInsertRowid));
    } catch {
      return sendJson(res, 400, { error: 'Неверный JSON' });
    }
  }

  const match = pathname.match(/^\/api\/notes\/(\d+)$/);
  if (req.method === 'DELETE' && match) {
    const result = db.prepare('DELETE FROM notes WHERE id = ?').run(Number(match[1]));
    return result.changes ? sendJson(res, 200, { ok: true }) : sendJson(res, 404, { error: 'Не найдено' });
  }

  sendJson(res, 404, { error: 'Не найдено' });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));
