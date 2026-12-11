import { useEffect, useState } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout({
    user,
    activeView,
    onNavigate,
    onLogout,
    loggingOut,
    breadcrumb,
    children,
    }) {

        // Guarda si el menú lateral está visible.
        const [sidebarOpen, setSidebarOpen] = useState(false)

        useEffect(() => {
            if (!sidebarOpen) return

            function handleKeyDown(event){
                if(event.key === 'Escape') setSidebarOpen(false)
            }
            
            document.addEventListener('keydown', handleKeyDown)
            // Elimina el listener al cambiar o desmontar.
            return () => document.removeEventListener('keydown', handleKeyDown)
        },[sidebarOpen])

        // Navega a una vista y cierra el menú lateral.
        function handleNavigate(view){
            onNavigate(view)
            setSidebarOpen(false)
        }

        // Arma la estructura principal de la aplicación.
        return (
            <div className={`app-shell ${sidebarOpen ? 'is-sidebar-open' : ''}`}>
                <Sidebar user={user} activeView={activeView} onNavigate={handleNavigate} onClose={() => setSidebarOpen(false)} />

                <div className="app-main">
                    <Topbar
                        user={user}
                        onLogout={onLogout}
                        loggingOut={loggingOut}
                        breadcrumb={breadcrumb}
                        onToggleSidebar={() => setSidebarOpen((open) => !open)}
                    />
                    <main className="app-content">{children}</main>
                </div>
            </div>
        )
}