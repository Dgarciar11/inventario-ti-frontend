import api from './api';

// Prepara la protección CSRF e inicia sesión.
export async function login ({username, password}){
    await api.get('/sanctum/csrf-cookie');

    const response = await api.post('/api/login', {
        username,
        password,
    });

    return response.data;
}

// Consulta si existe una sesión autenticada.
export async function getCurrentUser() {
    const response = await api.get('/api/me')

    return response.data
}

// Cierra la sesión actual.
export async function logout(){
    const response = await api.post('/api/logout');

    return response.data;
}