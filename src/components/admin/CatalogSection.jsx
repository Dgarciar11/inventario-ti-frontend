import { useMemo, useRef, useState } from 'react'
import Swal from 'sweetalert2'
import { getErrorMessage } from '../../utils/errors'
import { confirmAction, toast } from '../../utils/alerts'
import CatalogTable from './CatalogTable'
import CatalogFormModal from './CatalogFormModal'
import { CATALOGS } from './catalogConfig'


// Dirección base de la API.
const API_URL = import.meta.env.VITE_API_URL

// Gestiona un catálogo: tabla por URL, crear, editar y activar/desactivar.
export default function CatalogSection({ catalogKey, canDeactivate }) {
    const config = CATALOGS[catalogKey]

    // Las columnas se memorizan: si cambiaran en cada render, la tabla se recrearía.
    const columns = useMemo(() => config.columns(canDeactivate), [config, canDeactivate])
    const [showInactive, setShowInactive] = useState(true)
    const [error, setError] = useState('')
    // null = modal cerrado; { item: null } = nuevo; { item } = edición.
    const [modal, setModal] = useState(null)
    // La tabla deja aquí su función para recargar los datos.
    const refreshRef = useRef(null)

    // El interruptor cambia la URL: la tabla se recrea y muestra su cargador.
    const url = `${API_URL}${config.api.url}?include_inactive=${showInactive ? 1 : 0}`

    // Vuelve a consultar la tabla; con silent: false muestra el indicador de carga.
    const refresh = (options) => refreshRef.current?.(options)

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
            refresh()
        } catch (e) {
            Swal.fire({ icon: 'error', title: 'No se pudo completar', text: getErrorMessage(e) })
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

            {/* Error de carga con opción de reintentar */}
            {error && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
                    <span>{error}</span>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => refresh({ silent: false })}>
                        Reintentar
                    </button>
                </div>
            )}

            <CatalogTable
                url={url}
                columns={columns}
                refreshRef={refreshRef}
                onAction={handleAction}
                onError={setError}
            />

            {/* Modal de creación o edición; al guardar se vuelve a consultar la tabla. */}
            {modal && (
                <CatalogFormModal
                    catalogKey={catalogKey}
                    item={modal.item}
                    onClose={() => setModal(null)}
                    onSaved={() => {
                        toast('success', 'Cambios guardados')
                        refresh()
                    }}
                />
            )}
        </>
    )
}