import { useEffect, useMemo, useState } from 'react'
import { getEquipment } from '../../services/equipmentService'
import { useClientContext } from '../../context/ClientContext'
import EquipmentFormModal from './EquipmentFormModal'
import EquipmentSummary from './EquipmentSummary'
import EquipmentFilters from './EquipmentFilters'
import EquipmentCards from './EquipmentCards'
import EquipmentTableView from './EquipmentTableView'

// Lista vacía estable y filtros iniciales.
const NO_EQUIPMENT = []
const EMPTY_FILTERS = { q: '', typeId: '', brandId: '', status: '', category: '' }

// Recupera la última vista elegida (tarjetas por defecto).
const readSavedView = () => localStorage.getItem('equipmentView') ?? 'cards'

// Trabaja con los equipos de un cliente concreto.
function EquipmentWorkspace({ client, clientId, canEdit }) {
    const [state, setState] = useState({ loading: true, data: NO_EQUIPMENT, error: '' })
    // Cambiar este número fuerza una nueva consulta (por ejemplo, tras guardar).
    const [reloadKey, setReloadKey] = useState(0)
    const [filters, setFilters] = useState(EMPTY_FILTERS)
    const [view, setView] = useState(readSavedView)
    // null = modal cerrado; { equipment: null } = nuevo; { equipment } = edición.
    const [modal, setModal] = useState(null)

    // Consulta los equipos al abrir la pantalla y tras cada guardado.
    useEffect(() => {
        // Evita aplicar una respuesta si el componente ya se desmontó.
        let ignore = false

        getEquipment(clientId)
            .then((response) => {
                if (!ignore) {
                    setState({ loading: false, data: response.data?.data ?? response.data, error: '' })
                }
            })
            .catch(() => {
                if (!ignore) {
                    setState({ loading: false, data: NO_EQUIPMENT, error: 'No fue posible cargar los equipos.' })
                }
            })

        return () => {
            ignore = true
        }
    }, [clientId, reloadKey])

    const equipment = state.data

    // Tipos y marcas que existen en este cliente, para llenar los filtros.
    const { types, brands } = useMemo(() => {
        const typeMap = new Map()
        const brandMap = new Map()

        equipment.forEach((item) => {
            typeMap.set(item.equipment_type_id, item.type)
            brandMap.set(item.brand_id, item.brand)
        })

        const toList = (map) => [...map]
            .map(([id, name]) => ({ id, name }))
            .sort((a, b) => String(a.name).localeCompare(String(b.name)))

        return { types: toList(typeMap), brands: toList(brandMap) }
    }, [equipment])

    // Aplica búsqueda y filtros; se memoriza para no recargar la tabla en cada render.
    const filtered = useMemo(() => {
        const text = filters.q.trim().toLowerCase()

        return equipment.filter((item) => {
            if (filters.typeId && String(item.equipment_type_id) !== filters.typeId) return false
            if (filters.brandId && String(item.brand_id) !== filters.brandId) return false
            if (filters.status && item.status !== filters.status) return false
                        if (filters.category && item.category !== filters.category) return false
            if (!text) return true

            return [item.asset_number, item.brand, item.model, item.type, item.serial_number]
                .some((value) => value?.toLowerCase().includes(text))
        })
    }, [equipment, filters])

    // Equipos principales del cliente: son los que aceptan accesorios.
    const mainEquipment = equipment.filter((item) => item.category === 'main')

    // Actualiza un filtro y limpia todos con un solo botón.
    const updateFilter = (name, value) => setFilters((current) => ({ ...current, [name]: value }))
    const clearFilters = () => setFilters(EMPTY_FILTERS)

    // Cambia la vista y la recuerda para la próxima vez.
    function changeView(next) {
        setView(next)
        localStorage.setItem('equipmentView', next)
    }

    return (
        <>
            {/* Título, contador y acción principal */}
            <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                    <p className="text-uppercase text-secondary small mb-1" style={{ letterSpacing: '0.1em' }}>
                        Inventario de activos
                    </p>
                    <h2 className="h3 mb-1">
                        Equipos{' '}
                        <span className="badge bg-secondary-subtle text-secondary-emphasis fs-6 align-middle">
                            {equipment.length}
                        </span>
                    </h2>
                    <p className="text-secondary mb-0">Equipos de {client?.nombre}</p>
                </div>

                {canEdit && (
                    <button type="button" className="btn btn-primary" onClick={() => setModal({ equipment: null })}>
                        Nuevo equipo
                    </button>
                )}
            </div>

            <EquipmentSummary equipment={equipment} />

            <EquipmentFilters
                filters={filters}
                onChange={updateFilter}
                onClear={clearFilters}
                types={types}
                brands={brands}
                shown={filtered.length}
                total={equipment.length}
            />

            {/* Listado con selector de vista */}
            <section className="card border-0 shadow-sm">
                <div className="card-header bg-white border-bottom-0 pt-3 d-flex justify-content-between align-items-center">
                    <h3 className="h6 mb-0">Todos los equipos</h3>

                    <div className="btn-group btn-group-sm" role="group" aria-label="Cambiar vista">
                        <button
                            type="button"
                            className={`btn ${view === 'cards' ? 'btn-primary' : 'btn-outline-secondary'}`}
                            onClick={() => changeView('cards')}
                        >
                            Tarjetas
                        </button>
                        <button
                            type="button"
                            className={`btn ${view === 'table' ? 'btn-primary' : 'btn-outline-secondary'}`}
                            onClick={() => changeView('table')}
                        >
                            Tabla
                        </button>
                    </div>
                </div>

                <div className="card-body">
                    {state.loading && view === 'cards' && (
                        <div className="text-secondary">Cargando equipos…</div>
                    )}
                    {state.error && <div className="alert alert-danger py-2">{state.error}</div>}

                    {!state.loading && view === 'cards' && (
                        // El key reinicia la página de las tarjetas al cambiar los filtros.
                        <EquipmentCards
                            key={JSON.stringify(filters)}
                            equipment={filtered}
                            canEdit={canEdit}
                            onEdit={(item) => setModal({ equipment: item })}
                        />
                    )}

                    {/* La tabla siempre se monta: así muestra su cargador mientras llegan los datos. */}
                    {view === 'table' && (
                        <EquipmentTableView
                            rows={filtered}
                            loading={state.loading}
                            canEdit={canEdit}
                            onEdit={(item) => setModal({ equipment: item })}
                        />
                    )}
                </div>
            </section>

            {/* Modal de creación o edición; al guardar se vuelve a consultar la lista. */}
            {modal && (
                <EquipmentFormModal
                    equipment={modal.equipment}
                    clientId={clientId}
                    parentOptions={mainEquipment}
                    onClose={() => setModal(null)}
                    onSaved={() => setReloadKey((key) => key + 1)}
                />
            )}
        </>
    )
}

// Punto de entrada: pide un cliente y delega en EquipmentWorkspace.
function EquipmentTable() {
    const { selectedClient, selectedClientId, currentUser } = useClientContext()

    // Sin cliente seleccionado no hay nada que mostrar.
    if (!selectedClientId) {
        return (
            <section className="card border-0 shadow-sm">
                <div className="card-body text-secondary">Selecciona un cliente para ver sus equipos.</div>
            </section>
        )
    }

    // El key reinicia filtros, página y vista al cambiar de cliente.
    return (
        <EquipmentWorkspace
            key={selectedClientId}
            client={selectedClient}
            clientId={Number(selectedClientId)}
            canEdit={currentUser?.rol !== 'consulta'}
        />
    )
}

export default EquipmentTable