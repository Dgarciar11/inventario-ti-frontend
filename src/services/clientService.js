import api from './api';

export function getClients(){
    // Realiza una solicitud GET al endpoint de clientes.
    return api.get('/api/clients')
}