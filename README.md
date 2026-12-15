# Peluchín — Plataforma de Gestión y Adopción Responsable de Mascotas

Plataforma web académica para la gestión integral de un albergue y adopción responsable de mascotas en **La Paz, Bolivia**, con trazabilidad del proceso de adopción y enfoque de bienestar animal bajo la **Ley 700**.

- **Materia:** Desarrollo WEB Backend
- **Repositorio GitHub:** https://github.com/AndreCruzLobo/Peluchin
- **Sitio público desplegado:** https://peluchin-frontend.onrender.com
- **API pública (Swagger):** https://peluchin-api.onrender.com/api/docs

---

## Arquitectura del monorepo

```text
Peluchin/
├── frontend/            # React 19 + TypeScript + Vite (Hash Router propio + jsPDF)
├── backend/             # NestJS 12 + TypeScript + Prisma 7 + PostgreSQL + Swagger
├── k8s/                 # Manifiestos y script de secretos para Kubernetes local
├── docker-compose.yml   # PostgreSQL, migraciones Prisma, API y frontend
└── render.yaml          # Blueprint de despliegue gratuito en Render
```

---

## Funcionalidades principales

### Adopción responsable y bienestar animal (5 mecanismos)
1. **Declaración previa (Ley 700):** aceptación obligatoria de verificación presencial de CI, visita al albergue, compromiso físico bajo la Ley 700 y prohibición de venta o entrega a terceros.
2. **Confirmación presencial con responsable:** el administrador confirma verificación de CI, firma de compromiso físico, observación de visita y queda registrado quien autorizó; al confirmar se cierran automáticamente otras solicitudes abiertas del mismo animal.
3. **Alertas de historial:** avisos informativos en administración si el solicitante tiene rechazos previos o múltiples adopciones.
4. **Seguimiento post-adopción:** controles por etapas (`15 días`, `30 días`, `3 meses`) con estado y notas.
5. **Reporte de problemas / devolución segura:** canal directo desde *Mis solicitudes* para solicitar apoyo o devolución segura al albergue.

### Módulos y requisitos técnicos cubiertos
- **Navegación y diseño móvil:** menú público y panel administrativo responsive con CSS puro y Hash Router propio (`frontend/src/App.tsx`).
- **CRUD con eliminación lógica:** gestión de animales (`activo: boolean`) con filtros de activos/inactivos y restauración sin pérdida de historial; baja lógica también en usuarios y productos de inventario.
- **Validaciones y seguridad:**
  - Validación de entrada en frontend y backend (`class-validator` + `ValidationPipe`).
  - Evaluación de fortaleza de contraseña (`Débil`, `Intermedia`, `Fuerte`) en registro y restablecimiento; contraseñas almacenadas con hash (`bcryptjs`).
  - Autenticación **JWT** y control de acceso por roles (`user`, `admin`).
  - **Google reCAPTCHA v2** verificado en backend (`/siteverify` + hostname permitido) en **inicio de sesión**, **registro** y **recuperación de contraseña**.
  - **Bloqueo temporal (15 min)** tras **3 intentos fallidos** de login.
  - **Recuperación de contraseña** mediante token aleatorio guardado como hash SHA-256, de un solo uso y expiración de 30 minutos (correo real por HTTPS/SMTP en producción; consola en desarrollo).
  - **Log de acceso** (`AccessLog`: usuario, IP obtenida en servidor con soporte `trust proxy`, evento `ingreso`/`salida`, navegador y fecha/hora) consultable en `/admin/accesos`.
- **Reportes PDF y gráfico estadístico:**
  - Constancia informativa de adopción en PDF (`jspdf`) aclarando que no reemplaza el acuerdo físico firmado.
  - Reporte administrativo resumen en PDF y gráfico proporcional de animales por estado en el Dashboard.
- **Módulos adicionales:** Voluntariado, Donaciones (intenciones de aporte sin pasarela de pago) e Inventario (productos, alertas de stock bajo e historial de movimientos sin permitir salidas mayores al stock).
- **Documentación API:** Swagger UI disponible en `/api/docs`.

---

## Cómo ejecutar el proyecto

> [!IMPORTANT]
> Nunca subas archivos `.env` reales ni credenciales al repositorio. Utiliza siempre `.env.example` como plantilla.

### 1. Desarrollo local (PostgreSQL en Docker + Node local)
1. Levantar PostgreSQL:
   ```powershell
   docker compose up -d postgres
   ```
2. Configurar `backend/.env` desde `backend/.env.example` y preparar la base:
   ```powershell
   cd backend
   npm ci
   npm run prisma:generate
   npx prisma migrate deploy
   npm run build
   npm run db:seed
   npm run start:dev
   ```
3. Configurar `frontend/.env` desde `frontend/.env.example` e iniciar Vite:
   ```powershell
   cd frontend
   npm ci
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - API / Swagger: `http://localhost:3000/api/docs`

### 2. Contenedores completos con Docker Compose
```powershell
docker compose up --build -d
docker compose ps
```
- Frontend: `http://localhost:8081`
- API: `http://localhost:3001/api/health`
- Swagger: `http://localhost:3001/api/docs`
- PostgreSQL (host): puerto `5433` (persistido en el volumen `peluchin_pgdata`; no usar `down -v` si deseas conservar datos).

### 3. Kubernetes local (Docker Desktop `kubeadm`)
La guía completa está en [k8s/README.md](k8s/README.md):
- Frontend: `http://localhost:30080`
- API health: `http://localhost:30001/api/health`
- Swagger: `http://localhost:30001/api/docs`

### 4. Despliegue gratuito en la nube (Neon + Render)
El Blueprint [render.yaml](render.yaml) despliega `peluchin-api` y `peluchin-frontend` sobre PostgreSQL en **Neon**:
- Ejecuta `prisma migrate deploy` y `node dist/prisma/bootstrap-admin.js --if-configured` al iniciar cuando se definen `BOOTSTRAP_ADMIN_EMAIL` y `BOOTSTRAP_ADMIN_PASSWORD`.
- En el plan gratuito de Render (que bloquea puertos SMTP salientes `25`, `465` y `587`), el envío de recuperación de contraseña funciona por **HTTPS (`443`)** mediante `MAIL_WEBHOOK_URL` (por ejemplo Google Apps Script), `BREVO_API_KEY` o `RESEND_API_KEY`.

---

## Verificación y pruebas

```powershell
# Backend
cd backend
npm run build
npm run lint
npm test
npm run test:e2e

# Frontend
cd frontend
npm run build
npm run lint
```
