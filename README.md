# API Segura — Node + Express + MySQL + JWT

API REST con seguridad lista para GitHub/portafolio.

## Seguridad
- `helmet`, CORS restringido, `x-powered-by` off, JSON limit 50kb
- `rate-limit`: login 20/15min, API 100/min
- `bcryptjs` cost 12, JWT expira `1h`, secreto 32+ chars exigido
- Validación `express-validator` + escape, prepared statements `?` (mysql2)
- Errores genéricos al cliente, detalle solo a consola
- Roles: `admin` / `vendedor` (`requireRole`)

## Uso
```bash
cp .env.example .env   # edita DB_PASS y JWT_SECRET
npm install
# importa database/schema.sql en HeidiSQL
npm run dev            # http://localhost:3001/health
```

## Endpoints
- `GET /health`
- `POST /api/auth/register` `{nombre,email,password,rol}`
- `POST /api/auth/login` → `{token}`
- `GET /api/productos` (header `Authorization: Bearer <token>`)
- `POST /api/productos` (admin) `{sku,nombre,precio,stock}`
- `DELETE /api/productos/:id` (admin)

## Subir a GitHub
```bash
git init -b main; git add .; git commit -m "API REST segura"
gh repo create api-segura --public --source=. --push
```
No subir `.env` ni `node_modules/` (ya ignorados).
