require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const { errorHandler } = require('./middleware/validate');
const authRoutes = require('./routes/auth');
const prodRoutes = require('./routes/productos');

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '50kb' })); // anti payload gigante
app.use(cors({ origin: (process.env.CORS_ORIGIN || '').split(',').filter(Boolean) || false }));

// Rate limit: login estricto, api general
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false });
const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false });

app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', loginLimiter, authRoutes);
app.use('/api/productos', apiLimiter, prodRoutes);
app.use(errorHandler);

const port = Number(process.env.PORT || 3001);
if (require.main === module) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('Falta JWT_SECRET de 32+ caracteres en .env');
    process.exit(1);
  }
  app.listen(port, () => console.log(`API segura en http://localhost:${port}`));
}
module.exports = app;
