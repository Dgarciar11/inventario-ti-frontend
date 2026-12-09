import { createContext, useContext, useMemo, useState } from "react";
import mockClients from '../mocks/clients';
import mockClientsUsers from '../mocks/clientUsers';

const ClientContext = createContext(null);

export function ClientProvider({children, currentUser}){

    const [selectedClientId, setSelectedClientId] = useState(null);

    const authorizeClients = useMemo(() => {
        if(!currentUser) return [];

        if(currentUser.rol === 'admin'){
            return mockClients
        }

        const authorizeIds = mockClientsUsers
            .filter((relation) => relation.user_id === currentUser.id)
            .map((relation) => relation.client_id);
        
        return mockClients.filter((client) =>
        authorizeIds.includes(client.id));
    }, [currentUser]);

    const selectedClient = useMemo(()=>
        authorizeClients.find(
            (client) => client.id === Number(selectedClientId)
        )|| null,
        [authorizeClients, selectedClientId]
    );

    const value = {
        clients: authorizeClients,
        selectedClient,
        selectedClientId,
        setSelectedClientId,
    };

    return(
        <ClientContext.Provider value={value}>
            {children}
        </ClientContext.Provider>
    );
}

export function useClientContext(){
    const context = useContext(ClientContext);

    if(!context){
        throw new Error(
            'useClientContext debe usarse dentro de ClientProvider'
        );
    }

    return context;
}