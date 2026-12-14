import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface PropsBoton extends ButtonHTMLAttributes<HTMLButtonElement> {
  // Extender los atributos nativos permite usar onClick, type, disabled, etc.
  children: ReactNode
  variante?: 'principal' | 'secundario' | 'texto' | 'peligro'
}

export default function Button({ children, variante = 'principal', className = '', ...props }: PropsBoton) {
  // Centraliza las variantes visuales y conserva los atributos nativos del botón.
  return (
    <button className={`boton boton-${variante} ${className}`} {...props}>
      {children}
    </button>
  )
}
