import api from './api' // AJUSTAR: ruta de tu instancia de Axios

// AJUSTAR: si tus respuestas no usan "data", cambia esta línea.
const unwrap = (response) => response.data.data

export const listUsers = () => api.get('/api/users').then(unwrap)

export const searchDirectory = (q) =>
    api.get('/api/directory/users', { params: { q } }).then(unwrap)

export const createUser = (ldapUsername, rol) =>
    api.post('/api/users', { ldap_username: ldapUsername, rol }).then(unwrap)

export const updateUserRole = (id, rol) =>
    api.put(`/api/users/${id}/role`, { rol }).then(unwrap)

export const activateUser = (id) =>
    api.patch(`/api/users/${id}/activate`).then(unwrap)

export const deactivateUser = (id) =>
    api.patch(`/api/users/${id}/deactivate`).then(unwrap)

export const deleteUser = (id) => api.delete(`/api/users/${id}`).then(unwrap)