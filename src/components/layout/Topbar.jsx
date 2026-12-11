import { useClientContext } from '../../context/ClientContext';

// Traduce los roles técnicos a nombres visibles.
const ROLE_LABELS = {
    admin: 'Administrador',
    tecnico: 'Técnico',
    consulta: 'Consulta',
}

// Obtiene las iniciales de las primeras dos palabras.
const initials = (name = '') =>
    name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()

// Renderiza la barra superior y recibe sus datos y acciones.
export default function Topbar({ user, onLogout, loggingOut, breadcrumb, onToggleSidebar }) {
    // Extrae los datos y métodos del contexto de clientes.
    const {
        clients,
        selectedClientId,
        setSelectedClientId,
        loadingClients,
    } = useClientContext()

    // Devuelve la estructura visual de la barra superior.
    return (
        <header className="app-topbar">
            <div className="d-flex align-items-center gap-3">
                <button
                    type="button"
                    className="app-menu-toggle"
                    onClick={onToggleSidebar}
                    aria-label="Abrir menú"
                >
                    {/* Icono visual del menú. */}
                    <i className="bi bi-list" />
                </button>

                {/* Muestra el nombre del espacio y la ruta actual. */}
                <nav className="app-breadcrumb">
                    <span>Espacio de trabajo</span>
                    <i className="bi bi-chevron-right" />
                    <strong>{breadcrumb}</strong>
                </nav>
            </div>

            <div className="d-flex align-items-center gap-3">
                { loadingClients ||clients.length > 0 && (
                    <select
                        className="form-select app-client-select"
                        value={selectedClientId ?? ''}
                        onChange={(event) => setSelectedClientId(event.target.value)}
                        aria-label="Seleccionar cliente"
                        disabled={loadingClients}
                    >
                        {/* Define la opción inicial deshabilitada. */}
                        <option value="" disabled>
                            Selecciona un cliente
                        </option>

                        {/* Crea una opción por cada cliente disponible. */}
                        {clients.map((client) => (
                            <option key={client.id} value={client.id}>
                                {client.nombre}
                            </option>
                        ))}
                    </select>
                )}

                <div className="dropdown app-topbar__user">
                    <button
                        type="button"
                        className="app-user"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        {/* Muestra las iniciales del usuario. */}
                        <span className="app-user__avatar">{initials(user.name)}</span>
                        {/* Agrupa el nombre y el rol del usuario. */}
                        <span className="app-user__info">
                            <strong>{user.name}</strong>
                            <small>{ROLE_LABELS[user.rol] ?? user.rol}</small>
                        </span>
                        {/* Icono que indica el menú desplegable. */}
                        <i className="bi bi-chevron-down" />
                    </button>

                    <ul className="dropdown-menu dropdown-menu-end">
                        <li>
                            <button
                                type="button"
                                className="dropdown-item"
                                onClick={onLogout}
                                disabled={loggingOut}
                            >
                                {/* Muestra el icono de salida. */}
                                <i className="bi bi-box-arrow-right me-2" />
                                {/* Cambia el texto según el estado de cierre. */}
                                {loggingOut ? 'Cerrando sesión...' : 'Cerrar sesión'}
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </header>
    )
}