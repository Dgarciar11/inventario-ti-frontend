export function getErrorMessage(error) {
    const data = error.response?.data

    // Errores de validación (422): mostramos el primer mensaje.
    if (data?.errors) {
        const first = Object.values(data.errors).flat()[0]
        if (first) return first
    }

    if (data?.message) return data.message

    return 'No fue posible comunicarse con el servidor.'
}