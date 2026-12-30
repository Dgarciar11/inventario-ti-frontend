import { STATUS_OPTIONS } from './equipmentStatus'
import { CATEGORY_OPTIONS } from './equipmentCategory'

// Barra de búsqueda y filtros; no guarda estado, lo recibe del componente padre.
export default function EquipmentFilters({ filters, onChange, onClear, types, brands, shown, total }) {
    // Indica si hay algún filtro aplicado (para mostrar "Limpiar filtros").
    const hasFilters = Object.values(filters).some(Boolean)

    return (
        <section className="card border-0 shadow-sm mb-3">
            <div className="card-body">
                <div className="row g-2">
                    {/* Búsqueda por activo, marca, modelo o serie */}
                    <div className="col-12 col-lg-4">
                        <input
                            type="search"
                            className="form-control"
                            placeholder="Buscar por activo, marca, modelo o serie…"
                            aria-label="Buscar equipos"
                            value={filters.q}
                            onChange={(event) => onChange('q', event.target.value)}
                        />
                    </div>

                    {/* Filtros por categoría, tipo, marca y estado */}
                    <div className="col-6 col-lg-2">
                        <select
                            className="form-select"
                            aria-label="Filtrar por categoría"
                            value={filters.category}
                            onChange={(event) => onChange('category', event.target.value)}
                        >
                            <option value="">Todas las categorías</option>
                            {CATEGORY_OPTIONS.map((category) => (
                                <option key={category.value} value={category.value}>{category.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="col-6 col-lg-2">
                        <select
                            className="form-select"
                            aria-label="Filtrar por tipo"
                            value={filters.typeId}
                            onChange={(event) => onChange('typeId', event.target.value)}
                        >
                            <option value="">Todos los tipos</option>
                            {types.map((type) => (
                                <option key={type.id} value={type.id}>{type.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="col-6 col-lg-2">
                        <select
                            className="form-select"
                            aria-label="Filtrar por marca"
                            value={filters.brandId}
                            onChange={(event) => onChange('brandId', event.target.value)}
                        >
                            <option value="">Todas las marcas</option>
                            {brands.map((brand) => (
                                <option key={brand.id} value={brand.id}>{brand.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="col-6 col-lg-2">
                        <select
                            className="form-select"
                            aria-label="Filtrar por estado"
                            value={filters.status}
                            onChange={(event) => onChange('status', event.target.value)}
                        >
                            <option value="">Todos los estados</option>
                            {STATUS_OPTIONS.map((status) => (
                                <option key={status.value} value={status.value}>{status.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Conteo de resultados y botón para limpiar */}
                <div className="d-flex justify-content-between align-items-center mt-3 small text-secondary">
                    <span>{shown} de {total} equipos</span>
                    {hasFilters && (
                        <button type="button" className="btn btn-link btn-sm p-0" onClick={onClear}>
                            Limpiar filtros
                        </button>
                    )}
                </div>
            </div>
        </section>
    )
}