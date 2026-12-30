import { useState } from 'react'
import CatalogSection from './CatalogSection'
import { CATALOGS } from './catalogConfig'

const TABS = Object.keys(CATALOGS)

// Pantalla de administración de tipos, marcas y modelos.
export default function CatalogsAdminPanel({ currentUser }) {
    const [tab, setTab] = useState(TABS[0])

    // Solo el administrador puede desactivar opciones del catálogo.
    const canDeactivate = currentUser.rol === 'admin'

    return (
        <section className="container py-4">
            {/* Encabezado */}
            <div className="mb-3">
                <h2 className="h4 mb-1">Catálogos de equipos</h2>
                <p className="text-secondary mb-0">
                    Administra los tipos, marcas y modelos que se ofrecen al registrar equipos.
                </p>
            </div>

            {/* Pestañas de los tres catálogos */}
            <ul className="nav nav-tabs mb-3">
                {TABS.map((key) => (
                    <li className="nav-item" key={key}>
                        <button
                            type="button"
                            className={`nav-link ${tab === key ? 'active' : ''}`}
                            onClick={() => setTab(key)}
                        >
                            {CATALOGS[key].label}
                        </button>
                    </li>
                ))}
            </ul>

            {/* El key reinicia carga y modal al cambiar de pestaña. */}
            <CatalogSection key={tab} catalogKey={tab} canDeactivate={canDeactivate} />
        </section>
    )
}