import { useEffect, useRef } from 'react'
import $ from '../../lib/bootstrapTable'
import 'bootstrap-table/dist/bootstrap-table.min.js'
import { escapeHtml } from '../../utils/escapeHtml'
import { CATEGORY_BADGE, CATEGORY_LABEL } from './equipmentCategory'

// Vista de tabla con Bootstrap Table; recibe las filas ya filtradas.
// loading: muestra el cargador nativo mientras llegan los datos.
export default function EquipmentTableView({ rows, loading, canEdit, onEdit }) {
    const tableRef = useRef(null)

    // Configura Bootstrap Table al montar el componente.
    useEffect(() => {
        const $table = $(tableRef.current)

        // Columnas base; la de acciones solo aparece si el rol puede editar.
        const columns = [
            { field: 'asset_number', title: 'N.º de activo', sortable: true },
            { field: 'type', title: 'Tipo', sortable: true },
            {
                field: 'category',
                title: 'Categoría',
                sortable: true,
                formatter: (value) =>
                    `<span class="badge ${CATEGORY_BADGE[value] ?? 'bg-light text-body'}">${escapeHtml(CATEGORY_LABEL[value] ?? value)}</span>`,
            },
            { field: 'brand', title: 'Marca', sortable: true },
            { field: 'model', title: 'Modelo', sortable: true },
            { field: 'serial_number', title: 'Serie', sortable: true },
            { field: 'status_label', title: 'Estado', sortable: true },
            {
                // Solo los accesorios se conectan a un principal; sin conexión están en stock.
                field: 'parent_asset_number',
                title: 'Conectado a',
                sortable: true,
                formatter: (value, row) => {
                    if (row.category !== 'accessory') return '—'

                    return value ? escapeHtml(value) : '<span class="text-secondary">En stock</span>'
                },
            },
            {
                // Solo los equipos principales tienen accesorios conectados.
                field: 'accessories_count',
                title: 'Accesorios',
                sortable: true,
                formatter: (value, row) => (row.category === 'main' ? value : '—'),
            },
        ]

        if (canEdit) {
            columns.push({
                field: 'actions',
                title: 'Acciones',
                align: 'center',
                // El clic se captura con delegación en el contenedor (ver handleClick).
                formatter: (_value, row) =>
                    `<button type="button" class="btn btn-sm btn-outline-primary" data-action="edit" data-id="${row.id}">Editar</button>`,
            })
        }

        // La búsqueda la hace la barra de filtros, no la tabla.
        $table.bootstrapTable({
            locale: 'es-CO',
            data: [],
            // Escapa el texto de las columnas sin formatter antes de armar el HTML.
            escape: true,
            pagination: true,
            pageSize: 5,
            pageList: [5, 10, 20],
            search: false,
            showColumns: true,
            striped: true,
            hover: true,
            columns,
        })

        // Destruye la tabla al desmontar el componente.
        return () => {
            $table.bootstrapTable('destroy')
        }
    }, [canEdit])

    // Sincroniza la tabla (sistema externo) con las filas actuales.
    useEffect(() => {
        $(tableRef.current).bootstrapTable('load', rows)
    }, [rows, canEdit])

    // Muestra u oculta el cargador nativo según el estado de la consulta.
    useEffect(() => {
        $(tableRef.current).bootstrapTable(loading ? 'showLoading' : 'hideLoading')
    }, [loading, canEdit])

    // Abre la edición cuando se pulsa "Editar" en una fila.
    function handleClick(event) {
        const button = event.target.closest('button[data-action="edit"]')
        if (!button) return

        const row = rows.find((item) => item.id === Number(button.dataset.id))
        if (row) onEdit(row)
    }

    // Contenedor exclusivo de la tabla: React no inserta nada junto a ella.
    return (
        <div onClick={handleClick}>
            <table ref={tableRef} className="table table-bordered table-hover align-middle" />
        </div>
    )
}