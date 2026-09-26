const { validationResult } = require('express-validator');
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Datos invalidos', details: errors.array() });
  next();
}
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err); // solo servidor
  res.status(500).json({ error: 'Error interno' }); // nunca filtrar SQL/stack
}
module.exports = { validate, errorHandler };
