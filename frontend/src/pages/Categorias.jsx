import React, { useState, useEffect } from 'react';
import { categoriasApi } from '../api/categorias';
import { productosApi } from '../api/productos';

const Categorias = () => {
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  
  const [form, setForm] = useState({
    nombre: '',
    descripcion: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [categoriasRes, productosRes] = await Promise.all([
        categoriasApi.getAll(),
        productosApi.getAll()
      ]);
      setCategorias(categoriasRes.data);
      setProductos(productosRes.data);
    } catch (error) {
      console.error('Error cargando categorías:', error);
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.nombre.trim()) {
      setError('El nombre es obligatorio');
      return;
    }

    try {
      if (editingId) {
        const res = await categoriasApi.update(editingId, form);
        setCategorias(categorias.map(c => c.id === editingId ? res.data : c));
      } else {
        const res = await categoriasApi.create(form);
        setCategorias([...categorias, res.data]);
      }
      
      resetForm();
    } catch (error) {
      setError(error.response?.data?.error || 'Error al guardar categoría');
    }
  };

  const resetForm = () => {
    setForm({ nombre: '', descripcion: '' });
    setShowForm(false);
    setEditingId(null);
    setError('');
  };

  const handleEdit = (categoria) => {
    setForm({
      nombre: categoria.nombre,
      descripcion: categoria.descripcion || ''
    });
    setEditingId(categoria.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const productosEnCategoria = productos.filter(p => p.categoriaId === id);
    
    if (productosEnCategoria.length > 0) {
      alert(`No se puede eliminar: ${productosEnCategoria.length} productos están usando esta categoría`);
      return;
    }

    if (!confirm('¿Estás seguro de eliminar esta categoría?')) return;
    
    try {
      await categoriasApi.delete(id);
      setCategorias(categorias.filter(c => c.id !== id));
    } catch (error) {
      alert('Error al eliminar categoría');
    }
  };

  const getProductosPorCategoria = (categoriaId) => {
    return productos.filter(p => p.categoriaId === categoriaId);
  };

  const calcularEstadisticas = (categoriaId) => {
    const productosCat = productos.filter(p => p.categoriaId === categoriaId);
    const totalProductos = productosCat.length;
    const stockTotal = productosCat.reduce((sum, p) => sum + p.stock, 0);
    const valorTotal = productosCat.reduce((sum, p) => sum + (p.precio * p.stock), 0);
    const stockBajo = productosCat.filter(p => p.stock < p.stock_minimo).length;
    
    return { totalProductos, stockTotal, valorTotal, stockBajo };
  };

  const categoriasFiltradas = categorias.filter(c =>
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalProductosGeneral = productos.length;

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="categorias">
      <div className="categorias-header">
        <h1 className="categorias-title">Categorías</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancelar' : '+ Nueva Categoría'}
        </button>
      </div>

      {/* Barra de búsqueda */}
      <div className="categorias-search">
        <input
          type="text"
          placeholder="Buscar categoría por nombre o descripción..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Formulario */}
      {showForm && (
        <form onSubmit={handleSubmit} className="categoria-form">
          <h2 className="categoria-form-title">
            {editingId ? 'Editar Categoría' : 'Nueva Categoría'}
          </h2>
          
          {error && (
            <div className="categoria-form-error">
              {error}
            </div>
          )}

          <div className="categoria-form-grid">
            <div className="categoria-form-group full-width">
              <label className="categoria-form-label">Nombre *</label>
              <input
                type="text"
                value={form.nombre}
                onChange={e => setForm({...form, nombre: e.target.value})}
                className="categoria-form-input"
                placeholder="Ej: Herramientas"
              />
            </div>

            <div className="categoria-form-group full-width">
              <label className="categoria-form-label">Descripción</label>
              <textarea
                value={form.descripcion}
                onChange={e => setForm({...form, descripcion: e.target.value})}
                className="categoria-form-textarea"
                placeholder="Descripción de la categoría..."
                rows="3"
              />
            </div>
          </div>

          <div className="categoria-form-actions">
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

      {/* Grid de categorías */}
      <div className="categorias-grid">
        {categoriasFiltradas.length === 0 ? (
          <div className="text-center text-muted" style={{ gridColumn: '1/-1', padding: 'var(--spacing-2xl)' }}>
            No hay categorías registradas
          </div>
        ) : (
          categoriasFiltradas.map(cat => {
            const productosCat = getProductosPorCategoria(cat.id);
            const stats = calcularEstadisticas(cat.id);
            const porcentajeOcupacion = totalProductosGeneral > 0 
              ? (stats.totalProductos / totalProductosGeneral) * 100 
              : 0;

            return (
              <div key={cat.id} className="categoria-card">
                <div className="categoria-header">
                  <h3>{cat.nombre}</h3>
                  {cat.descripcion && <p>{cat.descripcion}</p>}
                  <div className="categoria-actions">
                    <button
                      onClick={() => handleEdit(cat)}
                      className="categoria-btn categoria-btn-edit"
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="categoria-btn categoria-btn-delete"
                      title="Eliminar"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <div className="categoria-body">
                  <div className="categoria-stats">
                    <div className="categoria-stat">
                      <div className="categoria-stat-label">Productos</div>
                      <div className="categoria-stat-value">{stats.totalProductos}</div>
                    </div>
                    <div className="categoria-stat">
                      <div className="categoria-stat-label">Stock total</div>
                      <div className="categoria-stat-value">{stats.stockTotal}</div>
                    </div>
                    <div className="categoria-stat">
                      <div className="categoria-stat-label">Stock bajo</div>
                      <div className="categoria-stat-value">{stats.stockBajo}</div>
                    </div>
                    <div className="categoria-stat">
                      <div className="categoria-stat-label">Valor</div>
                      <div className="categoria-stat-value">
                        ${(stats.valorTotal / 1000).toFixed(0)}K
                      </div>
                    </div>
                  </div>

                  {/* Barra de progreso - Ocupación */}
                  <div className="categoria-progress">
                    <div className="categoria-progress-label">
                      <span>Ocupación</span>
                      <span>{porcentajeOcupacion.toFixed(1)}%</span>
                    </div>
                    <div className="categoria-progress-bar">
                      <div 
                        className="categoria-progress-fill"
                        style={{ width: `${porcentajeOcupacion}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Lista de productos */}
                  <div className="categoria-productos">
                    <div className="categoria-productos-title">
                      Productos en esta categoría:
                    </div>
                    <div className="categoria-productos-list">
                      {productosCat.length === 0 ? (
                        <div className="categoria-empty-productos">
                          No hay productos en esta categoría
                        </div>
                      ) : (
                        productosCat.slice(0, 5).map(p => (
                          <div key={p.id} className="categoria-producto-item">
                            <span className="categoria-producto-nombre">{p.nombre}</span>
                            <span className="categoria-producto-stock">Stock: {p.stock}</span>
                          </div>
                        ))
                      )}
                      {productosCat.length > 5 && (
                        <div className="text-xs text-center text-muted mt-2">
                          + {productosCat.length - 5} productos más
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Categorias;