<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Arranque local de Peluchín

Desde la raíz del proyecto, inicia PostgreSQL con Docker Compose:

```powershell
docker compose up -d postgres
```

La primera vez, copia `backend/.env.example` a `backend/.env` y revisa sus
variables. Luego, desde `backend/`, prepara la base y arranca la API:

```powershell
npm run prisma:generate
npx prisma migrate deploy
npm run build
npm run db:seed
npm run start:dev
```

El seed crea datos demostrativos locales; no lo ejecutes contra una base de
producción. En otra terminal, inicia el frontend desde `frontend/` con
`npm run dev`. La documentación Swagger queda en
`http://localhost:3000/api/docs`. En desarrollo, CORS permite el origen
configurado y los puertos locales de Vite.

## Aplicación completa con Docker Compose

Configura `backend/.env` y `frontend/.env` a partir de sus archivos de ejemplo.
El archivo del backend se usa para los secretos; no se copia dentro de la imagen.
El frontend necesita su clave pública de reCAPTCHA al compilarse.

Desde la raíz del proyecto:

```powershell
docker compose config --quiet
docker compose up --build -d
docker compose ps
```

Compose espera a PostgreSQL, aplica las migraciones y después inicia la API y la
web en modo local de desarrollo (sin requerir SMTP). Abre
`http://localhost:8081`; Swagger está en
`http://localhost:3001/api/docs`. PostgreSQL también queda disponible desde el
equipo en el puerto `5433`. La URL pública de la API se configura al compilar
con `VITE_API_URL` (por defecto `http://localhost:3001/api`).

Los datos de PostgreSQL se conservan en el volumen `peluchin_pgdata`. Para
detener los servicios sin borrar los datos usa `docker compose down`; no añadas
`-v` salvo que quieras eliminar la base persistida.

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Observability

In production applications, observability is essential for understanding how your system behaves, detecting issues early, and maintaining reliable performance.

[NestJS Observe](https://observe.nestjs.com) automatically instruments your NestJS application, giving you deep visibility into your system with minimal setup:

- **Distributed tracing:** Follow requests across services and understand how they flow through your system.
- **Waterfall analysis:** Visualize request execution and identify slow operations, bottlenecks, and unexpected delays.
- **Performance analysis:** Analyze application performance in real time and quickly pinpoint areas that need optimization.
- **Metrics:** Track key application and infrastructure metrics to understand system health and performance trends.
- **Logging:** Centralize and correlate logs with traces and other telemetry to make debugging easier.
- **Error tracking:** Detect errors quickly and investigate their root causes with the surrounding context.
- **SLA monitoring:** Track service-level objectives and identify when your application is approaching or exceeding defined thresholds.
- **Alarms and alerts:** Set up alerts for critical errors, performance degradation, SLA violations, and other anomalies so your team can react quickly.

To add it to this project:

```bash
$ npm install @nestjs/observe
```

Then follow the [setup guide](https://docs.nestjs.com/observability/overview) - it takes a single import and an app key.

The free plan needs no payment details and covers 300,000 events a month. You can also browse the [live demo](https://www.observe-demo.nestjs.com/dashboard) first - the whole dashboard over a busy service's data, with nothing to install.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Auto-instrument your application with [NestJS Observe](https://observe.nestjs.com). Distributed tracing, metrics, and logging made easy. Error tracking and performance monitoring for your NestJS applications.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).

## Peluchín API

The API uses NestJS, Prisma, and PostgreSQL. From the repository root, start the
local database with `docker compose up -d postgres`. In `backend/`, configure
`.env` using `.env.example`, apply migrations with `npm exec prisma migrate dev`,
and start the server with `npm run start:dev`.

Swagger is available at `http://localhost:3000/api/docs`.

### Authentication

- `POST /api/auth/register` creates a regular user account and verifies
  `recaptchaToken`.
- `POST /api/auth/login` accepts `identifier` (email or username), `password`,
  and `recaptchaToken`; a successful response includes `accessToken` and `user`.
- `GET /api/auth/me` returns the profile for the bearer token.
- `POST /api/auth/password/forgot` requests a reset link with `email` and
  `recaptchaToken`; in development without an email provider configured, the link
  is printed in the backend console.
- `POST /api/auth/password/reset` accepts the one-time `token` and a new
  `password`.
- `POST /api/auth/logout` records a session exit. The client must discard its
  bearer token; tokens expire after one hour.
- `GET /api/access-logs` lists the latest 200 access events for administrators
  (with `trust proxy` enabled for reverse-proxy client IP extraction).
- Send protected requests with `Authorization: Bearer <accessToken>`.

Animal catalog reads are public and include active animals only. Animal
administration, user management, adoption administration, and follow-up updates
require an administrator token. Adoption requests and reports are restricted
to the authenticated requester; the requester ID is taken from the token.

Registration, login, and password recovery render the official Google reCAPTCHA
v2 widget. Set `RECAPTCHA_SECRET_KEY` in `backend/.env` and
`VITE_RECAPTCHA_SITE_KEY` in `frontend/.env` using a matching key pair from the
Google reCAPTCHA admin console. `RECAPTCHA_ALLOWED_HOSTNAMES` is a comma-separated
list of allowed hostnames; if omitted, the hostname from `FRONTEND_ORIGIN` is
used. The backend verifies every token with Google's `siteverify` endpoint and
rejects invalid tokens, hostname mismatches, missing configuration, and
verification service failures.

Google's official reCAPTCHA v2 test keys always pass without displaying a
challenge; use registered development keys to demonstrate the interactive
widget locally.

Login temporarily locks an account for 15 minutes after three incorrect
passwords. Recovery tokens are stored hashed, expire after 30 minutes, and can
only be used once. In production, configure an HTTPS mail provider
(`MAIL_WEBHOOK_URL` with optional `MAIL_WEBHOOK_SECRET`, `BREVO_API_KEY`, or
`RESEND_API_KEY` — recommended on free PaaS hosts like Render that block SMTP
ports) or standard `SMTP_*` variables. Use `npm run db:bootstrap-admin` (with
`BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD`) to initialize an admin
account in clean environments without running demo seeds.

### Volunteer, donation, and inventory modules

These routes are also documented in Swagger. Volunteer and donation requests
require a user token; review and inventory routes require an administrator
token.

- `POST /api/volunteers` submits an application; `GET /api/volunteers/mine`
  lists the current user's applications. Administrators can list applications
  with `GET /api/volunteers` and update a pending status with
  `PATCH /api/volunteers/:id/status`.
- `POST /api/donations` records an intention to donate; `GET /api/donations/mine`
  lists the current user's records. Administrators can list all donations with
  `GET /api/donations` and update a pending status with
  `PATCH /api/donations/:id/status`. This module coordinates contributions and
  does not process payments.
- `GET /api/inventory/products` and `GET /api/inventory/movements` list
  products and recent stock history. Administrators can create products with
  `POST /api/inventory/products`, adjust minimum stock with
  `PATCH /api/inventory/products/:id`, deactivate or restore products with
  `DELETE /api/inventory/products/:id` and
  `PATCH /api/inventory/products/:id/restore`, and register stock movements
  with `POST /api/inventory/products/:id/movements`. Each movement stores its
  reason and administrator; stock exits cannot exceed available stock.
