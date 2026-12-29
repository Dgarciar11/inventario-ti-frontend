import Swal from 'sweetalert2'

// Aviso corto en la esquina superior derecha.
export const toast = (icon, title) =>
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon,
        title,
        showConfirmButton: false,
        timer: 2500,
    })

// Diálogo de confirmación; devuelve true si el usuario acepta.
export const confirmAction = async (title, text, confirmButtonText) => {
    const result = await Swal.fire({
        title,
        text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText,
        cancelButtonText: 'Cancelar',
    })

    return result.isConfirmed
}