const express = require('express');
const { body, param } = require('express-validator');
const { getPool } = require('../config/db');
const { auth, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();
router.use(auth); // todo /productos exige JWT

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await getPool().execute(
      'SELECT id,sku,nombre,precio,stock FROM productos ORDER BY id DESC LIMIT 100'
    );
    res.json({ data: rows });
  } catch (e) { next(e); }
});

router.post('/',
  requireRole('admin'),
  body('sku').isLength({ min: 3, max: 50 }).trim(),
  body('nombre').isLength({ min: 2, max: 150 }).trim().escape(),
  body('precio').isDecimal({ decimal_digits: '0,2' }),
  body('stock').isInt({ min: 0, max: 1000000 }),
  validate,
  async (req, res, next) => {
    try {
      const { sku, nombre, precio, stock } = req.body;
      await getPool().execute(
        'INSERT INTO productos (sku,nombre,precio,stock,creado_por) VALUES (?,?,?,?,?)',
        [sku, nombre, precio, stock, req.user.id]
      );
      res.status(201).json({ ok: true });
    } catch (e) {
      if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'SKU duplicado' });
      next(e);
    }
  }
);

router.delete('/:id', requireRole('admin'), param('id').isInt({ min: 1 }), validate,
  async (req, res, next) => {
    try {
      await getPool().execute('DELETE FROM productos WHERE id=?', [req.params.id]);
      res.json({ ok: true });
    } catch (e) { next(e); }
  }
);

module.exports = router;
