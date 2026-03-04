import React, { useState, useEffect } from 'react';
import { proveedoresApi } from '../api/proveedores';
import { productosApi } from '../api/productos';

const Proveedores = () => {
  const [proveedores, setProveedores] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState({
    nombre: '',
    contacto: '',
    telefono: '',
    email: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [proveedoresRes, productosRes] = await Promise.all([
        proveedoresApi.getAll(),
        productosApi.getAll()
      ]);
      setProveedores(proveedoresRes.data);
      setProductos(productosRes.data);
    } catch (error) {
      console.error('Error cargando proveedores:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.nombre) {
      alert('El nombre es obligatorio');
      return;
    }

    try {
      if (editingId) {
        const res = await proveedoresApi.update(editingId, form);
        setProveedores(proveedores.map(p => p.id === editingId ? res.data : p));
      } else {
        const res = await proveedoresApi.create(form);
        setProveedores([...proveedores, res.data]);
      }
      
      resetForm();
    } catch (error) {
      alert(error.response?.data?.error || 'Error al guardar proveedor');
    }
  };

  const resetForm = () => {
    setForm({ nombre: '', contacto: '', telefono: '', email: '' });
    setShowForm(false);
    setEditingId(null);
  };

  const handleEdit = (proveedor) => {
    setForm({
      nombre: proveedor.nombre,
      contacto: proveedor.contacto || '',
      telefono: proveedor.telefono || '',
      email: proveedor.email || ''
    });
    setEditingId(proveedor.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const productosConProveedor = productos.filter(p => p.proveedorId === id);
    if (productosConProveedor.length > 0) {
      alert(`No se puede eliminar: ${productosConProveedor.length} productos usan este proveedor`);
      return;
    }

    if (!confirm('¿Eliminar este proveedor?')) return;
    
    try {
      await proveedoresApi.delete(id);
      setProveedores(proveedores.filter(p => p.id !== id));
    } catch (error) {
      alert('Error al eliminar proveedor');
    }
  };

  const contarProductos = (proveedorId) => {
    return productos.filter(p => p.proveedorId === proveedorId).length;
  };

  const proveedoresFiltrados = proveedores.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.contacto?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="proveedores">
      <div className="proveedores-header">
        <h1 className="proveedores-title">Proveedores</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancelar' : '+ Nuevo Proveedor'}
        </button>
      </div>

      {/* Barra de búsqueda */}
      <div className="proveedores-search">
        <input
          type="text"
          placeholder="Buscar proveedor por nombre, contacto o email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Formulario */}
      {showForm && (
        <form onSubmit={handleSubmit} className="proveedor-form">
          <h2 className="proveedor-form-title">
            {editingId ? 'Editar Proveedor' : 'Nuevo Proveedor'}
          </h2>

          <div className="proveedor-form-grid">
            <div className="proveedor-form-group">
              <label className="proveedor-form-label">Nombre *</label>
              <input
                type="text"
                value={form.nombre}
                onChange={e => setForm({...form, nombre: e.target.value})}
                className="proveedor-form-input"
                placeholder="Nombre de la empresa"
              />
            </div>

            <div className="proveedor-form-group">
              <label className="proveedor-form-label">Contacto</label>
              <input
                type="text"
                value={form.contacto}
                onChange={e => setForm({...form, contacto: e.target.value})}
                className="proveedor-form-input"
                placeholder="Persona de contacto"
              />
            </div>

            <div className="proveedor-form-group">
              <label className="proveedor-form-label">Teléfono</label>
              <input
                type="text"
                value={form.telefono}
                onChange={e => setForm({...form, telefono: e.target.value})}
                className="proveedor-form-input"
                placeholder="Número de teléfono"
              />
            </div>

            <div className="proveedor-form-group">
              <label className="proveedor-form-label">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                className="proveedor-form-input"
                placeholder="correo@ejemplo.com"
              />
            </div>
          </div>

          <div className="proveedor-form-actions">
            <button
              type="button"
              onClick={resetForm}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              {editingId ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      )}

      {/* Grid de proveedores */}
      <div className="proveedores-grid">
        {proveedoresFiltrados.length === 0 ? (
          <div className="text-center text-muted" style={{ gridColumn: '1/-1', padding: 'var(--spacing-2xl)' }}>
            No hay proveedores registrados
          </div>
        ) : (
          proveedoresFiltrados.map(p => (
            <div key={p.id} className="proveedor-card">
              <div className="proveedor-header">
                <h3 className="proveedor-nombre">{p.nombre}</h3>
                <div className="proveedor-actions">
                  <button
                    onClick={() => handleEdit(p)}
                    className="proveedor-btn proveedor-btn-edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="proveedor-btn proveedor-btn-delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <div className="proveedor-info">
                {p.contacto && (
                  <div className="proveedor-info-item">
                    <span className="proveedor-info-icon">👤</span>
                    <span>{p.contacto}</span>
                  </div>
                )}
                {p.telefono && (
                  <div className="proveedor-info-item">
                    <span className="proveedor-info-icon">📞</span>
                    <span>{p.telefono}</span>
                  </div>
                )}
                {p.email && (
                  <div className="proveedor-info-item">
                    <span className="proveedor-info-icon">📧</span>
                    <span>{p.email}</span>
                  </div>
                )}
              </div>

              <div className="proveedor-stats">
                <div className="proveedor-stat">
                  <div className="proveedor-stat-label">Productos</div>
                  <div className="proveedor-stat-value">{contarProductos(p.id)}</div>
                </div>
                <div className="proveedor-stat">
                  <div className="proveedor-stat-label">Estado</div>
                  <div className="proveedor-stat-value">✓ Activo</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Proveedores;