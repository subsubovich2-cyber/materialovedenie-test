const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const questions = JSON.parse(fs.readFileSync(path.join(__dirname, 'questions.json'), 'utf8'));

app.use(express.static(path.join(__dirname, 'public')));

// Счётчик активных пользователей онлайн
let clients = [];
function broadcastOnline() {
    const data = `data: ${clients.length}\n\n`;
    clients.forEach(res => res.write(data));
}

app.get('/api/online', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    clients.push(res);
    broadcastOnline();

    req.on('close', () => {
        clients = clients.filter(c => c !== res);
        broadcastOnline();
    });
});

// Выдача вопросов: либо по диапазону (?start=1&end=10), либо 20 случайных
app.get('/api/quiz', (req, res) => {
    const start = parseInt(req.query.start);
    const end = parseInt(req.query.end);

    if (!isNaN(start) && !isNaN(end)) {
        const range = questions.filter(q => q.id >= start && q.id <= end);
        return res.json(range);
    }

    const pool = [...questions];
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    res.json(pool.slice(0, 20));
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});
