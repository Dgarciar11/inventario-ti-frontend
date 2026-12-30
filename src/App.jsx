import { useEffect, useState } from 'react'
import EquipmentTable from "./components/equipment/EquipmentTable"
import LoginForm from './components/LoginForm'
import UsersAdminPanel from './components/admin/UsersAdminPanel'
import AppLayout from './components/layout/AppLayout'
import { getCurrentUser, logout } from './services/authService'
import { ClientProvider } from './context/ClientContext'
import CatalogsAdminPanel from './components/admin/CatalogsAdminPanel'

const VIEW_TITLES = {
  equipos: 'Equipos',
  usuarios: 'Usuarios',
  catalogos: 'Catálogos',
}

// Coordina sesión, navegación y contenido principal.
function App() {
  // Guarda la sesión y el estado de la interfaz.
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [activeView, setActiveView] = useState('equipos')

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

  // Al iniciar sesión siempre empezamos en la pantalla de equipos.
  function handleLogin(loggedUser) {
    setActiveView('equipos')
    setUser(loggedUser)
  }

  // Cerramos la sesión antes de quitar al usuario de la pantalla.
  async function handleLogout() {
    if (loggingOut) return

    setLogoutError('')
    setLoggingOut(true)

    try {
      await logout()
      setUser(null)
      setActiveView('equipos')
    } catch (error) {
      if (error.response?.status === 401) {
        // La sesión ya no estaba autenticada.
        setUser(null)
        setActiveView('equipos')
      } else if (error.response?.status === 419) {
        setLogoutError(
          'La protección de la sesión venció. Recarga la página e intenta cerrar sesión nuevamente.',
        )
      } else {
        setLogoutError('No fue posible cerrar sesión. Intenta de nuevo.')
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
    return <LoginForm onLogin={handleLogin} />
  }

  // Qué vistas puede abrir cada rol.
  const isAdmin = user.rol === 'admin'
  const canManageCatalogs = isAdmin || user.rol === 'tecnico'
  const allowedViews = {
    equipos: true,
    usuarios: isAdmin,
    catalogos: canManageCatalogs,
  }
  const currentView = allowedViews[activeView] ? activeView : 'equipos'

  // Con sesión activa, mostramos el layout con sidebar y barra superior.
  return (
    <ClientProvider currentUser={user}>
        <AppLayout
            user={user}
            activeView={currentView}
            onNavigate={setActiveView}
            onLogout={handleLogout}
            loggingOut={loggingOut}
            breadcrumb={VIEW_TITLES[currentView]}
        >
            {logoutError && (
                <div className="alert alert-danger" role="alert">
                    {logoutError}
                </div>
            )}

            {/* Cada vista se muestra según la sección elegida en el menú. */}
            {currentView === 'usuarios' && <UsersAdminPanel currentUser={user} />}
            {currentView === 'catalogos' && <CatalogsAdminPanel currentUser={user} />}
            {currentView === 'equipos' && <EquipmentTable />}
        </AppLayout>
    </ClientProvider>
  )
}

export default App
