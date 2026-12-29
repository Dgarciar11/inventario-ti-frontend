import { useEffect, useState } from 'react'
import { brandsApi, typesApi } from '../../services/catalogService'
import { CATALOGS, CATEGORY_OPTIONS } from './catalogConfig'

// Campo con etiqueta y mensaje de error.
function Field({ label, id, error, children }) {
    return (
        <div className="mb-3">
            <label htmlFor={id} className="form-label">{label}</label>
            {children}
            {error && <div className="invalid-feedback d-block">{error}</div>}
        </div>
    )
}

// item = null crea una opción nueva; con un registro lo edita.
export default function CatalogFormModal({ catalogKey, item, onClose, onSaved }) {
    const config = CATALOGS[catalogKey]
    const isEditing = Boolean(item)
    // Solo los modelos necesitan las listas de marcas y tipos.
    const needsOptions = catalogKey === 'models'

    const [form, setForm] = useState(() => ({
        name: item?.name ?? '',
        category: item?.category ?? 'main',
        brand_id: item?.brand_id ?? '',
        equipment_type_id: item?.equipment_type_id ?? '',
    }))
    const [options, setOptions] = useState({ brands: [], types: [] })
    const [loading, setLoading] = useState(needsOptions)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [fieldErrors, setFieldErrors] = useState({})

    // Para los modelos, carga las marcas y tipos disponibles.
    useEffect(() => {
        if (!needsOptions) return

        let ignore = false

        async function load() {
            try {
                const [brands, types] = await Promise.all([
                    brandsApi.list({ include_inactive: 1 }),
                    typesApi.list({ include_inactive: 1 }),
                ])

                if (!ignore) setOptions({ brands: brands.data.data, types: types.data.data })
            } catch {
                if (!ignore) setError('No pudimos cargar las marcas y los tipos.')
            } finally {
                if (!ignore) setLoading(false)
            }
        }

        load()

        // Evitamos usar respuestas de una carga anterior.
        return () => {
            ignore = true
        }
    }, [needsOptions])

    // Cerramos con la tecla Escape, salvo mientras se guarda.
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === 'Escape' && !saving) onClose()
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [onClose, saving])

    // Opciones activas, más la que ya tiene el registro aunque se haya desactivado.
    const brandChoices = options.brands.filter((b) => b.is_active || b.id === item?.brand_id)
    const typeChoices = options.types.filter((t) => t.is_active || t.id === item?.equipment_type_id)

    // Actualiza un campo del formulario.
    function handleChange(event) {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const fieldError = (name) => fieldErrors[name]?.[0]
    const inputClass = (name) => `form-control ${fieldError(name) ? 'is-invalid' : ''}`
    const selectClass = (name) => `form-select ${fieldError(name) ? 'is-invalid' : ''}`

    // Envía el formulario al backend; con errores 422 marca los campos.
    async function handleSubmit(event) {
        event.preventDefault()
        setSaving(true)
        setError('')
        setFieldErrors({})

        // Cada catálogo envía solo los campos que le corresponden.
        const name = form.name.trim()
        const payload = {
            types: { name, category: form.category },
            brands: { name },
            models: {
                name,
                brand_id: form.brand_id ? Number(form.brand_id) : null,
                equipment_type_id: form.equipment_type_id ? Number(form.equipment_type_id) : null,
            },
        }[catalogKey]

        try {
            if (isEditing) {
                await config.api.update(item.id, payload)
            } else {
                await config.api.create(payload)
            }

            onSaved?.()
            onClose()
        } catch (err) {
            const data = err.response?.data

            if (err.response?.status === 422 && data?.errors) {
                setFieldErrors(data.errors)
                setError('Revisa los campos marcados.')
            } else {
                setError(data?.message ?? 'No fue posible guardar los cambios. Intenta de nuevo.')
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            {/* Modal de Bootstrap controlado por React, sin depender de su JavaScript */}
            <div className="modal d-block" tabIndex="-1" role="dialog" aria-modal="true">
                <div className="modal-dialog modal-dialog-centered">
                    <form className="modal-content" onSubmit={handleSubmit}>
                        <div className="modal-header">
                            <h2 className="modal-title h5">
                                {isEditing ? 'Editar' : 'Nuevo'} {config.singular}
                            </h2>
                            <button
                                type="button"
                                className="btn-close"
                                aria-label="Cerrar"
                                onClick={onClose}
                                disabled={saving}
                            />
                        </div>

                        <div className="modal-body">
                            {error && <div className="alert alert-danger" role="alert">{error}</div>}

                            {loading ? (
                                <p className="text-secondary" role="status">Cargando...</p>
                            ) : (
                                <>
                                    {/* Los modelos primero eligen marca y tipo */}
                                    {catalogKey === 'models' && (
                                        <>
                                            <Field label="Marca *" id="brand_id" error={fieldError('brand_id')}>
                                                <select
                                                    id="brand_id"
                                                    name="brand_id"
                                                    className={selectClass('brand_id')}
                                                    value={form.brand_id}
                                                    onChange={handleChange}
                                                    required
                                                    disabled={saving}
                                                >
                                                    <option value="">Selecciona una marca</option>
                                                    {brandChoices.map((b) => (
                                                        <option key={b.id} value={b.id}>
                                                            {b.name}{b.is_active ? '' : ' (inactiva)'}
                                                        </option>
                                                    ))}
                                                </select>
                                            </Field>

                                            <Field label="Tipo de equipo *" id="equipment_type_id" error={fieldError('equipment_type_id')}>
                                                <select
                                                    id="equipment_type_id"
                                                    name="equipment_type_id"
                                                    className={selectClass('equipment_type_id')}
                                                    value={form.equipment_type_id}
                                                    onChange={handleChange}
                                                    required
                                                    disabled={saving}
                                                >
                                                    <option value="">Selecciona un tipo</option>
                                                    {typeChoices.map((t) => (
                                                        <option key={t.id} value={t.id}>
                                                            {t.name}{t.is_active ? '' : ' (inactivo)'}
                                                        </option>
                                                    ))}
                                                </select>
                                            </Field>
                                        </>
                                    )}

                                    <Field label="Nombre *" id="name" error={fieldError('name')}>
                                        <input
                                            id="name"
                                            name="name"
                                            className={inputClass('name')}
                                            value={form.name}
                                            onChange={handleChange}
                                            maxLength={catalogKey === 'models' ? 150 : 100}
                                            required
                                            disabled={saving}
                                            autoFocus
                                        />
                                    </Field>

                                    {/* Solo los tipos tienen categoría */}
                                    {catalogKey === 'types' && (
                                        <Field label="Categoría *" id="category" error={fieldError('category')}>
                                            <select
                                                id="category"
                                                name="category"
                                                className={selectClass('category')}
                                                value={form.category}
                                                onChange={handleChange}
                                                disabled={saving}
                                            >
                                                {CATEGORY_OPTIONS.map((c) => (
                                                    <option key={c.value} value={c.value}>{c.label}</option>
                                                ))}
                                            </select>
                                            <div className="form-text">
                                                Un accesorio puede conectarse a un equipo principal.
                                            </div>
                                        </Field>
                                    )}
                                </>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>
                                Cancelar
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={saving || loading}>
                                {saving ? 'Guardando...' : 'Guardar'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Fondo oscuro detrás del modal */}
            <div className="modal-backdrop show" />
        </>
    )
}