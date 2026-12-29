import { useEffect, useRef } from 'react'
import $ from '../../lib/bootstrapTable'
import 'bootstrap-table/dist/bootstrap-table.min.js'

// Tabla de Bootstrap Table para cualquier catálogo; recibe filas y columnas ya listas.
export default function CatalogTable({ rows, columns, onAction }) {
    const tableRef = useRef(null)

    // Configura Bootstrap Table al montar el componente.
    useEffect(() => {
        const $table = $(tableRef.current)

        $table.bootstrapTable({
            locale: 'es-CO',
            theme: 'bootstrap5',
            classes: 'table table-hover align-middle',
            data: [],
            search: true,
            pagination: true,
            pageSize: 10,
            pageList: [10, 25, 50],
            columns,
        })

        // Destruye la tabla al desmontar el componente.
        return () => {
            $table.bootstrapTable('destroy')
        }
    }, [columns])

    // Sincroniza la tabla (sistema externo) con las filas actuales.
    useEffect(() => {
        $(tableRef.current).bootstrapTable('load', rows)
    }, [rows])

    // Un solo manejador para Editar y Activar/Desactivar de todas las filas.
    function handleClick(event) {
        const button = event.target.closest('button[data-action]')
        if (!button) return

        const row = rows.find((item) => item.id === Number(button.dataset.id))
        if (row) onAction(button.dataset.action, row)
    }

    // Contenedor exclusivo de la tabla: React no inserta nada junto a ella.
    return (
        <div onClick={handleClick}>
            <table ref={tableRef} />
        </div>
    )
}