const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const questions = JSON.parse(fs.readFileSync(path.join(__dirname, 'questions.json'), 'utf8'));

app.use(express.static(path.join(__dirname, 'public')));

// Выдаем 20 случайных вопросов вразнобой (алгоритм Фишера-Йейтса)
app.get('/api/quiz', (req, res) => {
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
