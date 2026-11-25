import { useEffect, useRef } from 'react'
import $ from 'jquery'

import 'bootstrap-table/dist/bootstrap-table.min.js'

import { equipmentData } from '../data/equipment'

function EquipmentTable() {
    const tableRef = useRef(null)

    useEffect(() => {
        const $table = $(tableRef.current)

        $table.bootstrapTable({
        data: equipmentData,
        pagination: true,
        pageSize: 5,
        pageList: [5, 10, 20],
        search: true,
        showColumns: true,
        striped: true,
        hover: true,
        columns: [
            {
            field: 'code',
            title: 'Código',
            sortable: true,
            },
            {
            field: 'type',
            title: 'Tipo',
            sortable: true,
            },
            {
            field: 'brand',
            title: 'Marca',
            sortable: true,
            },
            {
            field: 'model',
            title: 'Modelo',
            sortable: true,
            },
            {
            field: 'serial',
            title: 'Serial',
            sortable: true,
            },
            {
            field: 'status',
            title: 'Estado',
            sortable: true,
            },
            {
            field: 'responsible',
            title: 'Responsable',
            sortable: true,
            },
        ],
        })

        return () => {
        $table.bootstrapTable('destroy')
        }
    }, [])

    return (
        <section className="card border-0 shadow-sm">
        <div className="card-header bg-white border-bottom-0 pt-4">
            <div>
            <h2 className="h5 mb-1">Equipos de TI</h2>
            <p className="text-secondary mb-0">
                Vista de prueba con datos locales.
            </p>
            </div>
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