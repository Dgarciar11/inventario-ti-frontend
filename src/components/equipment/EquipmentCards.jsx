import { useState } from 'react'
import { STATUS_BADGE } from './equipmentStatus'
import { CATEGORY_BADGE, CATEGORY_LABEL } from './equipmentCategory'

// Cuántas tarjetas se muestran por página (dos filas de tres).
const PAGE_SIZE = 6

// Iniciales del tipo, para el cuadro de la esquina (sustituye al icono).
const initials = (type) => (type ?? '?').slice(0, 2).toUpperCase()

// Formatea una fecha YYYY-MM-DD como "15 mar 2024".
function formatDate(value) {
    if (!value) return null

    return new Date(`${value}T00:00:00`).toLocaleDateString('es-CO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

// Muestra los equipos como tarjetas con paginación propia.
export default function EquipmentCards({ equipment, canEdit, onEdit }) {
    const [page, setPage] = useState(0)

    // Si la lista se acorta (por ejemplo, tras filtrar), la página se ajusta sola.
    const totalPages = Math.max(1, Math.ceil(equipment.length / PAGE_SIZE))
    const current = Math.min(page, totalPages - 1)
    const start = current * PAGE_SIZE
    const visible = equipment.slice(start, start + PAGE_SIZE)

    if (equipment.length === 0) {
        return <p className="text-secondary mb-0">No hay equipos que coincidan con la búsqueda.</p>
    }

    return (
        <>
            {/* Cuadrícula: 1 columna en móvil, 2 en tablet y 3 en pantalla grande */}
            <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
                {visible.map((item) => {
                    const purchase = formatDate(item.purchase_date)
                    const warranty = formatDate(item.warranty_expires_at)

                    return (
                        <div className="col" key={item.id}>
                            <article className="card h-100 border shadow-sm">
                                <div className="card-body">
                                    {/* Cabecera: iniciales, activo, tipo y estado */}
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div className="d-flex align-items-center gap-2">
                                            <span
                                                className="d-inline-flex align-items-center justify-content-center rounded bg-light text-secondary fw-semibold"
                                                style={{ width: 44, height: 44 }}
                                            >
                                                {initials(item.type)}
                                            </span>
                                            <div>
                                                <div className="fw-semibold">{item.asset_number}</div>
                                                <div className="small text-secondary d-flex align-items-center gap-1">
                                                    {item.type}
                                                    <span className={`badge ${CATEGORY_BADGE[item.category] ?? 'bg-light text-body'}`}>
                                                        {CATEGORY_LABEL[item.category] ?? item.category}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className={`badge ${STATUS_BADGE[item.status] ?? 'bg-light text-body'}`}>
                                            {item.status_label}
                                        </span>
                                    </div>

                                    {/* Marca, modelo y serie */}
                                    <h3 className="h6 mb-1">{item.brand} {item.model}</h3>
                                    <p className="small text-secondary mb-3">
                                        Serie: {item.serial_number ?? 'Sin serie'}
                                    </p>

                                    {/* Relación con accesorios y fechas */}
                                    <ul className="list-unstyled small text-secondary mb-0">
                                        {item.category === 'accessory' && (
                                            <li>
                                                {item.parent_asset_number
                                                    ? `Conectado a: ${item.parent_asset_number}`
                                                    : 'En stock (sin conectar)'}
                                            </li>
                                        )}
                                        {item.category === 'main' && item.accessories_count > 0 && (
                                            <li>Accesorios: {item.accessories_count}</li>
                                        )}
                                        {purchase && <li>Compra: {purchase}</li>}
                                        {warranty && <li>Garantía: {warranty}</li>}
                                    </ul>
                                </div>

                                {/* Acción de edición, solo para roles que pueden editar */}
                                {canEdit && (
                                    <div className="card-footer bg-white border-top-0 text-end">
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary"
                                            onClick={() => onEdit(item)}
                                        >
                                            Editar
                                        </button>
                                    </div>
                                )}
                            </article>
                        </div>
                    )
                })}
            </div>

            {/* Pie con el rango mostrado y la paginación */}
            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-secondary">
                    Mostrando {start + 1}–{start + visible.length} de {equipment.length} equipos
                </span>

                <nav aria-label="Paginación de equipos">
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${current === 0 ? 'disabled' : ''}`}>
                            <button type="button" className="page-link" onClick={() => setPage(current - 1)}>
                                &lsaquo;
                            </button>
                        </li>

                        {Array.from({ length: totalPages }, (_, index) => (
                            <li key={index} className={`page-item ${index === current ? 'active' : ''}`}>
                                <button type="button" className="page-link" onClick={() => setPage(index)}>
                                    {index + 1}
                                </button>
                            </li>
                        ))}

                        <li className={`page-item ${current === totalPages - 1 ? 'disabled' : ''}`}>
                            <button type="button" className="page-link" onClick={() => setPage(current + 1)}>
                                &rsaquo;
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>
        </>
    )
}