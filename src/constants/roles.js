export const ROLES = [
    { value: 'admin', label: 'Administrador' },
    { value: 'tecnico', label: 'Técnico' },
    { value: 'consulta', label: 'Consulta' },
]

export const roleLabel = (value) =>
    ROLES.find((role) => role.value === value)?.label ?? 'Sin rol'