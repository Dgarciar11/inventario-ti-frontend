import api from './api'

// Lista los equipos del cliente activo; los filtros son opcionales (q, equipment_type_id, status).
export function getEquipment(clientId, filters = {}) {
    // El backend exige client_id en cada consulta y valida que el usuario tenga acceso.
    return api.get('/api/equipment', {
        params: { ...filters, client_id: clientId },
    })
}

// Crea un equipo en el cliente activo.
export function createEquipment(clientId, data) {
    return api.post('/api/equipment', { ...data, client_id: clientId })
}

// Edita un equipo del cliente activo (se envían todos los campos del formulario).
export function updateEquipment(clientId, equipmentId, data) {
    return api.put(`/api/equipment/${equipmentId}`, { ...data, client_id: clientId })
}