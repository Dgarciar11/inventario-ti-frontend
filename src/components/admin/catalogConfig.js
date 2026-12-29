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
const actionsColumn = {
    field: 'actions',
    title: 'Acciones',
    align: 'right',
    switchable: false,
    searchable: false,
    formatter: (_value, row) =>
        `<button type="button" class="btn btn-sm btn-outline-primary me-2" data-action="edit" data-id="${row.id}">Editar</button>` +
        `<button type="button" class="btn btn-sm btn-outline-secondary" data-action="toggle" data-id="${row.id}">${row.is_active ? 'Desactivar' : 'Activar'}</button>`,
}

// Un catálogo por pestaña: etiqueta, nombre singular, servicio y columnas.
export const CATALOGS = {
    types: {
        label: 'Tipos',
        singular: 'tipo de equipo',
        api: typesApi,
        columns: [
            textColumn('name', 'Nombre'),
            {
                field: 'category',
                title: 'Categoría',
                sortable: true,
                formatter: (value) => CATEGORY_LABELS[value] ?? escapeHtml(value),
            },
            statusColumn,
            actionsColumn,
        ],
    },
    brands: {
        label: 'Marcas',
        singular: 'marca',
        api: brandsApi,
        columns: [textColumn('name', 'Nombre'), statusColumn, actionsColumn],
    },
    models: {
        label: 'Modelos',
        singular: 'modelo',
        api: modelsApi,
        columns: [
            textColumn('name', 'Modelo'),
            textColumn('brand', 'Marca'),
            textColumn('equipment_type', 'Tipo'),
            statusColumn,
            actionsColumn,
        ],
    },
}