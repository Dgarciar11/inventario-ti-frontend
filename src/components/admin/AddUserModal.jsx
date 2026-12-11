import { useEffect, useState } from 'react'
import Swal from 'sweetalert2'
import { ROLES } from '../../constants/roles'
import { getErrorMessage } from '../../utils/errors'
import { createUser, searchDirectory } from '../../services/adminUserService'

const MIN_CHARS = 3

export default function AddUserModal({ show, onClose, onCreated }) {
    // Guarda los datos del buscador y el usuario seleccionado.
    const [query, setQuery] = useState('')
    const [rol, setRol] = useState('consulta')
    const [results, setResults] = useState([])
    const [searching, setSearching] = useState(false)
    const [error, setError] = useState('')
    const [savingUsername, setSavingUsername] = useState(null)

    // Limpia el formulario cada vez que se cierra el modal.
    useEffect(() => {
        if (!show) {
        setQuery('')
        setRol('consulta')
        setResults([])
        setError('')
        }
    }, [show])

    // Busca en LDAP 400 ms después de la última tecla.
    useEffect(() => {
        if (!show) return

        const term = query.trim()

        if (term.length < MIN_CHARS) {
        setResults([])
        setError('')
        return
        }

        let cancelled = false

        const timer = setTimeout(async () => {
        setSearching(true)
        setError('')

        try {
            const found = await searchDirectory(term)
            if (!cancelled) setResults(found)
        } catch (e) {
            if (!cancelled) setError(getErrorMessage(e))
        } finally {
            if (!cancelled) setSearching(false)
        }
        }, 400)

        // Si el usuario sigue escribiendo, se descarta la búsqueda anterior.
        return () => {
        cancelled = true
        clearTimeout(timer)
        }
    }, [query, show])

    const addPerson = async (person) => {
        // Registra qué usuario se está agregando.
        setSavingUsername(person.username)
        setError('')

        try {
        await createUser(person.username, rol)

        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: `${person.name} fue agregado`,
            showConfirmButton: false,
            timer: 2500,
        })

        // Lo marcamos como registrado sin repetir la búsqueda.
        setResults((current) =>
            current.map((item) =>
            item.username === person.username ? { ...item, registered: true } : item
            )
        )
        onCreated()
        } catch (e) {
        setError(getErrorMessage(e))
        } finally {
        setSavingUsername(null)
        }
    }

    if (!show) return null

    return (
        <>
        <div className="modal d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
                <div className="modal-header">
                <h5 className="modal-title">Agregar usuario</h5>
                <button type="button" className="btn-close" aria-label="Cerrar" onClick={onClose} />
                </div>

                <div className="modal-body">
                <div className="row g-2 mb-3">
                    <div className="col-md-8">
                    <input
                        type="search"
                        className="form-control"
                        placeholder="Buscar por nombre, usuario o correo (mínimo 3 letras)"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        autoFocus
                    />
                    </div>
                    <div className="col-md-4">
                    <select
                        className="form-select"
                        value={rol}
                        onChange={(e) => setRol(e.target.value)}
                        aria-label="Rol inicial"
                    >
                        {ROLES.map((role) => (
                        <option key={role.value} value={role.value}>
                            {role.label}
                        </option>
                        ))}
                    </select>
                    </div>
                </div>

                {error && <div className="alert alert-danger py-2">{error}</div>}

                {searching && (
                    <div className="text-center py-3">
                    <div className="spinner-border spinner-border-sm" role="status" />
                    </div>
                )}

                {!searching && query.trim().length >= MIN_CHARS && results.length === 0 && !error && (
                    <p className="text-muted text-center my-3">No se encontraron coincidencias.</p>
                )}

                <ul className="list-group">
                    {results.map((person) => (
                    <li
                        key={person.username}
                        className="list-group-item d-flex justify-content-between align-items-center"
                    >
                        <div>
                        <div className="fw-semibold">{person.name}</div>
                        <small className="text-muted">
                            {person.username}
                            {person.email ? ` · ${person.email}` : ''}
                        </small>
                        </div>

                        {person.registered ? (
                        <span className="badge text-bg-secondary">Ya registrado</span>
                        ) : (
                        <button
                            className="btn btn-sm btn-primary"
                            disabled={savingUsername === person.username}
                            onClick={() => addPerson(person)}
                        >
                            {savingUsername === person.username ? 'Agregando…' : 'Agregar'}
                        </button>
                        )}
                    </li>
                    ))}
                </ul>
                </div>

                <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={onClose}>
                    Cerrar
                </button>
                </div>
            </div>
            </div>
        </div>
        <div className="modal-backdrop show" />
        </>
    )
    }