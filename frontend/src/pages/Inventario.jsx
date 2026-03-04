import React, { useState, useEffect } from 'react';
import { productosApi } from '../api/productos';
import { categoriasApi } from '../api/categorias';
import { proveedoresApi } from '../api/proveedores';
import { formatCurrency } from '../utils/formatters';

const Inventario = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategoria, setFilterCategoria] = useState('');
  const [error, setError] = useState('');
  
  const [form, setForm] = useState({
    codigo: '',
    nombre: '',
    precio: '',
    stock: '',
    stock_minimo: 10,
    categoriaId: '',
    proveedorId: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [productosRes, categoriasRes, proveedoresRes] = await Promise.all([
        productosApi.getAll(),
        categoriasApi.getAll(),
        proveedoresApi.getAll()
      ]);
      setProductos(productosRes.data);
      setCategorias(categoriasRes.data);
      setProveedores(proveedoresRes.data);
    } catch (error) {
      console.error('Error cargando datos:', error);
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.codigo || !form.nombre || !form.precio) {
      setError('Código, nombre y precio son obligatorios');
      return;
    }

    try {
      if (editingId) {
        const res = await productosApi.update(editingId, form);
        setProductos(productos.map(p => p.id === editingId ? res.data : p));
      } else {
        const res = await productosApi.create(form);
        setProductos([...productos, res.data]);
      }
      
      resetForm();
    } catch (error) {
      setError(error.response?.data?.error || 'Error al guardar producto');
    }
  };

  const resetForm = () => {
    setForm({
      codigo: '',
      nombre: '',
      precio: '',
      stock: '',
      stock_minimo: 10,
      categoriaId: '',
      proveedorId: ''
    });
    setShowForm(false);
    setEditingId(null);
    setError('');
  };

  const handleEdit = (producto) => {
    setForm({
      codigo: producto.codigo,
      nombre: producto.nombre,
      precio: producto.precio,
      stock: producto.stock,
      stock_minimo: producto.stock_minimo,
      categoriaId: producto.categoriaId || '',
      proveedorId: producto.proveedorId || ''
    });
    setEditingId(producto.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este producto?')) return;
    
    try {
      await productosApi.delete(id);
      setProductos(productos.filter(p => p.id !== id));
    } catch (error) {
      alert('Error al eliminar producto');
    }
  };

  const getStockClass = (stock, minStock) => {
    if (stock < minStock) return 'inventario-stock-bajo';
    return 'inventario-stock-normal';
  };

  // Filtrar productos
  const productosFiltrados = productos.filter(p => {
    const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         p.codigo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategoria = !filterCategoria || p.categoriaId === parseInt(filterCategoria);
    return matchesSearch && matchesCategoria;
  });

  const totalProductos = productosFiltrados.length;
  const totalStock = productosFiltrados.reduce((sum, p) => sum + p.stock, 0);
  const valorTotal = productosFiltrados.reduce((sum, p) => sum + (p.precio * p.stock), 0);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="inventario">
      <div className="inventario-header">
        <h1 className="inventario-title">Inventario de Productos</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancelar' : '+ Nuevo Producto'}
        </button>
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="inventario-filters">
        <div className="inventario-search">
          <input
            type="text"
            placeholder="Buscar por código o nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          value={filterCategoria}
          onChange={(e) => setFilterCategoria(e.target.value)}
          className="inventario-filter-select"
        >
          <option value="">Todas las categorías</option>
          {categorias.map(c => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
      </div>

      {/* Estadísticas rápidas */}
      <div className="inventario-stats">
        <div className="inventario-stat">
          <div className="inventario-stat-label">Productos</div>
          <div className="inventario-stat-value">{totalProductos}</div>
        </div>
        <div className="inventario-stat">
          <div className="inventario-stat-label">Stock total</div>
          <div className="inventario-stat-value">{totalStock} unds</div>
        </div>
        <div className="inventario-stat">
          <div className="inventario-stat-label">Valor total</div>
          <div className="inventario-stat-value">{formatCurrency(valorTotal)}</div>
        </div>
      </div>

      {/* Formulario */}
      {showForm && (
        <form onSubmit={handleSubmit} className="inventario-form">
          <h2 className="inventario-form-title">
            {editingId ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
          
          {error && (
            <div className="inventario-form-error">
              {error}
            </div>
          )}

          <div className="inventario-form-grid">
            <div className="inventario-form-group">
              <label className="inventario-form-label">Código *</label>
              <input
                type="text"
                value={form.codigo}
                onChange={e => setForm({...form, codigo: e.target.value})}
                className="inventario-form-input"
                placeholder="Ej: MAR-001"
              />
            </div>

            <div className="inventario-form-group">
              <label className="inventario-form-label">Nombre *</label>
              <input
                type="text"
                value={form.nombre}
                onChange={e => setForm({...form, nombre: e.target.value})}
                className="inventario-form-input"
                placeholder="Ej: Martillo"
              />
            </div>

            <div className="inventario-form-group">
              <label className="inventario-form-label">Precio *</label>
              <input
                type="number"
                value={form.precio}
                onChange={e => setForm({...form, precio: e.target.value})}
                className="inventario-form-input"
                placeholder="0"
              />
            </div>

            <div className="inventario-form-group">
              <label className="inventario-form-label">Stock</label>
              <input
                type="number"
                value={form.stock}
                onChange={e => setForm({...form, stock: e.target.value})}
                className="inventario-form-input"
                placeholder="0"
              />
            </div>

            <div className="inventario-form-group">
              <label className="inventario-form-label">Stock Mínimo</label>
              <input
                type="number"
                value={form.stock_minimo}
                onChange={e => setForm({...form, stock_minimo: e.target.value})}
                className="inventario-form-input"
                placeholder="10"
              />
            </div>

            <div className="inventario-form-group">
              <label className="inventario-form-label">Categoría</label>
              <select
                value={form.categoriaId}
                onChange={e => setForm({...form, categoriaId: e.target.value})}
                className="inventario-form-select"
              >
                <option value="">Seleccionar categoría</option>
                {categorias.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>

            <div className="inventario-form-group">
              <label className="inventario-form-label">Proveedor</label>
              <select
                value={form.proveedorId}
                onChange={e => setForm({...form, proveedorId: e.target.value})}
                className="inventario-form-select"
              >
                <option value="">Seleccionar proveedor</option>
                {proveedores.map(p => (
                  <option key={p.id} value={p.id}>{p.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="inventario-form-actions">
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

      {/* Tabla de productos */}
      <div className="inventario-table">
        {productosFiltrados.length === 0 ? (
          <div className="inventario-empty">
            No hay productos registrados
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Stock</th>
                <th>Precio</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productosFiltrados.map(p => (
                <tr key={p.id}>
                  <td>{p.codigo}</td>
                  <td>{p.nombre}</td>
                  <td>{p.categoria?.nombre || '-'}</td>
                  <td>
                    <span className={`inventario-stock ${getStockClass(p.stock, p.stock_minimo)}`}>
                      {p.stock} {p.stock < p.stock_minimo && '(bajo)'}
                    </span>
                  </td>
                  <td>{formatCurrency(p.precio)}</td>
                  <td>
                    <div className="inventario-table-actions">
                      <button
                        onClick={() => handleEdit(p)}
                        className="inventario-table-btn inventario-table-btn-edit"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="inventario-table-btn inventario-table-btn-delete"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Inventario;