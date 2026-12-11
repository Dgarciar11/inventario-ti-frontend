import api from './api'

// Extrae la colección incluida dentro de la respuesta.
const unwrap = (response) => response.data.data

// Solicita la lista completa de usuarios.
export const listUsers = () => api.get('/api/users').then(unwrap)

// Busca usuarios en el directorio por texto.
export const searchDirectory = (q) =>
    api.get('/api/directory/users', { params: { q } }).then(unwrap)

// Crea un usuario con su nombre de red y rol.
export const createUser = (ldapUsername, rol) =>
    api.post('/api/users', { ldap_username: ldapUsername, rol }).then(unwrap)

// Cambia el rol de un usuario existente.
export const updateUserRole = (id, rol) =>
    api.put(`/api/users/${id}/role`, { rol }).then(unwrap)

// Activa la cuenta de un usuario.
export const activateUser = (id) =>
    api.patch(`/api/users/${id}/activate`).then(unwrap)

// Desactiva la cuenta de un usuario.
export const deactivateUser = (id) =>
    api.patch(`/api/users/${id}/deactivate`).then(unwrap)

// Elimina un usuario por identificador.
export const deleteUser = (id) => api.delete(`/api/users/${id}`).then(unwrap)