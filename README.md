# ShortURL API — NestJS + TypeORM + PostgreSQL

API REST para acortamiento de URLs con suscripciones y pagos.

## Stack
- **NestJS** + **TypeORM** + **PostgreSQL**
- **bcrypt** para contraseñas · **nanoid** para códigos únicos
- **class-validator** para validaciones

---

## Setup rápido

```bash
cp .env.example .env        # ajustar variables si es necesario
docker compose up -d        # levantar PostgreSQL
npm install
npm run start:dev
```

---

## Endpoints

### Auth → `/api/auth`
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/register` | Registrar usuario |
| POST | `/api/auth/verify` | Verificar cuenta (email + código) |
| POST | `/api/auth/login` | Iniciar sesión |

### URLs → `/api/urls`
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/urls?email=:email` | Listar URLs del usuario |
| POST | `/api/urls` | Crear URL corta |
| GET | `/api/urls/:id` | Obtener URL por ID |
| PATCH | `/api/urls/:id/deactivate` | Desactivar URL |
| PATCH | `/api/urls/:id/activate` | Activar URL |
| GET | `/url/:shortCode` | Redirigir (público) |

### Suscripciones → `/api/subscriptions`
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/subscriptions?email=:email` | Listar suscripciones |
| POST | `/api/subscriptions` | Crear suscripción |
| GET | `/api/subscriptions/:id` | Obtener por ID |
| PATCH | `/api/subscriptions/:id` | Actualizar suscripción |
| PATCH | `/api/subscriptions/:id/cancel` | Cancelar suscripción |

Planes disponibles: `free`, `basic`, `pro`
Estados: `active`, `inactive`, `past_due`, `canceled`

### Pagos → `/api/payments`
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/payments?email=:email` | Historial de pagos |
| POST | `/api/payments` | Registrar pago |
| GET | `/api/payments/:id` | Obtener por ID |
| PATCH | `/api/payments/:id/status` | Actualizar estado |

Estados: `pending`, `paid`, `failed`, `refunded`

---

## Ejemplos Thunder Client

```json
// POST /api/auth/register
{ "email": "test@test.com", "password": "123456" }

// POST /api/auth/verify
{ "email": "test@test.com", "code": "482910" }

// POST /api/auth/login
{ "email": "test@test.com", "password": "123456" }

// POST /api/urls
{ "email": "test@test.com", "originalUrl": "https://google.com" }

// POST /api/subscriptions
{ "email": "test@test.com", "plan": "pro", "status": "active" }

// POST /api/payments
{ "email": "test@test.com", "amount": 199.00, "currency": "MXN", "subscriptionId": "<uuid>" }
```
