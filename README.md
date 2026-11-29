# 🛒 Mini Marketplace — Backend

API REST del **Mini Marketplace** desarrollada con **Node.js, Express, Sequelize y MySQL (Railway)**, con autenticación JWT, roles y categorías.

> Laboratorio GLAB-S15 — Desarrollo de Aplicaciones Web Avanzado (Tecsup)

## 🚀 Tecnologías

- Node.js + Express 5
- Sequelize (ORM) + MySQL 8 en Railway
- JSON Web Tokens (jsonwebtoken) + bcryptjs
- CORS, dotenv y nodemon
- Despliegue en Render

## 📁 Estructura

```
src/
├── config/        # Conexión a la base de datos (Sequelize)
├── controllers/   # Lógica de productos, categorías y autenticación
├── middlewares/   # verifyToken y requireRole
├── models/        # Product, Category, User, Role
├── routes/        # Rutas de la API
├── seed.js        # Datos iniciales (roles, usuarios, categorías)
├── app.js         # Configuración de Express y CORS
└── server.js      # Arranque del servidor
```

## ⚙️ Instalación

```bash
git clone https://github.com/saraisoto-crypto/backend-marketplace.git
cd backend-marketplace
npm install
```

Crea un archivo `.env` en la raíz:

```env
DB_HOST=tu-host.proxy.rlwy.net
DB_PORT=12345
DB_NAME=railway
DB_USER=root
DB_PASSWORD=tu_password
PORT=3001
JWT_SECRET=una_clave_secreta
FRONTEND_URL=http://localhost:3000
```

Ejecuta:

```bash
npm run dev     # desarrollo
npm start       # producción
```

Al iniciar, Sequelize sincroniza las tablas y el seed crea los roles, los usuarios de prueba y las categorías.

## 🔐 Roles

| Rol      | Permisos                                               |
|----------|--------------------------------------------------------|
| CUSTOMER | Ver productos y categorías                             |
| ADMIN    | Ver, crear, editar y eliminar productos y categorías   |

**Usuarios de prueba**

| Rol      | Email                    | Contraseña  |
|----------|--------------------------|-------------|
| ADMIN    | admin@marketplace.com    | Admin123!   |
| CUSTOMER | cliente@marketplace.com  | Cliente123! |

## 📡 Endpoints

### Autenticación
| Método | Ruta                 | Descripción                 |
|--------|----------------------|-----------------------------|
| POST   | /api/auth/register   | Registro (rol CUSTOMER)     |
| POST   | /api/auth/login      | Inicio de sesión (JWT)      |
| GET    | /api/auth/me         | Usuario autenticado         |

### Productos
| Método | Ruta                               | Acceso  |
|--------|------------------------------------|---------|
| GET    | /api/products                      | Público |
| GET    | /api/products?categoryId=1         | Público |
| GET    | /api/products/:id                  | Público |
| POST   | /api/products                      | ADMIN   |
| PUT    | /api/products/:id                  | ADMIN   |
| DELETE | /api/products/:id                  | ADMIN   |

### Categorías
| Método | Ruta                  | Acceso  |
|--------|-----------------------|---------|
| GET    | /api/categories       | Público |
| POST   | /api/categories       | ADMIN   |
| PUT    | /api/categories/:id   | ADMIN   |
| DELETE | /api/categories/:id   | ADMIN   |

Las rutas protegidas requieren el header:
```
Authorization: Bearer <token>
```

## 🌐 Despliegue

- **Backend:** Render
- **Base de datos:** Railway (MySQL)
- **Frontend:** [frontend-marketplace](https://github.com/saraisoto-crypto/frontend-marketplace) en Vercel

El dominio de Vercel se agrega en la variable `FRONTEND_URL` para habilitar CORS.

## 👩‍💻 Autora

**Sarai Soto López** — Tecsup, Diseño y Desarrollo de Software
