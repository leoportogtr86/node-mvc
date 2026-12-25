const express = require('express');
const router = require('./routes/routes');
const app = express();

app.use(express.urlencoded({ extended: false, limit: '64kb' }));
app.use(express.json({ limit: '64kb' }));
app.use('/', router);
app.use((err, req, res, next) => {
    if (err.status === 413) return res.status(413).json({ error: 'Corpo muito grande' });
    if (err.status === 400) return res.status(400).json({ error: 'Corpo inválido' });
    return res.status(500).json({ error: 'Falha interna' });
});

if (require.main === module) {
    app.listen(Number(process.env.PORT || 8686), process.env.HOST || '127.0.0.1', () => {
        console.log('Servidor rodando');
    });
}

module.exports = app;
