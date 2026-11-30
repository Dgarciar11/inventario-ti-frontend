import { useState } from 'react'
import { login } from '../services/authService'
import '../styles/login.css'


// Nombre provisional del sistema; se cambia solo aquí.
const APP_NAME = 'Orbe Activos'


// Recibe la función que se ejecuta al iniciar sesión.
function LoginForm({ onLogin }) {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')


    // Envía las credenciales al backend.
    async function handleSubmit(event) {
        event.preventDefault()


        if (loading) return


        setError('')
        setLoading(true)


        try {
            const response = await login({
                username: username.trim(),
                password,
            })


            // Limpiamos la contraseña y avisamos a App.
            setPassword('')
            onLogin(response.data.user)
        } catch (error) {
            const status = error.response?.status
            const response = error.response?.data


            if (!error.response) {
                setError('No fue posible conectar con el servidor.')
            } else if (status === 419) {
                setError('La sesión del formulario venció. Intenta de nuevo.')
            } else if (status === 422) {
                // Mostramos el primer error de validación recibido.
                const validationMessage = Object.values(
                    response?.errors ?? {},
                ).flat()[0]


                setError(
                    validationMessage ??
                        response?.message ??
                        'Revisa el usuario y la contraseña.',
                )
            } else if (status === 429) {
                setError('Demasiados intentos. Espera un minuto e intenta de nuevo.')
            } else {
                setError(response?.message ?? 'No fue posible iniciar sesión.')
            }


            setPassword('')
        } finally {
            setLoading(false)
        }
    }


    return (
        <main className="login-layout">
            {/* Panel verde: se oculta en pantallas pequeñas. */}
            <aside className="login-panel">

                <div className="login-panel-body">
                    <h2 className="login-panel-title">
                        {APP_NAME}
                    </h2>


                    <p className="login-panel-text">
                        Gestiona equipos, accesorios y asignaciones en un solo
                        lugar
                    </p>


                    {/* Ilustración: monitor con escudo en un recuadro. */}
                    <svg
                        className="login-panel-art"
                        viewBox="0 0 130 100"
                        fill="none"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <rect x="4" y="6" width="84" height="58" rx="9" />
                        <path d="M46 64v14M28 80h36" />
                        <rect
                            className="art-badge"
                            x="78"
                            y="42"
                            width="48"
                            height="48"
                            rx="12"
                        />
                        <path d="M102 52l12 4.5v8c0 7.5-5 12-12 15-7-3-12-7.5-12-15v-8z" />
                        <path d="M96.5 65l4 4 7-7.5" />
                    </svg>
                </div>
            </aside>


            {/* Área del formulario, centrada en el espacio blanco. */}
            <section className="login-form-area">
                <div className="login-form">
                    {/* Nombre visible solo cuando el panel verde está oculto. */}
                    <span className="login-brand-mobile">{APP_NAME}</span>


                    {/* Ícono de candado sobre el título. */}
                    <div className="login-lock" aria-hidden="true">
                        <svg
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <rect x="4" y="10" width="16" height="11" rx="3" />
                            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                            <circle cx="12" cy="15.5" r="1" />
                        </svg>
                    </div>


                    <header>
                        <h1 className="login-title">Iniciar sesión</h1>
                        <p className="login-subtitle">
                            Ingresa con tu usuario de red
                        </p>
                    </header>

                    <form onSubmit={handleSubmit} aria-busy={loading}>
                        <fieldset disabled={loading}>
                            <div className="mb-3">

                                <input
                                    id="username"
                                    name="username"
                                    type="text"
                                    className={`form-control form-control-lg${error ? ' has-error' : ''}`}
                                    placeholder="Ingresa tu usuario"
                                    aria-label="Usuario de red"
                                    autoComplete="username"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    value={username}
                                    onChange={(event) =>
                                        setUsername(event.target.value)
                                    }
                                    required
                                />


                                <div className="form-text">
                                    Escribe solo tu usuario, sin CORP\.
                                </div>
                            </div>


                            <div className="mb-4">
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    className={`form-control form-control-lg${error ? ' has-error' : ''}`}
                                    placeholder="Ingresa tu contraseña"
                                    aria-label="Contraseña"
                                    aria-invalid={Boolean(error)}
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    required
                                />


                                {/* Mensaje de error en línea, sin recuadro. */}
                                {error && (
                                    <p className="login-error" role="alert">
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                        >
                                            <circle cx="12" cy="12" r="9" />
                                            <path d="M12 8v5M12 16.5v.01" />
                                        </svg>
                                        <span>{error}</span>
                                    </p>
                                )}
                            </div>


                            <button
                                type="submit"
                                className="btn btn-primary btn-lg w-100 login-submit"
                            >
                                <span>
                                    {loading ? 'Ingresando...' : 'Iniciar sesión'}
                                </span>


                                {/* Flecha decorativa del botón. */}
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M7 17L17 7M8 7h9v9" />
                                </svg>
                            </button>
                        </fieldset>
                    </form>


                    <p className="login-help">
                        ¿Necesitas ayuda? Contacta a soporte TI
                    </p>
                </div>


                <small className="login-footer">Uso interno corporativo</small>
            </section>
        </main>
    )
}


export default LoginForm