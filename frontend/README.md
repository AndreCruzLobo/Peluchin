# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

## Conexión con la API Peluchín

Configura las variables de `.env.example` en un archivo `.env`:

- `VITE_API_URL`: URL base de NestJS; en desarrollo es `http://localhost:3000/api`.
- `VITE_RECAPTCHA_SITE_KEY`: clave pública de sitio reCAPTCHA v2 registrada para
  el dominio que sirve el frontend.

El frontend guarda solamente el JWT en `sessionStorage` y consulta el perfil al
recargar. Las contraseñas no se guardan en el navegador. Para recuperación local,
el enlace de un solo uso se imprime en la consola del backend si SMTP no está
configurado.

El registro, el login y la recuperación usan el widget oficial de Google reCAPTCHA v2. La
clave pública se configura en `frontend/.env`; el token se verifica en el
backend y no se acepta si las claves faltan o Google no valida el token.
Las claves oficiales de prueba de Google siempre pasan sin mostrar un reto y
solo deben usarse para pruebas automatizadas.

El catálogo de animales y las solicitudes de adopción se leen y escriben en la
API de NestJS; PostgreSQL es su fuente de datos. Los antiguos registros de
demostración guardados en `localStorage` se eliminan al iniciar la aplicación.
