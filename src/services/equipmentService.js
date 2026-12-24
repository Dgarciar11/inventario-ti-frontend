import api from './api'

// Lista los equipos del cliente activo; los filtros son opcionales (q, equipment_type_id, status).
export function getEquipment(clientId, filters = {}) {
    // El backend exige client_id en cada consulta y valida que el usuario tenga acceso.
    return api.get('/api/equipment', {
        params: { ...filters, client_id: clientId },
    })
}