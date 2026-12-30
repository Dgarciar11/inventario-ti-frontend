import api from './api'

// Crea listar, crear, editar y activar/desactivar para un catálogo a partir de su ruta.
function makeCatalogApi(path) {
    return {
        // Ruta del catálogo, para que Bootstrap Table la consulte directamente.
        url: path,
        list: (filters = {}) => api.get(path, { params: filters }),
        create: (data) => api.post(path, data),
        update: (id, data) => api.put(`${path}/${id}`, data),
        toggle: (id) => api.patch(`${path}/${id}/toggle`),
    }
}

export const typesApi = makeCatalogApi('/api/catalogs/equipment-types')
export const brandsApi = makeCatalogApi('/api/catalogs/brands')
export const modelsApi = makeCatalogApi('/api/catalogs/equipment-models')

// Atajos que ya usa el formulario de equipos.
export const getEquipmentTypes = (filters) => typesApi.list(filters)
export const getEquipmentModels = (filters) => modelsApi.list(filters)