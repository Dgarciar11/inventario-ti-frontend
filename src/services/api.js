import axios from 'axios'

// Cliente compartido para las peticiones al backend.
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,

    // Envía las cookies de sesión.
    withCredentials: true,

    // Envía la protección CSRF.
    withXSRFToken: true,

    headers: {
        Accept: 'application/json',
    },
})

export default api