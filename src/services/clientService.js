import api from './api';

// Lista los clientes a los que el usuario autenticado tiene acceso.
export function getClients() {
    return api.get('/api/clients')
}

// Consulta los ids de los clientes asignados a un usuario.
export function getUserClients(userId){
    // Realiza una solicitud GET al endpoint de clientes.
    return api.get(`/api/users/${userId}/clients`);
    
}

// Reemplaza los clientes asignados a un usuario por la lista recibida.
export function updateUserClients(userId, clientIds) {
    return api.put(`/api/users/${userId}/clients`, { client_ids: clientIds })
}