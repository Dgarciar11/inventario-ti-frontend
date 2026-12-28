// Resumen pequeño: total y conteo por estado, calculado con los equipos del cliente.
export default function EquipmentSummary({ equipment }) {
    // Cuenta cuántos equipos hay en un estado.
    const countBy = (status) => equipment.filter((item) => item.status === status).length

    const items = [
        { label: 'Equipos totales', value: equipment.length, dot: 'bg-secondary' },
        { label: 'Disponibles', value: countBy('available'), dot: 'bg-success' },
        { label: 'Asignados', value: countBy('assigned'), dot: 'bg-primary' },
        { label: 'En mantenimiento', value: countBy('maintenance'), dot: 'bg-warning' },
    ]

    return (
        <div className="row row-cols-2 row-cols-lg-4 g-2 mb-3">
            {items.map((item) => (
                <div className="col" key={item.label}>
                    {/* Tarjeta baja: etiqueta con un punto de color y el número a la derecha */}
                    <div className="card border-0 shadow-sm">
                        <div className="card-body py-2 px-3 d-flex justify-content-between align-items-center">
                            <span className="small text-secondary">
                                <span
                                    className={`d-inline-block rounded-circle me-2 ${item.dot}`}
                                    style={{ width: 8, height: 8 }}
                                />
                                {item.label}
                            </span>
                            <span className="fs-5 fw-semibold">{item.value}</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}