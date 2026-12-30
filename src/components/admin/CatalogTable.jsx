import { useEffect, useRef } from 'react'
import $ from '../../lib/bootstrapTable'

// Tabla de Bootstrap Table que pide sus datos por URL (estándar de la empresa).
// refreshRef: el padre recibe aquí una función para volver a consultar la tabla.
export default function CatalogTable({ url, columns, refreshRef, onAction, onError }) {
    const containerRef = useRef(null)
    // Los manejadores se leen siempre en su versión más reciente.
    const handlersRef = useRef({ onAction, onError })

    useEffect(() => {
        handlersRef.current = { onAction, onError }
    }, [onAction, onError])

    useEffect(() => {
        const container = containerRef.current
        // La tabla se crea fuera del control directo de React.
        const $table = $('<table></table>').appendTo(container)

        // Clic en Editar o Activar/Desactivar: busca la fila entre los datos cargados.
        $table.on('click', 'button[data-action]', (event) => {
            const element = event.currentTarget
            const row = $table
                .bootstrapTable('getData')
                .find((item) => item.id === Number(element.dataset.id))

            if (row) handlersRef.current.onAction(element.dataset.action, row)
        })

        $table.bootstrapTable({
            // Carga por URL, con la sesión (cookies) del navegador.
            url,
            method: 'get',
            ajaxOptions: {
                xhrFields: { withCredentials: true },
                headers: { Accept: 'application/json' },
            },
            // La API responde { ..., data: [filas] }.
            responseHandler: (response) => response.data,

            locale: 'es-CO',
            theme: 'bootstrap5',
            classes: 'table table-hover align-middle',
            search: true,
            pagination: true,
            pageSize: 10,
            pageList: [10, 25, 50],
            columns,

            onLoadSuccess: () => handlersRef.current.onError(''),
            onLoadError: (status, jqXHR) => {
                if (status === 401) {
                    handlersRef.current.onError('Tu sesión expiró. Inicia sesión de nuevo.')
                } else if (status === 403) {
                    handlersRef.current.onError('No tienes permisos para ver esta sección.')
                } else {
                    handlersRef.current.onError(jqXHR?.responseJSON?.message ?? 'No fue posible cargar los datos.')
                }
            },
        })

        // Función para recargar; por defecto sin el indicador de carga.
        if (refreshRef) {
            refreshRef.current = (options = { silent: true }) =>
                $table.bootstrapTable('refresh', options)
        }

        // Al desmontar se destruye el plugin y se limpia el contenedor.
        return () => {
            if (refreshRef) refreshRef.current = null
            $table.off()
            $table.bootstrapTable('destroy')
            container.innerHTML = ''
        }
    }, [url, columns, refreshRef])

    // React no controla lo que hay dentro: lo maneja Bootstrap Table.
    return <div ref={containerRef} />
}