import { useEffect, useMemo, useState } from 'react'
import { getErrorMessage } from '../../utils/errors'
import { confirmAction, toast } from '../../utils/alerts'
import Swal from 'sweetalert2'
import CatalogTable from './CatalogTable'
import CatalogFormModal from './CatalogFormModal'
import { CATALOGS } from './catalogConfig'

// Lista vacía estable para el estado inicial.
const NO_ROWS = []

// Gestiona un catálogo: carga, filtro de inactivos, crear, editar y activar/desactivar.
export default function CatalogSection({ catalogKey }) {
    const config = CATALOGS[catalogKey]

    const [state, setState] = useState({ loading: true, data: NO_ROWS, error: '' })
    // Cambiar este número fuerza una nueva consulta (por ejemplo, tras guardar).
    const [reloadKey, setReloadKey] = useState(0)
    const [showInactive, setShowInactive] = useState(true)
    // null = modal cerrado; { item: null } = nuevo; { item } = edición.
    const [modal, setModal] = useState(null)

    // Carga todo el catálogo, incluidos los inactivos (el admin los necesita ver).
    useEffect(() => {
        // Evita aplicar una respuesta si el componente ya se desmontó.
        let ignore = false

        config.api.list({ include_inactive: 1 })
            .then((response) => {
                if (!ignore) setState({ loading: false, data: response.data.data, error: '' })
            })
            .catch((error) => {
                if (!ignore) setState({ loading: false, data: NO_ROWS, error: getErrorMessage(error) })
            })

        return () => {
            ignore = true
        }
    }, [config, reloadKey])

    // Filas visibles según el interruptor; se memoriza para no recargar la tabla en cada render.
    const rows = useMemo(
        () => (showInactive ? state.data : state.data.filter((row) => row.is_active)),
        [state.data, showInactive],
    )

    // Activa o desactiva una opción; al desactivar pide confirmación.
    async function handleToggle(row) {
        if (row.is_active) {
            const ok = await confirmAction(
                `¿Desactivar ${config.singular}?`,
                `"${row.name}" dejará de ofrecerse al registrar equipos. Los equipos que ya lo usan no se afectan.`,
                'Desactivar',
            )
            if (!ok) return
        }

        try {
            await config.api.toggle(row.id)
            toast('success', 'Estado actualizado')
            setReloadKey((key) => key + 1)
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'No se pudo completar', text: getErrorMessage(error) })
        }
    }

    // Decide qué hacer según el botón pulsado en la tabla.
    function handleAction(action, row) {
        if (action === 'edit') setModal({ item: row })
        if (action === 'toggle') handleToggle(row)
    }

    return (
        <>
            {/* Barra superior: interruptor de inactivos y botón para crear */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div className="form-check form-switch mb-0">
                    <input
                        id="show-inactive"
                        type="checkbox"
                        className="form-check-input"
                        checked={showInactive}
                        onChange={(event) => setShowInactive(event.target.checked)}
                    />
                    <label className="form-check-label" htmlFor="show-inactive">
                        Mostrar inactivos
                    </label>
                </div>

                <button type="button" className="btn btn-primary" onClick={() => setModal({ item: null })}>
                    Nuevo {config.singular}
                </button>
            </div>

            {state.loading && <p className="text-secondary" role="status">Cargando...</p>}
            {state.error && <div className="alert alert-danger" role="alert">{state.error}</div>}

            <CatalogTable rows={rows} columns={config.columns} onAction={handleAction} />

            {/* Modal de creación o edición; al guardar se vuelve a consultar la lista. */}
            {modal && (
                <CatalogFormModal
                    catalogKey={catalogKey}
                    item={modal.item}
                    onClose={() => setModal(null)}
                    onSaved={() => {
                        toast('success', 'Cambios guardados')
                        setReloadKey((key) => key + 1)
                    }}
                />
            )}
        </>
    )
}