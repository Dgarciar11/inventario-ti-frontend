import { useEffect, useRef, useState } from 'react'
import Swal from 'sweetalert2'
import $ from '../../lib/bootstrapTable'
import AddUserModal from './AddUserModal'
// Modal para elegir a qué clientes tiene acceso un usuario.
import UserClientsModal from './UserClientsModal'
import { ROLES } from '../../constants/roles'
import { getErrorMessage } from '../../utils/errors'
import * as adminUsers from '../../services/adminUserService'

// La tabla pide los usuarios directamente a esta URL.
const USERS_URL = `${import.meta.env.VITE_API_URL}/api/users`

// Aviso corto en la esquina superior derecha.
const toast = (icon, title) =>
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon,
        title,
        showConfirmButton: false,
        timer: 2500,
    })

// Diálogo de confirmación; devuelve true si el usuario acepta.
const confirmAction = async (title, text, confirmButtonText) => {
    const result = await Swal.fire({
        title,
        text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText,
        cancelButtonText: 'Cancelar',
    })

    return result.isConfirmed
}

// Los nombres vienen de LDAP: se escapan antes de armar HTML.
const escapeHtml = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')

// Fecha legible en formato colombiano; guion largo si no hay valor.
const formatDate = (value) =>
    value ? new Date(value).toLocaleString('es-CO') : '—'

export default function UsersAdminPanel({ currentUser }) {
    const containerRef = useRef(null)
    const tableRef = useRef(null)
    const currentUserRef = useRef(currentUser)
    const [error, setError] = useState('')
    const [showAdd, setShowAdd] = useState(false)
    // Usuario cuyos clientes se están editando; null = modal cerrado.
    const [clientsUser, setClientsUser] = useState(null)

    // Los formatters leen siempre el usuario actual más reciente.
    useEffect(() => {
        currentUserRef.current = currentUser
    }, [currentUser])

    // Vuelve a pedir los datos a la URL, sin mostrar el indicador de carga.
    const refreshTable = () =>
        tableRef.current?.bootstrapTable('refresh', { silent: true })

    useEffect(() => {
        const container = containerRef.current
        // Crea la tabla fuera del control directo de React.
        const $table = $('<table></table>').appendTo(container)
        tableRef.current = $table

        // Busca un usuario dentro de los datos cargados.
        const findUser = (id) =>
        $table.bootstrapTable('getData').find((user) => user.id === id)

        // Ejecuta la acción, avisa el resultado y recarga la tabla.
        const runAction = async (element, action, successMessage) => {
        element.disabled = true

        try {
            await action()
            toast('success', successMessage)
        } catch (e) {
            Swal.fire({
            icon: 'error',
            title: 'No se pudo completar',
            text: getErrorMessage(e),
            })
        } finally {
            $table.bootstrapTable('refresh', { silent: true })
        }
        }

        // Cambio de rol desde el selector de cada fila.
        $table.on('change', 'select[data-action="role"]', (event) => {
        const element = event.currentTarget
        const user = findUser(Number(element.dataset.id))
        const rol = element.value

        if (user) {
            runAction(element, () => adminUsers.updateUserRole(user.id, rol), 'Rol actualizado')
        }
        })

        // Botones de clientes, activar, desactivar y eliminar.
        $table.on('click', 'button[data-action]', async (event) => {
        const element = event.currentTarget
        const user = findUser(Number(element.dataset.id))
        if (!user) return

        const action = element.dataset.action

        // Abre el modal de clientes con la fila seleccionada.
        if (action === 'clients') {
            setClientsUser(user)
            return
        }

        if (action === 'activate') {
            runAction(element, () => adminUsers.activateUser(user.id), 'Usuario activado')
            return
        }

        if (action === 'deactivate') {
            const ok = await confirmAction(
            '¿Desactivar usuario?',
            `${user.name} no podrá usar el sistema hasta que lo actives de nuevo.`,
            'Desactivar'
            )
            if (ok) {
            runAction(element, () => adminUsers.deactivateUser(user.id), 'Usuario desactivado')
            }
            return
        }

        if (action === 'delete') {
            const ok = await confirmAction(
            '¿Eliminar usuario?',
            `${user.name} dejará de aparecer en la lista. Podrás volver a agregarlo después.`,
            'Eliminar'
            )
            if (ok) {
            runAction(element, () => adminUsers.deleteUser(user.id), 'Usuario eliminado')
            }
        }
        })

        $table.bootstrapTable({
        // Carga de datos por URL, con la sesión (cookies) del navegador.
        url: USERS_URL,
        method: 'get',
        ajaxOptions: {
            xhrFields: { withCredentials: true },
            headers: { Accept: 'application/json' },
        },
        // AJUSTAR: la API responde { ..., data: [usuarios] }.
        responseHandler: (response) => response.data,

        locale: 'es-CO',
        theme: 'bootstrap5',
        classes: 'table table-hover align-middle',
        search: true,
        showRefresh: true,
        pagination: true,
        pageSize: 10,
        pageList: [10, 25, 50],

        columns: [
            {
            field: 'name',
            title: 'Nombre',
            sortable: true,
            formatter: (value, row) =>
                escapeHtml(value) +
                (row.id === currentUserRef.current.id
                ? ' <span class="badge ms-1" style="background-color: var(--app-color-primary-soft); color: var(--app-color-primary);">Tú</span>'
                : ''),
            },
            {
            field: 'ldap_username',
            title: 'Usuario',
            sortable: true,
            formatter: (value) => escapeHtml(value),
            },
            {
            field: 'email',
            title: 'Correo',
            sortable: true,
            formatter: (value) => (value ? escapeHtml(value) : '—'),
            },
            {
            field: 'rol',
            title: 'Rol',
            sortable: true,
            formatter: (value, row) => {
                const isSelf = row.id === currentUserRef.current.id
                const empty = value ? '' : '<option value="" selected>Sin rol</option>'
                const options = ROLES.map(
                (role) =>
                    `<option value="${role.value}"${role.value === value ? ' selected' : ''}>${role.label}</option>`
                ).join('')

                return `<select class="form-select form-select-sm" data-action="role" data-id="${row.id}"${isSelf ? ' disabled' : ''}>${empty}${options}</select>`
            },
            },
            {
            field: 'is_active',
            title: 'Estado',
            sortable: true,
            formatter: (value) =>
                value
                ? '<span class="badge text-bg-success">Activo</span>'
                : '<span class="badge text-bg-secondary">Inactivo</span>',
            },
            {
            field: 'last_login_at',
            title: 'Último acceso',
            sortable: true,
            formatter: (value) => formatDate(value),
            },
            {
            field: 'actions',
            title: 'Acciones',
            align: 'right',
            switchable: false,
            searchable: false,
            formatter: (value, row) => {
                // Sobre la fila propia se bloquean activar, desactivar y eliminar.
                const disabled = row.id === currentUserRef.current.id ? ' disabled' : ''

                // Botón para administrar los clientes del usuario (no se bloquea en la fila propia).
                const clientsButton = `<button class="btn btn-sm btn-outline-primary me-2" data-action="clients" data-id="${row.id}">Clientes</button>`

                const toggle = row.is_active
                ? `<button class="btn btn-sm btn-outline-secondary me-2" data-action="deactivate" data-id="${row.id}"${disabled}>Desactivar</button>`
                : `<button class="btn btn-sm btn-outline-secondary me-2" data-action="activate" data-id="${row.id}"${disabled}>Activar</button>`

                return `${clientsButton}${toggle}<button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${row.id}"${disabled}>Eliminar</button>`
            },
            },
        ],

        onLoadSuccess: () => setError(''),
        onLoadError: (status, jqXHR) => {
            if (status === 401) {
            setError('Tu sesión expiró. Inicia sesión de nuevo.')
            } else if (status === 403) {
            setError('No tienes permisos para ver esta sección.')
            } else {
            setError(jqXHR?.responseJSON?.message ?? 'No fue posible cargar los usuarios.')
            }
        },
        })

        // Al desmontar se destruye el plugin y se limpia el contenedor.
        return () => {
        $table.off()
        $table.bootstrapTable('destroy')
        tableRef.current = null
        container.innerHTML = ''
        }
    }, [])

    return (
        <section className="container py-4">
        {/* Encabezado con el botón para agregar usuarios */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 className="h4 mb-0">Administración de usuarios</h2>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            Agregar usuario
            </button>
        </div>

        {/* Error de carga con opción de reintentar */}
        {error && (
            <div className="alert alert-danger d-flex justify-content-between align-items-center">
            <span>{error}</span>
            <button className="btn btn-sm btn-outline-danger" onClick={refreshTable}>
                Reintentar
            </button>
            </div>
        )}

        {/* React no controla lo que hay dentro: lo maneja Bootstrap Table. */}
        <div ref={containerRef} />

        <AddUserModal
            show={showAdd}
            onClose={() => setShowAdd(false)}
            onCreated={refreshTable}
        />

        {/* Solo se monta cuando hay un usuario seleccionado. */}
        {clientsUser && (
            <UserClientsModal
            user={clientsUser}
            onClose={() => setClientsUser(null)}
            onSaved={() => toast('success', 'Clientes actualizados')}
            />
        )}
        </section>
    )
}