import api from './api'

// Tipos de equipo activos (incluyen la categoría: main o accessory).
export function getEquipmentTypes() {
    return api.get('/api/catalogs/equipment-types')
}

// Modelos activos; cada uno trae su marca y su tipo. Admite filtros opcionales.
export function getEquipmentModels(filters = {}) {
    return api.get('/api/catalogs/equipment-models', { params: filters })
}