// Estados que acepta el backend, con su etiqueta en español.
export const STATUS_OPTIONS = [
    { value: 'available', label: 'Disponible' },
    { value: 'assigned', label: 'Asignado' },
    { value: 'maintenance', label: 'En mantenimiento' },
    { value: 'retired', label: 'Retirado' },
]

// Clases de Bootstrap 5.3 para el color de la etiqueta de cada estado.
export const STATUS_BADGE = {
    available: 'bg-success-subtle text-success-emphasis',
    assigned: 'bg-primary-subtle text-primary-emphasis',
    maintenance: 'bg-warning-subtle text-warning-emphasis',
    retired: 'bg-secondary-subtle text-secondary-emphasis',
}
