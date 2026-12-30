// Define los grupos y opciones del menú lateral.
const SECTIONS = [
    {
        title: 'Principal',
        items: [
        { label: 'Inicio', icon: 'bi-grid' },
        { label: 'Equipos', icon: 'bi-display', view: 'equipos' },
        { label: 'Accesorios', icon: 'bi-keyboard' },
        { label: 'Asignaciones', icon: 'bi-person' },
        { label: 'Ubicaciones', icon: 'bi-geo-alt' },
        { label: 'Movimientos', icon: 'bi-arrow-left-right' },
        { label: 'Documentos', icon: 'bi-files' },
        { label: 'Reportes', icon: 'bi-bar-chart' },
        ],
    },
    {
        title: 'Administración',
        roles: ['admin'],
        items: [{ label: 'Usuarios', icon: 'bi-people', view: 'usuarios' }],
    },
    {
        title: 'Configuración',
        roles: ['admin', 'tecnico'],
        items: [{ label: 'Catálogos', icon: 'bi-tags', view: 'catalogos' }],
    },
    ]

    // Renderiza el menú según el usuario y la vista activa.
export default function Sidebar({ user, activeView, onNavigate, onClose }) {
    return (
        <aside className="app-sidebar">
            {/* Permite cerrar el menú lateral. */}
            <button
                type="button"
                className="app-sidebar__close"
                onClick={onClose}
                aria-label="Cerrar menú"
            >
                <i className="bi bi-x-lg" />
            </button>
        
            <div className="app-sidebar__brand">
                <span className="app-sidebar__logo">
                <i className="bi bi-display" />
                </span>
                <div>
                <strong className="app-sidebar__name">
                    Inventario <span className="app-sidebar__accent">TI</span>
                </strong>
                <small>GESTIÓN DE ACTIVOS</small>
                </div>
            </div>

            {/* Muestra solo las secciones permitidas para el rol del usuario. */}
            {SECTIONS.filter((s) => !s.roles || s.roles.includes(user.rol)).map((section) => (
                <nav key={section.title} className="app-nav">
                <span className="app-nav__title">{section.title}</span>

                {/* Crea botones activos o elementos próximos. */}
                {section.items.map((item) =>
                    item.view ? (
                    <button
                        key={item.label}
                        type="button"
                        className={`app-nav__link ${activeView === item.view ? 'is-active' : ''}`}
                        onClick={() => onNavigate(item.view)}
                    >
                        <i className={`bi ${item.icon}`} />
                        {item.label}
                    </button>
                    ) : (
                    <span
                        key={item.label}
                        className="app-nav__link is-disabled"
                        title="Próximamente"
                    >
                        <i className={`bi ${item.icon}`} />
                        {item.label}
                    </span>
                    ),
                )}
                </nav>
            ))}
        </aside>
    )
}