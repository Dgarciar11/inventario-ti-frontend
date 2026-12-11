import { useEffect, useMemo, useRef } from 'react'
import $ from '../lib/bootstrapTable'
import 'bootstrap-table/dist/bootstrap-table.min.js'
import { equipmentData } from '../data/equipment'
import {useClientContext} from '../context/ClientContext';

function EquipmentTable() {
    const tableRef = useRef(null)
    // Obtiene el cliente seleccionado en la aplicación.
    const { selectedClient, selectedClientId } = useClientContext()

    // Filtra los equipos según el cliente activo.
    const clientEquipment = useMemo(() => {
        if (!selectedClientId) return []

        // Compara el identificador almacenado con el seleccionado.
        return equipmentData.filter(
            (item) => item.client_id === Number(selectedClientId),
        )
    }, [selectedClientId])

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
                { field: 'code', title: 'Código', sortable: true },
                { field: 'type', title: 'Tipo', sortable: true },
                { field: 'brand', title: 'Marca', sortable: true },
                { field: 'model', title: 'Modelo', sortable: true },
                { field: 'serial', title: 'Serial', sortable: true },
                { field: 'status', title: 'Estado', sortable: true },
                { field: 'responsible', title: 'Responsable', sortable: true },
            ],
        })

        // Destruye la tabla al desmontar el componente.
        return () => {
            $table.bootstrapTable('destroy')
        }
    }, [])

    // Recarga los datos cuando cambia el cliente.
    useEffect(() => {
        $(tableRef.current).bootstrapTable('load', clientEquipment)
    }, [clientEquipment])

    // Renderiza el encabezado y la tabla de equipos.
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
                <table
                    ref={tableRef}
                    className="table table-bordered table-hover align-middle"
                />
            </div>
        </section>
    )
}

export default EquipmentTable