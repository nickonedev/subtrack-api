# 🚀 Subtrack API

> A robust, robust, tenant-isolated RESTful API for tracking subscriptions, financial categories, and recurring payments.

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)

## 📖 Overview

Subtrack API is designed to solve the problem of fragmented recurring expenses. It provides a solid backend foundation to manage users, group expenses into customizable categories, calculate billing cycles (weekly, monthly, yearly), and track individual payments with complete historical integrity via soft-deletes.

All data is strictly **tenant-isolated**, ensuring that users only have access to their respective resources through secure JWT validation.

## ✨ Key Features

- **🔒 Secure Authentication:** JWT-based user registration and login flows.
- **🏢 Tenant Isolation:** Strict internal checks ensure users can only read, update, or delete their own data.
- **💳 Subscription Engine:** Automatic calculation of next payment dates based on customizable billing cycles.
- **📊 Payment History (Soft-Delete):** Track every payment safely. Instead of hard-deleting records, the system uses logical soft-deletes to maintain financial audit trails.
- **🎨 Custom Categories:** Group subscriptions visually with custom names, hex colors, and emojis.
- **🐳 Dockerized Infrastructure:** Fully optimized multi-stage `Dockerfile` and `docker-compose.yml` for zero-friction local development.
- **🛡️ Type Safety & Validation:** End-to-end data validation using `class-validator` and DTOs.
- **🧪 100% Test Coverage Strategy:** Comprehensive Jest unit tests with isolated service dependencies.

---

## 🛠️ Tech Stack

- **Framework:** [NestJS](https://nestjs.com/)
- **Language:** TypeScript
- **Database:** PostgreSQL 15
- **ORM:** TypeORM
- **Containerization:** Docker & Docker Compose
- **API Documentation:** Swagger (OpenAPI)

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your local machine:

- [Docker](https://www.docker.com/) & Docker Compose
- _Optional:_ [pnpm](https://pnpm.io/) (if running without Docker)

### 1. Running with Docker (Recommended)

The easiest way to get the project up and running is through Docker. This will spin up both the NestJS API and the isolated PostgreSQL database.

```bash
# Clone the repository
git clone https://github.com/nick-0037/subtrack-api.git
cd subtrack-api

# Start the application and database in the background
docker compose up -d --build
```

The API will now be listening on `http://localhost:3000`.

### 2. Running Locally (Development Mode)

If you prefer to run the Node.js process on your host machine while only keeping the Database in Docker:

```bash
# Start only the PostgreSQL database container
docker compose up db -d

# Install dependencies using pnpm
pnpm install

# Start the application in watch mode
pnpm run start:dev
```

---

## 📚 API Documentation (Swagger)

This project features self-updating Swagger documentation. Once the server is running, navigate to the following URL to explore the endpoints, view DTO requirements, and interact with the API directly:

👉 **[http://localhost:3000/api](http://localhost:3000/api)**

_Note: Use the "Authorize" button at the top right of the Swagger UI to inject your JWT token after hitting the `/auth/login` endpoint._

---

## 🧪 Testing

The project has a robust suite of unit tests ensuring the reliability of core domain logic (Services).

```bash
# Run all unit tests
pnpm test

# Run tests with coverage report
pnpm test:cov
```

---

## 👨‍💻 Architecture Highlights

- **DTO Cleansing:** Request bodies are decoupled from internal user IDs to prevent privilege escalation.
- **Dependency Injection:** Strict decoupling of modules (e.g., Subscriptions verifying against Categories) ensuring database integrity before saves.
- **Multi-stage Builds:** The Dockerfile uses lightweight Alpine images and layer caching to reduce production image size significantly.

---

_Built with ❤️ for modern backend standards._
