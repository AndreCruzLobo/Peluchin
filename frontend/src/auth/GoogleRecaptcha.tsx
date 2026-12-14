import { useEffect, useRef, useState } from 'react'

interface GoogleRecaptchaEnterpriseApi {
  ready: (callback: () => void) => void
  render: (
    container: HTMLElement,
    options: {
      sitekey: string
      size: 'normal' | 'compact'
      theme: 'light' | 'dark'
      callback: (token: string) => void
      'expired-callback': () => void
      'error-callback': () => void
    },
  ) => number
  reset: (widgetId?: number) => void
}

interface GoogleRecaptchaApi {
  enterprise?: GoogleRecaptchaEnterpriseApi
}

declare global {
  interface Window {
    grecaptcha?: GoogleRecaptchaApi
  }
}

const SCRIPT_ID = 'google-recaptcha-enterprise-v2'
let apiPromise: Promise<GoogleRecaptchaEnterpriseApi> | null = null

function loadGoogleRecaptcha(): Promise<GoogleRecaptchaEnterpriseApi> {
  const loadedApi = window.grecaptcha?.enterprise
  if (loadedApi) {
    return new Promise<GoogleRecaptchaEnterpriseApi>((resolve) => {
      loadedApi.ready(() => resolve(loadedApi))
    })
  }
  if (apiPromise) return apiPromise

  const pending = new Promise<GoogleRecaptchaEnterpriseApi>((resolve, reject) => {
    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = SCRIPT_ID
      script.src =
        'https://www.google.com/recaptcha/enterprise.js?render=explicit&hl=es'
      script.async = true
      script.defer = true
    }
    const scriptToLoad = script

    scriptToLoad.addEventListener(
      'load',
      () => {
        const api = window.grecaptcha?.enterprise
        if (!api) {
          scriptToLoad.remove()
          reject(new Error('Google reCAPTCHA no se pudo inicializar.'))
          return
        }
        api.ready(() => resolve(api))
      },
      { once: true },
    )
    scriptToLoad.addEventListener(
      'error',
      () => {
        scriptToLoad.remove()
        reject(new Error('No se pudo cargar Google reCAPTCHA.'))
      },
      { once: true },
    )
    if (!scriptToLoad.isConnected) document.head.appendChild(scriptToLoad)
  }).catch((error: unknown) => {
    apiPromise = null
    throw error
  })

  apiPromise = pending
  return pending
}

interface PropsGoogleRecaptcha {
  resetKey: number
  onTokenChange: (token: string | null) => void
}

export default function GoogleRecaptcha({
  resetKey,
  onTokenChange,
}: PropsGoogleRecaptcha) {
  const containerRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<GoogleRecaptchaEnterpriseApi | null>(null)
  const widgetIdRef = useRef<number | null>(null)
  const previousResetKey = useRef(resetKey)
  const [error, setError] = useState('')
  const [isLoaded, setIsLoaded] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [isCompact, setIsCompact] = useState(() =>
    window.matchMedia('(max-width: 370px)').matches,
  )

  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 370px)')
    const updateSize = (event: MediaQueryListEvent) =>
      setIsCompact(event.matches)
    mediaQuery.addEventListener('change', updateSize)

    return () => mediaQuery.removeEventListener('change', updateSize)
  }, [])

  useEffect(() => {
    let active = true
    containerRef.current?.replaceChildren()
    onTokenChange(null)

    if (!siteKey) {
      return () => {
        active = false
      }
    }

    void loadGoogleRecaptcha()
      .then((api) => {
        if (!active || !containerRef.current) return
        apiRef.current = api
        widgetIdRef.current = api.render(containerRef.current, {
          sitekey: siteKey,
          size: isCompact ? 'compact' : 'normal',
          theme: 'light',
          callback: (token) => {
            setError('')
            onTokenChange(token)
          },
          'expired-callback': () => {
            onTokenChange(null)
            setError('La verificación expiró. Complétala nuevamente.')
          },
          'error-callback': () => {
            onTokenChange(null)
            setError(
              'Google rechazó la configuración. Verifica que la clave sea reCAPTCHA v2 Checkbox y que localhost esté autorizado.',
            )
          },
        })
        setIsLoaded(true)
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'No se pudo cargar Google reCAPTCHA.',
          )
        }
      })

    return () => {
      active = false
      if (widgetIdRef.current !== null) {
        apiRef.current?.reset(widgetIdRef.current)
        widgetIdRef.current = null
      }
    }
  }, [isCompact, loadAttempt, onTokenChange, siteKey])

  useEffect(() => {
    if (previousResetKey.current === resetKey) return
    previousResetKey.current = resetKey
    if (widgetIdRef.current !== null) {
      apiRef.current?.reset(widgetIdRef.current)
      onTokenChange(null)
    }
  }, [onTokenChange, resetKey])

  const visibleError =
    error ||
    (!siteKey ? 'Falta configurar VITE_RECAPTCHA_SITE_KEY en frontend/.env.' : '')

  const retryLoading = () => {
    setError('')
    setIsLoaded(false)
    onTokenChange(null)
    setLoadAttempt((attempt) => attempt + 1)
  }

  return (
    <div className="google-recaptcha" aria-busy={!visibleError && !isLoaded}>
      <div
        key={`${isCompact ? 'compact' : 'normal'}-${loadAttempt}`}
        ref={containerRef}
      />
      {visibleError && (
        <div>
          <p className="mensaje-error" role="alert">
            {visibleError}
          </p>
          {siteKey && (
            <button type="button" onClick={retryLoading}>
              Cargar reCAPTCHA nuevamente
            </button>
          )}
        </div>
      )}
    </div>
  )
}
