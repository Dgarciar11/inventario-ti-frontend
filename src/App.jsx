import { useEffect, useState } from 'react'
import EquipmentTable from './components/EquipmentTable'
import LoginForm from './components/LoginForm'
import {
  getCurrentUser,
  logout,
} from './services/authService'

function App() {
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  // Consultamos la sesión al abrir o actualizar la aplicación.
  useEffect(() => {
    let ignore = false

    async function checkSession() {
      try {
        const response = await getCurrentUser()

        if (!ignore) {
          setUser(response.data.user)
        }
      } catch (error) {
        if (ignore) return

        // Un 401 indica que no hay una sesión autenticada.
        if (error.response?.status === 401) {
          setUser(null)
        } else {
          setSessionError(
            'No pudimos comprobar tu sesión. Revisa la conexión e intenta de nuevo.',
          )
        }
      } finally {
        if (!ignore) {
          setCheckingSession(false)
        }
      }
    }

    checkSession()

    // Evitamos usar respuestas de una comprobación anterior.
    return () => {
      ignore = true
    }
  }, [])

  // Cerramos la sesión antes de quitar al usuario de la pantalla.
  async function handleLogout() {
    if (loggingOut) return

    setLogoutError('')
    setLoggingOut(true)

    try {
      await logout()
      setUser(null)
    } catch (error) {
      if (error.response?.status === 401) {
        // La sesión ya no estaba autenticada.
        setUser(null)
      } else if (error.response?.status === 419) {
        setLogoutError(
          'La protección de la sesión venció. Recarga la página e intenta cerrar sesión nuevamente.',
        )
      } else {
        setLogoutError(
          'No fue posible cerrar sesión. Intenta de nuevo.',
        )
      }
    } finally {
      setLoggingOut(false)
    }
  }

  // Esperamos la comprobación antes de mostrar contenido.
  if (checkingSession) {
    return (
      <main className="container py-5">
        <p className="text-secondary" role="status">
          Comprobando sesión...
        </p>
      </main>
    )
  }

  // No confundimos un fallo del servidor con una sesión cerrada.
  if (sessionError) {
    return (
      <main className="container py-5">
        <div className="alert alert-danger" role="alert">
          {sessionError}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => window.location.reload()}
        >
          Reintentar
        </button>
      </main>
    )
  }

  // Sin usuario autenticado, mostramos el login.
  if (!user) {
    return <LoginForm onLogin={setUser} />
  }

  // Con sesión activa, mostramos el inventario.
  return (
    <main className="container py-5">
      <header className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
        <div>
          <span className="badge text-bg-primary mb-2">
            Inventario de TI
          </span>

          <h1 className="h3 mb-1">Equipos</h1>

          <p className="text-secondary mb-0">
            Bienvenido, {user.name}.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-danger"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? 'Cerrando sesión...' : 'Cerrar sesión'}
        </button>
      </header>

      {logoutError && (
        <div className="alert alert-danger" role="alert">
          {logoutError}
        </div>
      )}

      <EquipmentTable />
    </main>
  )
}

export default App
