import { useEffect, useRef, useState } from 'react'
import $ from '../lib/bootstrapTable'
import 'bootstrap-table/dist/bootstrap-table.min.js'
import { getEquipment } from '../services/equipmentService'
import { useClientContext } from '../context/ClientContext'

// Lista vacía estable: evita recargar la tabla en cada render.
const NO_EQUIPMENT = []

function EquipmentTable() {
    const tableRef = useRef(null)
    // Obtiene el cliente seleccionado en la aplicación.
    const { selectedClient, selectedClientId } = useClientContext()

    // Guarda la última respuesta junto con el cliente al que pertenece.
    const [result, setResult] = useState({ clientId: null, data: NO_EQUIPMENT, error: '' })

    // Id numérico del cliente activo (null si no hay ninguno).
    const clientId = selectedClientId ? Number(selectedClientId) : null

    // Valores derivados: no necesitan setState dentro de un effect.
    const isCurrent = clientId !== null && result.clientId === clientId
    const loading = clientId !== null && !isCurrent
    const equipment = isCurrent ? result.data : NO_EQUIPMENT
    const error = isCurrent ? result.error : ''

    // Configura Bootstrap Table al montar el componente.
    useEffect(() => {
        const $table = $(tableRef.current)

        // Define idioma, paginación, búsqueda y columnas.
        $table.bootstrapTable({
            locale: 'es-ES',
            data: [],
            pagination: true,
            pageSize: 5,
            pageList: [5, 10, 20],
            search: true,
            showColumns: true,
            striped: true,
            hover: true,
            columns: [
                { field: 'asset_number', title: 'N.º de activo', sortable: true },
                { field: 'type', title: 'Tipo', sortable: true },
                { field: 'brand', title: 'Marca', sortable: true },
                { field: 'model', title: 'Modelo', sortable: true },
                { field: 'serial_number', title: 'Serie', sortable: true },
                { field: 'status_label', title: 'Estado', sortable: true },
                { field: 'accessories_count', title: 'Accesorios', sortable: true },
            ],
        })

        // Destruye la tabla al desmontar el componente.
        return () => {
            $table.bootstrapTable('destroy')
        }
    }, [])

    // Consulta los equipos al backend cada vez que cambia el cliente activo.
    useEffect(() => {
        // Sin cliente seleccionado no hay nada que consultar.
        if (clientId === null) return

        // Evita aplicar la respuesta de un cliente anterior si el usuario cambió rápido.
        let ignore = false

        getEquipment(clientId)
            .then((response) => {
                if (!ignore) {
                    setResult({ clientId, data: response.data?.data ?? response.data, error: '' })
                }
            })
            .catch(() => {
                if (!ignore) {
                    setResult({ clientId, data: NO_EQUIPMENT, error: 'No fue posible cargar los equipos.' })
                }
            })

        return () => {
            ignore = true
        }
    }, [clientId])

    // Sincroniza la tabla (sistema externo) con los equipos actuales.
    useEffect(() => {
        $(tableRef.current).bootstrapTable('load', equipment)
    }, [equipment])

    // Renderiza el encabezado, los avisos y la tabla de equipos.
    return (
        <section className="card border-0 shadow-sm">
            <div className="card-header bg-white border-bottom-0 pt-4">
                <h2 className="h5 mb-1">Equipos de TI</h2>
                <p className="text-secondary mb-0">
                    {/* Indica el cliente o solicita seleccionarlo. */}
                    {selectedClient
                        ? `Equipos de ${selectedClient.nombre}`
                        : 'Selecciona un cliente para ver sus equipos.'}
                </p>
            </div>

            <div className="card-body">
                {/* Avisos de carga y error, fuera del contenedor de la tabla. */}
                {loading && <div className="text-secondary mb-2">Cargando equipos…</div>}
                {error && <div className="alert alert-danger py-2">{error}</div>}

                {/* Contenedor exclusivo de la tabla: React no inserta nada junto a ella. */}
                <div>
                    <table
                        ref={tableRef}
                        className="table table-bordered table-hover align-middle"
                    />
                </div>
            </div>
        </section>
    )
}

export default EquipmentTable