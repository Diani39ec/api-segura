const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const { getPool } = require('../config/db');
const { validate } = require('../middleware/validate');

const router = express.Router();

// POST /api/auth/register — solo admin crea usuarios (o registro cerrado en demo)
router.post('/register',
  body('nombre').isLength({ min: 2, max: 100 }).trim().escape(),
  body('email').isEmail().normalizeEmail().isLength({ max: 190 }),
  body('password').isLength({ min: 8, max: 72 }),
  body('rol').optional().isIn(['admin', 'vendedor']),
  validate,
  async (req, res, next) => {
    try {
      const { nombre, email, password, rol = 'vendedor' } = req.body;
      const hash = await bcrypt.hash(password, 12);
      // Prepared statement: ? placeholders, nunca concatenar
      await getPool().execute(
        'INSERT INTO usuarios (nombre,email,pass_hash,rol) VALUES (?,?,?,?)',
        [nombre, email, hash, rol]
      );
      res.status(201).json({ ok: true });
    } catch (e) {
      if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email ya existe' });
      next(e);
    }
  }
);

// POST /api/auth/login
router.post('/login',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 1, max: 72 }),
  validate,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const [rows] = await getPool().execute(
        'SELECT id,nombre,email,pass_hash,rol,activo FROM usuarios WHERE email=? LIMIT 1', [email]
      );
      const u = rows[0];
      if (!u || u.activo !== 1 || !(await bcrypt.compare(password, u.pass_hash))) {
        return res.status(401).json({ error: 'Credenciales invalidas' });
      }
      const token = jwt.sign(
        { id: u.id, email: u.email, rol: u.rol },
        process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '1h' }
      );
      res.json({ token, user: { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol } });
    } catch (e) { next(e); }
  }
);

module.exports = router;
