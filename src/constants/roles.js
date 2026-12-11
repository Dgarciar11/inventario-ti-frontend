// Lista los roles disponibles en formularios y tablas.
export const ROLES = [
    { value: 'admin', label: 'Administrador' },
    { value: 'tecnico', label: 'Técnico' },
    { value: 'consulta', label: 'Consulta' },
]

// Devuelve la etiqueta visible de un rol recibido.
export const roleLabel = (value) =>
    ROLES.find((role) => role.value === value)?.label ?? 'Sin rol'