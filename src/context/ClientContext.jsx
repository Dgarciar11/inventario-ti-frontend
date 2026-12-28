import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getClients } from '../services/clientService'

// Crea el contexto compartido de clientes.
const ClientContext = createContext(null)

// Comparte clientes y selección con los componentes hijos.
export function ClientProvider({ children, currentUser }) {
    // Guarda la lista, selección y estado de carga.
    const [clients, setClients] = useState([])
    const [selectedClientId, setSelectedClientIdState] = useState(null)
    const [loadingClients, setLoadingClients] = useState(true)
    const [clientsError, setClientsError] = useState('')

    // Consulta los clientes cuando existe un usuario.
    useEffect(() => {
        if (!currentUser) return

        // Evita actualizar estado después de desmontar.
        let ignore = false

        // Carga clientes y conserva una selección válida.
        async function loadClients() {
            setLoadingClients(true)
            setClientsError('')

            try {
                const response = await getClients()
                const list = response.data.data

                if (ignore) return

                setClients(list)
                // Conserva la selección actual o elige el único cliente.
                setSelectedClientIdState((current) => {
                    if (list.some((client) => client.id === current)) return current
                    return list.length === 1 ? list[0].id : null
                })
            } catch {
                if (ignore) return

                // Limpia clientes y muestra el error de carga.
                setClients([])
                setSelectedClientIdState(null)
                setClientsError('No pudimos cargar tus clientes. Recarga la página e intenta de nuevo.')
            } finally {
                if (!ignore) setLoadingClients(false)
            }
        }

        loadClients()

        // Marca la solicitud como obsoleta al salir.
        return () => {
            ignore = true
        }
    }, [currentUser?.id])

    // Convierte el identificador recibido a número.
    const setSelectedClientId = useCallback((id) => {
        setSelectedClientIdState(id === '' || id == null ? null : Number(id))
    }, [])

    // Busca el objeto correspondiente al identificador activo.
    const selectedClient = useMemo(
        () => clients.find((client) => client.id === selectedClientId) || null,
        [clients, selectedClientId],
    )

    // Agrupa los valores disponibles para consumidores.
    const value = {
        clients,
        selectedClient,
        selectedClientId,
        setSelectedClientId,
        loadingClients,
        clientsError,
        currentUser,
    }

    // Entrega el valor del contexto a los componentes hijos.
    return <ClientContext.Provider value={value}>{children}</ClientContext.Provider>
}

// Permite leer el contexto desde otros componentes.
export function useClientContext() {
    const context = useContext(ClientContext)

    // Evita usar el contexto fuera de su proveedor.
    if (!context) {
        throw new Error('useClientContext debe usarse dentro de ClientProvider')
    }

    return context
}