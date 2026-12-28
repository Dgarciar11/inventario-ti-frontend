import { useEffect, useMemo, useState } from 'react'
import { getEquipmentModels, getEquipmentTypes } from '../../services/catalogService'
import { createEquipment, updateEquipment } from '../../services/equipmentService'

// Estados que acepta el backend, con su etiqueta.
const STATUS_OPTIONS = [
    { value: 'available', label: 'Disponible' },
    { value: 'assigned', label: 'Asignado' },
    { value: 'maintenance', label: 'En mantenimiento' },
    { value: 'retired', label: 'Retirado' },
]

// Convierte un equipo existente (o nada, si es nuevo) en los valores iniciales del formulario.
function buildInitialForm(equipment) {
    return {
        equipment_type_id: equipment?.equipment_type_id ?? '',
        brand_id: equipment?.brand_id ?? '',
        equipment_model_id: equipment?.equipment_model_id ?? '',
        asset_number: equipment?.asset_number ?? '',
        serial_number: equipment?.serial_number ?? '',
        status: equipment?.status ?? 'available',
        purchase_date: equipment?.purchase_date ?? '',
        warranty_expires_at: equipment?.warranty_expires_at ?? '',
        notes: equipment?.notes ?? '',
        parent_equipment_id: equipment?.parent_equipment_id ?? '',
    }
}

// Campo con etiqueta y mensaje de error.
function Field({ label, id, error, children, className = 'col-md-6' }) {
    return (
        <div className={className}>
            <label htmlFor={id} className="form-label">{label}</label>
            {children}
            {error && <div className="invalid-feedback d-block">{error}</div>}
        </div>
    )
}

// equipment = null crea un equipo; con un equipo lo edita.
// parentOptions = equipos principales del cliente, para conectar accesorios.
export default function EquipmentFormModal({ equipment, clientId, parentOptions, onClose, onSaved }) {
    const [form, setForm] = useState(() => buildInitialForm(equipment))
    const [catalog, setCatalog] = useState({ types: [], models: [] })
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [fieldErrors, setFieldErrors] = useState({})

    const isEditing = Boolean(equipment)

    // Carga los catálogos activos al abrir el modal.
    useEffect(() => {
        let ignore = false

        async function load() {
            try {
                const [typesResponse, modelsResponse] = await Promise.all([
                    getEquipmentTypes(),
                    getEquipmentModels(),
                ])

                if (!ignore) {
                    setCatalog({ types: typesResponse.data.data, models: modelsResponse.data.data })
                }
            } catch {
                if (!ignore) setError('No pudimos cargar los catálogos de equipos.')
            } finally {
                if (!ignore) setLoading(false)
            }
        }

        load()

        // Evitamos usar respuestas de una carga anterior.
        return () => {
            ignore = true
        }
    }, [])

    // Cerramos con la tecla Escape, salvo mientras se guarda.
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === 'Escape' && !saving) onClose()
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [onClose, saving])

    // Si el tipo del equipo se desactivó en el catálogo, se conserva para poder editarlo.
    const types = useMemo(() => {
        if (equipment && !catalog.types.some((t) => t.id === equipment.equipment_type_id)) {
            return [...catalog.types, {
                id: equipment.equipment_type_id,
                name: equipment.type,
                category: equipment.category,
            }]
        }
        return catalog.types
    }, [catalog.types, equipment])

    // Lo mismo para el modelo actual del equipo.
    const models = useMemo(() => {
        if (equipment && !catalog.models.some((m) => m.id === equipment.equipment_model_id)) {
            return [...catalog.models, {
                id: equipment.equipment_model_id,
                name: equipment.model,
                brand_id: equipment.brand_id,
                brand: equipment.brand,
                equipment_type_id: equipment.equipment_type_id,
            }]
        }
        return catalog.models
    }, [catalog.models, equipment])

    // Marcas que tienen modelos del tipo elegido.
    const brands = useMemo(() => {
        const found = new Map()

        models
            .filter((m) => String(m.equipment_type_id) === String(form.equipment_type_id))
            .forEach((m) => found.set(m.brand_id, m.brand))

        return [...found]
            .map(([id, name]) => ({ id, name }))
            .sort((a, b) => a.name.localeCompare(b.name))
    }, [models, form.equipment_type_id])

    // Modelos de la marca y el tipo elegidos.
    const modelOptions = useMemo(
        () => models.filter(
            (m) => String(m.equipment_type_id) === String(form.equipment_type_id)
                && String(m.brand_id) === String(form.brand_id),
        ),
        [models, form.equipment_type_id, form.brand_id],
    )

    // Solo los tipos de categoría accesorio pueden conectarse a un equipo principal.
    const selectedType = types.find((t) => String(t.id) === String(form.equipment_type_id))
    const isAccessory = selectedType?.category === 'accessory'

    // Un equipo no puede conectarse a sí mismo.
    const parents = parentOptions.filter((p) => p.id !== equipment?.id)

    // Actualiza un campo simple del formulario.
    function handleChange(event) {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    // Al cambiar el tipo se reinician la marca y el modelo.
    function handleTypeChange(event) {
        const value = event.target.value
        setForm((current) => ({ ...current, equipment_type_id: value, brand_id: '', equipment_model_id: '' }))
    }

    // Al cambiar la marca se reinicia el modelo.
    function handleBrandChange(event) {
        const value = event.target.value
        setForm((current) => ({ ...current, brand_id: value, equipment_model_id: '' }))
    }

    // Primer mensaje de error del backend para un campo.
    const fieldError = (name) => fieldErrors[name]?.[0]
    const inputClass = (name) => `form-control ${fieldError(name) ? 'is-invalid' : ''}`
    const selectClass = (name) => `form-select ${fieldError(name) ? 'is-invalid' : ''}`

    // Envía el formulario al backend; con errores 422 marca los campos.
    async function handleSubmit(event) {
        event.preventDefault()
        setSaving(true)
        setError('')
        setFieldErrors({})

        // Los campos vacíos se envían como null; el padre solo aplica a accesorios.
        const payload = {
            equipment_model_id: form.equipment_model_id ? Number(form.equipment_model_id) : null,
            asset_number: form.asset_number.trim(),
            serial_number: form.serial_number.trim() || null,
            status: form.status,
            purchase_date: form.purchase_date || null,
            warranty_expires_at: form.warranty_expires_at || null,
            notes: form.notes.trim() || null,
            parent_equipment_id: isAccessory && form.parent_equipment_id
                ? Number(form.parent_equipment_id)
                : null,
        }

        try {
            if (isEditing) {
                await updateEquipment(clientId, equipment.id, payload)
            } else {
                await createEquipment(clientId, payload)
            }

            onSaved?.()
            onClose()
        } catch (err) {
            const data = err.response?.data

            if (err.response?.status === 422 && data?.errors) {
                setFieldErrors(data.errors)
                setError('Revisa los campos marcados.')
            } else {
                setError(data?.message ?? 'No fue posible guardar el equipo. Intenta de nuevo.')
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            {/* Modal de Bootstrap controlado por React, sin depender de su JavaScript */}
            <div className="modal d-block" tabIndex="-1" role="dialog" aria-modal="true">
                <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                    <form className="modal-content" onSubmit={handleSubmit}>
                        {/* Encabezado con el título y botón para cerrar */}
                        <div className="modal-header">
                            <h2 className="modal-title h5">{isEditing ? 'Editar equipo' : 'Nuevo equipo'}</h2>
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

                            {loading ? (
                                <p className="text-secondary" role="status">Cargando catálogos...</p>
                            ) : (
                                <div className="row g-3">
                                    {/* Cascada: tipo, marca y modelo */}
                                    <Field label="Tipo de equipo *" id="equipment_type_id">
                                        <select
                                            id="equipment_type_id"
                                            className={selectClass('equipment_type_id')}
                                            value={form.equipment_type_id}
                                            onChange={handleTypeChange}
                                            required
                                            disabled={saving}
                                        >
                                            <option value="">Selecciona un tipo</option>
                                            {types.map((t) => (
                                                <option key={t.id} value={t.id}>{t.name}</option>
                                            ))}
                                        </select>
                                    </Field>

                                    <Field label="Marca *" id="brand_id">
                                        <select
                                            id="brand_id"
                                            className={selectClass('brand_id')}
                                            value={form.brand_id}
                                            onChange={handleBrandChange}
                                            required
                                            disabled={saving || !form.equipment_type_id}
                                        >
                                            <option value="">Selecciona una marca</option>
                                            {brands.map((b) => (
                                                <option key={b.id} value={b.id}>{b.name}</option>
                                            ))}
                                        </select>
                                    </Field>

                                    <Field label="Modelo *" id="equipment_model_id" error={fieldError('equipment_model_id')}>
                                        <select
                                            id="equipment_model_id"
                                            name="equipment_model_id"
                                            className={selectClass('equipment_model_id')}
                                            value={form.equipment_model_id}
                                            onChange={handleChange}
                                            required
                                            disabled={saving || !form.brand_id}
                                        >
                                            <option value="">Selecciona un modelo</option>
                                            {modelOptions.map((m) => (
                                                <option key={m.id} value={m.id}>{m.name}</option>
                                            ))}
                                        </select>
                                    </Field>

                                    {/* Identificación del equipo */}
                                    <Field label="N.º de activo *" id="asset_number" error={fieldError('asset_number')}>
                                        <input
                                            id="asset_number"
                                            name="asset_number"
                                            className={inputClass('asset_number')}
                                            value={form.asset_number}
                                            onChange={handleChange}
                                            maxLength={100}
                                            required
                                            disabled={saving}
                                        />
                                    </Field>

                                    <Field label="Serie" id="serial_number" error={fieldError('serial_number')}>
                                        <input
                                            id="serial_number"
                                            name="serial_number"
                                            className={inputClass('serial_number')}
                                            value={form.serial_number}
                                            onChange={handleChange}
                                            maxLength={100}
                                            disabled={saving}
                                        />
                                    </Field>

                                    <Field label="Estado" id="status" error={fieldError('status')}>
                                        <select
                                            id="status"
                                            name="status"
                                            className={selectClass('status')}
                                            value={form.status}
                                            onChange={handleChange}
                                            disabled={saving}
                                        >
                                            {STATUS_OPTIONS.map((s) => (
                                                <option key={s.value} value={s.value}>{s.label}</option>
                                            ))}
                                        </select>
                                    </Field>

                                    {/* Solo para accesorios: equipo principal al que se conectan */}
                                    {isAccessory && (
                                        <Field
                                            label="Conectado a (equipo principal)"
                                            id="parent_equipment_id"
                                            error={fieldError('parent_equipment_id')}
                                            className="col-12"
                                        >
                                            <select
                                                id="parent_equipment_id"
                                                name="parent_equipment_id"
                                                className={selectClass('parent_equipment_id')}
                                                value={form.parent_equipment_id}
                                                onChange={handleChange}
                                                disabled={saving}
                                            >
                                                <option value="">Sin conectar (en stock)</option>
                                                {parents.map((p) => (
                                                    <option key={p.id} value={p.id}>
                                                        {p.asset_number} · {p.type} {p.brand} {p.model}
                                                    </option>
                                                ))}
                                            </select>
                                        </Field>
                                    )}

                                    {/* Fechas y notas */}
                                    <Field label="Fecha de compra" id="purchase_date" error={fieldError('purchase_date')}>
                                        <input
                                            id="purchase_date"
                                            name="purchase_date"
                                            type="date"
                                            className={inputClass('purchase_date')}
                                            value={form.purchase_date}
                                            onChange={handleChange}
                                            disabled={saving}
                                        />
                                    </Field>

                                    <Field label="Garantía hasta" id="warranty_expires_at" error={fieldError('warranty_expires_at')}>
                                        <input
                                            id="warranty_expires_at"
                                            name="warranty_expires_at"
                                            type="date"
                                            className={inputClass('warranty_expires_at')}
                                            value={form.warranty_expires_at}
                                            onChange={handleChange}
                                            disabled={saving}
                                        />
                                    </Field>

                                    <Field label="Notas" id="notes" error={fieldError('notes')} className="col-12">
                                        <textarea
                                            id="notes"
                                            name="notes"
                                            rows={3}
                                            className={inputClass('notes')}
                                            value={form.notes}
                                            onChange={handleChange}
                                            maxLength={2000}
                                            disabled={saving}
                                        />
                                    </Field>
                                </div>
                            )}
                        </div>

                        {/* Acciones: cancelar o guardar */}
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