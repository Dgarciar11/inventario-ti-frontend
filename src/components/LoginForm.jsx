import { useState } from 'react'
import { login } from '../services/authService'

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
        } else {
            setError(
            response?.message ?? 'No fue posible iniciar sesión.',
            )
        }

        setPassword('')
        } finally {
        setLoading(false)
        }
    }

    return (
        <main className="container py-5">
        <div className="row justify-content-center">
            <div className="col-12 col-sm-10 col-md-7 col-lg-5">
            <section className="card border-0 shadow-sm">
                <div className="card-body p-4 p-md-5">
                <header className="mb-4">
                    <span className="badge text-bg-primary mb-3">
                    Inventario de TI
                    </span>

                    <h1 className="h3">Iniciar sesión</h1>

                    <p className="text-secondary mb-0">
                    Ingresa con tu usuario y contraseña de red.
                    </p>
                </header>

                {/* Informamos los errores sin salir del formulario. */}
                {error && (
                    <div className="alert alert-danger" role="alert">
                    {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} aria-busy={loading}>
                    <fieldset disabled={loading}>
                    <div className="mb-3">
                        <label htmlFor="username" className="form-label">
                        Usuario de red
                        </label>

                        <input
                        id="username"
                        name="username"
                        type="text"
                        className="form-control"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        required
                        />

                        <div className="form-text">
                        Escribe solo tu usuario, sin CORP\.
                        </div>
                    </div>

                    <div className="mb-4">
                        <label htmlFor="password" className="form-label">
                        Contraseña
                        </label>

                        <input
                        id="password"
                        name="password"
                        type="password"
                        className="form-control"
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100"
                    >
                        {loading ? 'Ingresando...' : 'Iniciar sesión'}
                    </button>
                    </fieldset>
                </form>
                </div>
            </section>
            </div>
        </div>
        </main>
    )
}

export default LoginForm