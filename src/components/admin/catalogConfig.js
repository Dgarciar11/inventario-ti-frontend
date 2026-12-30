import { typesApi, brandsApi, modelsApi } from '../../services/catalogService'
import { escapeHtml } from '../../utils/escapeHtml'

// Etiquetas de la categoría de un tipo de equipo.
export const CATEGORY_OPTIONS = [
    { value: 'main', label: 'Principal' },
    { value: 'accessory', label: 'Accesorio' },
]

const CATEGORY_LABELS = Object.fromEntries(CATEGORY_OPTIONS.map((c) => [c.value, c.label]))

// Columna de texto simple, escapada.
const textColumn = (field, title) => ({
    field,
    title,
    sortable: true,
    formatter: (value) => escapeHtml(value),
})

// Columna de estado (activo/inactivo).
const statusColumn = {
    field: 'is_active',
    title: 'Estado',
    sortable: true,
    formatter: (value) =>
        value
            ? '<span class="badge text-bg-success">Activo</span>'
            : '<span class="badge text-bg-secondary">Inactivo</span>',
}

// Botones de cada fila; el clic se captura con delegación en CatalogTable.
// Solo quien puede desactivar ve ese botón; reactivar lo ve cualquiera con acceso.
const actionsColumn = (canDeactivate) => ({
    field: 'actions',
    title: 'Acciones',
    align: 'right',
    switchable: false,
    searchable: false,
    formatter: (_value, row) => {
        const edit = `<button type="button" class="btn btn-sm btn-outline-primary me-2" data-action="edit" data-id="${row.id}">Editar</button>`
        const activate = `<button type="button" class="btn btn-sm btn-outline-secondary" data-action="toggle" data-id="${row.id}">Activar</button>`
        const deactivate = `<button type="button" class="btn btn-sm btn-outline-secondary" data-action="toggle" data-id="${row.id}">Desactivar</button>`

        if (!row.is_active) return edit + activate

        return canDeactivate ? edit + deactivate : edit
    },
})

// Un catálogo por pestaña: etiqueta, nombre singular, servicio y columnas.
export const CATALOGS = {
    types: {
        label: 'Tipos',
        singular: 'tipo de equipo',
        api: typesApi,
        columns: (canDeactivate) => [
            textColumn('name', 'Nombre'),
            {
                field: 'category',
                title: 'Categoría',
                sortable: true,
                formatter: (value) => CATEGORY_LABELS[value] ?? escapeHtml(value),
            },
            statusColumn,
            actionsColumn(canDeactivate),
        ],
    },
    brands: {
        label: 'Marcas',
        singular: 'marca',
        api: brandsApi,
        columns: (canDeactivate) => [textColumn('name', 'Nombre'), statusColumn, actionsColumn(canDeactivate)],
    },
    models: {
        label: 'Modelos',
        singular: 'modelo',
        api: modelsApi,
                columns: (canDeactivate) => [
            textColumn('name', 'Modelo'),
            textColumn('brand', 'Marca'),
            textColumn('equipment_type', 'Tipo'),
            statusColumn,
            actionsColumn(canDeactivate),
        ],
    },
}