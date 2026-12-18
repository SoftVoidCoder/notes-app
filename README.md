# Заметки — фронтенд + бэкенд + база данных

Простейшее приложение без вложенных папок.

- `index.html` — фронтенд (HTML + JS, fetch к API)
- `server.js` — бэкенд на Node.js (модуль `http`), REST API
- `notes.db` — база данных SQLite (создаётся при первом запуске, модуль `node:sqlite`)

## API
- `GET /api/notes` — список заметок
- `POST /api/notes` — добавить заметку `{ "text": "..." }`
- `DELETE /api/notes/:id` — удалить заметку

## Запуск
```
npm start
```
Открыть http://localhost:3000. Зависимостей нет, нужен Node.js 22.5+.
