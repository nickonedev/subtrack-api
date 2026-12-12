# Subtrack API

> A tenant-isolated REST API for tracking subscriptions, spending categories and recurring payments.

![NestJS](https://img.shields.io/badge/NestJS_11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_15-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)

## Overview

Recurring expenses (streaming, software, gyms, hosting) are easy to lose track of. Subtrack is the backend for an app that keeps them in one place: users group subscriptions into categories, the API calculates when each one is due next, and every payment is recorded with a full history.

Every category, subscription and payment belongs to the authenticated user. The user ID is taken from the JWT, never from the request body, so one user cannot read or modify another user's financial data.

## Key features

- **JWT authentication**: registration and login with bcrypt-hashed passwords and Passport JWT guards.
- **Per-user data isolation**: categories, subscriptions and payments are always queried by the user ID in the token, and account endpoints only allow access to your own user.
- **Billing-cycle engine**: the next payment date is calculated automatically from the start date and the cycle (weekly, monthly or yearly) using `date-fns`.
- **Auditable payment history**: payments use soft deletes (`@DeleteDateColumn`), so removed records stay in the database for auditing.
- **Custom categories**: names, hex colors and emoji icons for grouping subscriptions.
- **Strict validation**: a global `ValidationPipe` with `whitelist` and `forbidNonWhitelisted` rejects unknown fields.
- **Interactive docs**: Swagger UI with bearer-token support.
- **Containerized**: a multi-stage Alpine `Dockerfile` and a `docker-compose.yml` that starts the API and PostgreSQL together.
- **Tested**: 36 Jest unit tests across the service layer.

## Architecture

```mermaid
flowchart LR
    Client -->|HTTP + JWT| API[NestJS API]
    API --> Auth[Auth module]
    API --> Cat[Categories module]
    API --> Sub[Subscriptions module]
    API --> Pay[Payments module]
    Auth --> DB[(PostgreSQL)]
    Cat --> DB
    Sub --> DB
    Pay --> DB
```

Each domain is its own NestJS module (controller, service, DTOs, TypeORM entity). Data model: a **user** has many **categories**, **subscriptions** and **payments**; a **subscription** optionally belongs to a **category** and has many **payments**.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | NestJS 11 |
| Language | TypeScript |
| Database | PostgreSQL 15 |
| ORM | TypeORM |
| Auth | Passport JWT, bcrypt |
| Validation | class-validator, class-transformer |
| Docs | Swagger (OpenAPI) |
| Testing | Jest |
| Infrastructure | Docker, Docker Compose |

## API endpoints

All endpoints except `/auth/*` require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Get a JWT |
| GET / POST | `/categories` | List or create categories |
| GET / PATCH / DELETE | `/categories/:id` | Read, update or delete a category |
| GET / POST | `/subscriptions` | List or create subscriptions |
| GET / PATCH / DELETE | `/subscriptions/:id` | Read, update or delete a subscription |
| GET / POST | `/payments` | List or record payments |
| GET / PATCH / DELETE | `/payments/:id` | Read, update or soft-delete a payment |
| GET / PATCH / DELETE | `/users/:id` | Read, update or delete your own account (other IDs return `403`) |

Full request and response schemas are available in Swagger at `/api`.

## Getting started

### Prerequisites

- [Docker](https://www.docker.com/) and Docker Compose
- Optional: Node.js 20+ and [pnpm](https://pnpm.io/) to run without Docker

### Environment variables

Create a `.env` file in the project root:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=subtrack
JWT_SECRET=change-me
```

`JWT_SECRET` is required: the API refuses to start without it.

### Run with Docker (recommended)

```bash
git clone https://github.com/nickonedev/subtrack-api.git
cd subtrack-api
docker compose up -d --build
```

The API listens on `http://localhost:3000`.

### Run locally

```bash
docker compose up db -d   # start only PostgreSQL
pnpm install
pnpm run start:dev
```

## API documentation

With the server running, open **http://localhost:3000/api**. Call `POST /auth/login`, then click **Authorize** and paste the token to try the protected endpoints.

## Testing

```bash
pnpm test        # run unit tests
pnpm test:cov    # run with a coverage report
```

## Author

**Nick Sanchez**, Backend Developer
[GitHub](https://github.com/nickonedev) · [LinkedIn](https://www.linkedin.com/in/nick-sanchez-277990314/)
