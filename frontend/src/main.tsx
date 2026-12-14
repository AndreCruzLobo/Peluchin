import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './auth/auth.css'
import App from './App.tsx'
import { AuthProvider } from './auth/AuthContext'
import { AnimalProvider } from './animals/AnimalProvider'
import { AdoptionProvider } from './adoptions/AdoptionProvider'

// Vite entrega el elemento root de index.html y React monta aquí la aplicación completa.
// StrictMode ayuda a detectar efectos secundarios durante el desarrollo.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <AnimalProvider>
        <AdoptionProvider>
          <App />
        </AdoptionProvider>
      </AnimalProvider>
    </AuthProvider>
  </StrictMode>,
)
