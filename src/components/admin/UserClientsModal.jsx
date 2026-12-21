import { useEffect, useState } from "react"
import {useClientContext} from "../../context/ClientContext"
import { getUserClients, updateUserClients } from "../../services/clientService"

export default function UserClientsModal({ user, onClose, onSaved}){
    // Como solo un administrador abre este modal, el contexto ya trae el catálogo completo.
    const {clients} = useClientContext()
    const [selectedIds, setSelectedIds] = useState([])
    const [loading, setloading] = useState(true)
    const [saving, setsaving] = useState(false)
    const [error, setError] = useState('')

    // Los administradores acceden a todo, así que su lista no se edita.
    const isAdminUser = user.rol === 'admin'

    // Cargamos las asignaciones actuales del usuario al abrir el modal.
    useEffect(()=>{
        let ignore = false

        async function load(){
            try{
                const response = await getUserClients(user.id)
                if (!ignore) setSelectedIds(response.data.data.client_ids)
            }catch{
                if(!ignore) setError('No pudimos cargar los clientes del usuario.')
            }finally{
                if(!ignore) setloading(false)
            }
        }

        load()

        // Evitamos usar respuestas de una carga anterior.
        return () => {
            ignore = true
        }
    }, [user.id])

    // Cerramos con la tecla Escape, salvo mientras se guarda.
    useEffect(()=>{
        function handleKeyDown(event){
            if(event.key === 'Escape' && !saving) onClose()
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener ('keydown', handleKeyDown)
    }, [onClose, saving])

    // Marca o desmarca un cliente en la lista seleccionada.
    function toggle(clientId){
        setSelectedIds((current) => 
            current.includes(clientId)
                ? current.filter((id)=> id !== clientId)
                : [...current, clientId],
            )
    }

    // Envía la lista al backend y cierra el modal si todo sale bien.
    async function handleSave(){
        setsaving()
        setError()

        try{
            await updateUserClients(user.id, selectedIds)
            onSaved?.()
            onClose()
        } catch{
            setError("No fue posible guardar los cambios. Intenta de nuevo.")
        }finally{
            setsaving(false)
        }
    }

    return (
        <>
            {/* Modal de Bootstrap controlado por React, sin depender de su JavaScript */}
            <div className="modal d-block" tabIndex="-1" role="dialog" aria-modal="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        {/* Encabezado con el nombre del usuario y botón para cerrar */}
                        <div className="modal-header">
                            <h2 className="modal-title h5">Clientes de {user.name}</h2>
                            <button
                                type="button"
                                className="btn-close"
                                aria-label="Cerrar"
                                onClick={onClose}
                                disabled={saving}
                            />
                        </div>

                        <div className="modal-body">
                            {/* Mensaje de error de carga o guardado */}
                            {error && <div className="alert alert-danger" role="alert">{error}</div>}

                            {/* Aviso para usuarios administradores */}
                            {isAdminUser && (
                                <p className="text-secondary small">
                                    Los administradores tienen acceso a todos los clientes, sin importar esta lista.
                                </p>
                            )}

                            {/* Lista de clientes con casillas de verificación */}
                            {loading ? (
                                <p className="text-secondary" role="status">Cargando clientes...</p>
                            ) : (
                                <div className="d-flex flex-column gap-2">
                                    {clients.map((client) => (
                                        <div className="form-check" key={client.id}>
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id={`client-${client.id}`}
                                                checked={selectedIds.includes(client.id)}
                                                onChange={() => toggle(client.id)}
                                                disabled={saving || isAdminUser}
                                            />
                                            <label className="form-check-label" htmlFor={`client-${client.id}`}>
                                                {client.nombre}
                                                <small className="text-secondary ms-2">
                                                    {client.numero_identificacion}
                                                </small>
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Acciones: cancelar o guardar */}
                        <div className="modal-footer">
                            <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handleSave}
                                disabled={saving || loading || isAdminUser}
                            >
                                {saving ? 'Guardando...' : 'Guardar'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Fondo oscuro detrás del modal */}
            <div className="modal-backdrop show" />
        </>
    )
}