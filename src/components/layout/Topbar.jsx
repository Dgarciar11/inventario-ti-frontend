import { useClientContext } from '../../context/ClientContext';

const ROLE_LABELS = {
    admin: 'Administrador',
    tecnico: 'Técnico',
    consulta: 'Consulta',
}

const initials = (name = '') =>
    name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()

export default function Topbar({ user, onLogout, loggingOut, breadcrumb, onToggleSidebar }) {
    const {
        clients,
        selectedClientId,
        setSelectedClientId,
    } = useClientContext()

    return (
        <header className="app-topbar">
            <div className="d-flex align-items-center gap-3">
                <button
                    type="button"
                    className="app-menu-toggle"
                    onClick={onToggleSidebar}
                    aria-label="Abrir menú"
                >
                    <i className="bi bi-list" />
                </button>

                <nav className="app-breadcrumb">
                    <span>Espacio de trabajo</span>
                    <i className="bi bi-chevron-right" />
                    <strong>{breadcrumb}</strong>
                </nav>
            </div>

            <div className="d-flex align-items-center gap-3">
                {clients.length > 0 && (
                    <select
                        className="form-select app-client-select"
                        value={selectedClientId ?? ''}
                        onChange={(event) => setSelectedClientId(event.target.value)}
                        aria-label="Seleccionar cliente"
                    >
                        <option value="" disabled>
                            Selecciona un cliente
                        </option>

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
                        <span className="app-user__avatar">{initials(user.name)}</span>
                        <span className="app-user__info">
                            <strong>{user.name}</strong>
                            <small>{ROLE_LABELS[user.rol] ?? user.rol}</small>
                        </span>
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
                                <i className="bi bi-box-arrow-right me-2" />
                                {loggingOut ? 'Cerrando sesión...' : 'Cerrar sesión'}
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </header>
    )
}