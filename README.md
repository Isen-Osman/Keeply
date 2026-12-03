<div align="center">

# Keeply

**Every warranty, beautifully tracked.**

Keeply is a full-stack web application that keeps your products, receipts, warranty expiry dates and claims in one calm, organized place — so you never miss a deadline again.

[![CI](https://img.shields.io/github/actions/workflow/status/Isen-Osman/Keeply/ci.yml?branch=master&style=for-the-badge&logo=githubactions&logoColor=white&label=CI)](https://github.com/Isen-Osman/Keeply/actions/workflows/ci.yml)
[![.NET](https://img.shields.io/badge/.NET-10-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![Angular](https://img.shields.io/badge/Angular-22-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## Quick Start

Start the **entire application** — PostgreSQL, the ASP.NET Core API and the Angular frontend — with a single command:

```bash
docker compose up --build
```

Then open **http://localhost:4200**.

- Run in the background: `docker compose up --build -d`
- Stop everything: `docker compose down`
- Stop and remove the database volume: `docker compose down -v`

Database migrations are applied automatically when the API starts.

---

## Table of Contents

- [Quick Start](#quick-start)
- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Run with Docker](#run-with-docker-recommended)
  - [Run Locally](#run-locally)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Continuous Integration](#continuous-integration)
- [Password & Token Security](#password--token-security)
- [License](#license)

## Overview

Tracking warranty coverage across dozens of purchases is error-prone — receipts get lost, expiry dates sneak up, and claims are forgotten. **Keeply** solves this with a clean dashboard and a secure, multi-tenant backend that keeps each user's data fully isolated.

The application is built with a **Clean Architecture** backend (ASP.NET Core) and a modern **Angular** single-page frontend, packaged for one-command deployment with Docker Compose.

## Screenshots

<div align="center">
  <img src="docs/screenshots/landing.png" alt="Keeply landing page" width="720" />
  <br />
  <sub><b>Landing page</b> — a calm, modern first impression</sub>
</div>

<br />

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/dashboard.png" alt="Keeply dashboard" width="100%" />
      <sub><b>Dashboard</b> — warranty health, scores and expiring items</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/products.png" alt="Keeply products page" width="100%" />
      <sub><b>Products</b> — inventory with photos, documents and claims</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/warranties.png" alt="Keeply warranties page" width="100%" />
      <sub><b>Warranties</b> — filter active, expiring and expired coverage</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/dashboard-dark.png" alt="Keeply dark mode dashboard" width="100%" />
      <sub><b>Dark mode</b> — the same polish, day or night</sub>
    </td>
  </tr>
</table>

<br />

<table>
  <tr>
    <td width="33%" align="center" valign="top">
      <img src="docs/screenshots/settings.png" alt="Keeply settings page" width="100%" />
      <sub><b>Settings</b> — profile and password</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="docs/screenshots/login.png" alt="Keeply login page" width="100%" />
      <sub><b>Sign in</b></sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="docs/screenshots/register.png" alt="Keeply registration page" width="100%" />
      <sub><b>Create an account</b></sub>
    </td>
  </tr>
</table>

## Features

- **Authentication & authorization** — JWT access tokens with rotating refresh tokens, protected routes and route guards.
- **Product management** — create, edit, delete and browse purchased products with store, price, purchase date and warranty length.
- **Warranty tracking** — automatic expiry calculation, plus active, expiring-soon and expired views.
- **Warranty claims** — file claims against products and track their status (`Open`, `InProgress`, `Resolved`, `Rejected`).
- **Document uploads** — attach receipts, invoices and photos (PDF, JPG, PNG, TXT, up to 5 MB) to any product, with thumbnails.
- **Dashboard** — at-a-glance summary of products, active/expiring/expired warranties, open claims and stored documents, including a warranty-health chart.
- **Search, sorting & pagination** — find products and documents quickly.
- **User settings** — update profile and change password.
- **Polished UX** — responsive design, dark mode, toast notifications and confirm dialogs.

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Backend** | ASP.NET Core 10, C#, Entity Framework Core 10, Npgsql |
| **Frontend** | Angular 22 (standalone components), TypeScript, Tailwind CSS + daisyUI |
| **Database** | PostgreSQL 17 |
| **Auth** | JWT Bearer, BCrypt password hashing, refresh tokens |
| **Testing** | xUnit, EF Core InMemory, Playwright (E2E), Vitest |
| **Tooling** | Docker, Docker Compose, GitHub Actions |

## Architecture

The backend follows **Clean Architecture** with clear dependency boundaries:

```
Keeply.API            → HTTP layer: controllers, middleware, DI, OpenAPI
Keeply.Application    → Use cases: services, DTOs, repository interfaces
Keeply.Domain         → Entities and core business rules (no dependencies)
Keeply.Infrastructure → EF Core, repositories, JWT, password hashing, migrations
Keeply.UnitTests      → Fast unit tests with in-memory fakes
Keeply.IntegrationTests → API tests against an in-memory database
```

Dependencies point **inward**: the Domain knows nothing about the database or the web, and the Application layer depends only on abstractions.

## Project Structure

```
Keeply/
├── backend/
│   ├── Keeply.API/            # ASP.NET Core Web API
│   ├── Keeply.Application/    # Services, DTOs, interfaces
│   ├── Keeply.Domain/         # Entities
│   ├── Keeply.Infrastructure/ # EF Core, repositories, auth, migrations
│   ├── Keeply.UnitTests/
│   ├── Keeply.IntegrationTests/
│   └── Keeply.slnx
├── frontend/
│   ├── src/app/
│   │   ├── core/              # Auth, API, guards, interceptor, services
│   │   ├── pages/             # landing, login, register, dashboard, products, warranties, settings
│   │   └── ui/                # Shared UI helpers
│   ├── e2e/                   # Playwright smoke tests
│   └── Dockerfile
├── docs/screenshots/          # README screenshots
├── .github/workflows/ci.yml   # CI pipeline
└── docker-compose.yaml
```

## Getting Started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js 22+](https://nodejs.org/) and npm
- [PostgreSQL 17](https://www.postgresql.org/download/) (or Docker)
- [Docker](https://www.docker.com/) (optional, for containerized setup)

### Run with Docker (recommended)

The entire stack — database, API and frontend — starts with a single command:

```bash
docker compose up --build
```

| Service | URL |
| --- | --- |
| Frontend | http://localhost:4200 |
| API | http://localhost:5145 |
| Swagger UI | http://localhost:5145/swagger |

Database migrations are applied automatically on API startup.

### Run Locally

**1. Start PostgreSQL** (or use the Docker database only):

```bash
docker compose up -d postgres
```

**2. Run the backend:**

```bash
cd backend
dotnet restore Keeply.slnx
dotnet run --project Keeply.API
```

Set the connection string and JWT key via user secrets (see [Configuration](#configuration)). The API listens on `http://localhost:5145` and exposes Swagger in development.

**3. Run the frontend:**

```bash
cd frontend
npm install
npm start
```

Open http://localhost:4200.

## Configuration

The backend is configured through standard ASP.NET Core configuration sources (environment variables, user secrets, `appsettings.*.json`).

| Key | Description | Example |
| --- | --- | --- |
| `ConnectionStrings__DefaultConnection` | PostgreSQL connection string | `Host=localhost;Port=5432;Database=keeply;Username=keeply;Password=keeply` |
| `Jwt__Key` | Symmetric signing key (min. 32 chars) | `local-dev-secret-change-me-keeply-1234567890` |
| `Jwt__Issuer` | JWT issuer | `Keeply` |
| `Jwt__Audience` | JWT audience | `Keeply` |

For local development, store secrets safely:

```bash
cd backend/Keeply.API
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=keeply;Username=keeply;Password=keeply"
dotnet user-secrets set "Jwt:Key" "your-long-random-development-key"
```

For Docker Compose, override the defaults in a `.env` file:

```env
POSTGRES_DB=keeply
POSTGRES_USER=keeply
POSTGRES_PASSWORD=keeply
JWT_KEY=change-me-in-production
```

The frontend API base URL lives in `frontend/src/environments/environment.ts`.

## API Reference

All endpoints are prefixed with `/api`. Except for authentication endpoints, requests require a `Bearer` JWT in the `Authorization` header.

### Authentication — `/api/auth`

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| `POST` | `/register` | Register a new user | — |
| `POST` | `/login` | Authenticate and receive tokens | — |
| `POST` | `/refresh` | Exchange a refresh token for new tokens | — |
| `POST` | `/logout` | Revoke the refresh token | — |
| `GET` | `/me` | Get the current user's profile | ✔ |
| `POST` | `/change-password` | Change the current user's password | ✔ |

### Products — `/api/products`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | List the user's products |
| `GET` | `/{id}` | Get a product by id |
| `POST` | `/` | Create a product |
| `PUT` | `/{id}` | Update a product |
| `DELETE` | `/{id}` | Delete a product |

### Warranties — `/api/warranties`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | List all warranties |
| `GET` | `/expiring?days=30` | Warranties expiring within N days |
| `GET` | `/expired` | Expired warranties |
| `GET` | `/{id}` | Get a warranty by product id |

### Claims — `/api/claims`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | List the user's claims |
| `GET` | `/{id}` | Get a claim by id |
| `POST` | `/` | Create a claim |
| `PATCH` | `/{id}/status` | Update a claim's status |

### Documents — `/api/documents`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/upload` | Upload a document for a product (multipart) |
| `GET` | `/` | List the user's documents |
| `GET` | `/product/{productId}` | List documents for a product |
| `GET` | `/{id}` | Download a document |
| `DELETE` | `/{id}` | Delete a document |

### Dashboard — `/api/dashboard`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/summary` | Aggregated counts for the dashboard |

## Testing

**Backend** — unit and integration tests with xUnit:

```bash
dotnet test backend/Keeply.slnx
```

**Frontend** — unit tests with Vitest and end-to-end smoke tests with Playwright:

```bash
cd frontend
npm test           # unit tests
npm run e2e        # Playwright end-to-end tests
```

## Continuous Integration

The GitHub Actions pipeline (`.github/workflows/ci.yml`) runs on every push and pull request to `dev` and `master`:

- **backend** — restore, build and test the .NET solution
- **frontend** — install, run unit tests and build the Angular app
- **e2e** — run Playwright smoke tests against the built app

## Password & Token Security

- Passwords are hashed with **BCrypt** — never stored in plain text.
- Access tokens are signed **JWTs**; refresh tokens are 64-byte cryptographically random values with a 7-day expiry and are rotated on every refresh.
- Authorization is enforced at the API level, and every query is scoped to the authenticated user id to guarantee data isolation.
- Uploaded files are validated by extension and size (max 5 MB) and stored with randomized names.

## License

This project is provided for educational and portfolio purposes. Add a `LICENSE` file if you intend to distribute it under a specific license.

---

<div align="center">

Built with care using **ASP.NET Core** and **Angular**.

</div>
