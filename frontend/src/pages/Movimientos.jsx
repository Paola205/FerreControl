import React, { useState, useEffect } from 'react';
import { movimientosApi } from '../api/movimientos';
import { productosApi } from '../api/productos';
import { formatDate, formatShortDate } from '../utils/formatters';

const Movimientos = () => {
  const [movimientos, setMovimientos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filtros, setFiltros] = useState({
    tipo: 'todos',
    producto: '',
    fechaInicio: '',
    fechaFin: ''
  });
  
  const [form, setForm] = useState({
    tipo: 'entrada',
    cantidad: '',
    nota: '',
    productoId: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [movimientosRes, productosRes] = await Promise.all([
        movimientosApi.getAll(),
        productosApi.getAll()
      ]);
      setMovimientos(movimientosRes.data);
      setProductos(productosRes.data);
    } catch (error) {
      console.error('Error cargando movimientos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.cantidad || !form.productoId) {
      alert('Cantidad y producto son obligatorios');
      return;
    }

    const producto = productos.find(p => p.id === parseInt(form.productoId));
    
    if (form.tipo === 'salida' && producto.stock < parseInt(form.cantidad)) {
      alert(`Stock insuficiente. Solo hay ${producto.stock} unidades disponibles`);
      return;
    }

    try {
      const res = await movimientosApi.create({
        ...form,
        cantidad: parseInt(form.cantidad)
      });
      
      setMovimientos([res.data, ...movimientos]);
      
      // Actualizar stock del producto
      const productosRes = await productosApi.getAll();
      setProductos(productosRes.data);
      
      // Resetear formulario
      setForm({ tipo: 'entrada', cantidad: '', nota: '', productoId: '' });
      setShowForm(false);
    } catch (error) {
      alert(error.response?.data?.error || 'Error al registrar movimiento');
    }
  };

  const getStockActual = (productoId) => {
    const producto = productos.find(p => p.id === productoId);
    return producto?.stock || 0;
  };

  // Filtrar movimientos
  const movimientosFiltrados = movimientos.filter(m => {
    if (filtros.tipo !== 'todos' && m.tipo !== filtros.tipo) return false;
    
    if (filtros.producto && !m.producto?.nombre.toLowerCase().includes(filtros.producto.toLowerCase())) {
      return false;
    }
    
    if (filtros.fechaInicio && new Date(m.createdAt) < new Date(filtros.fechaInicio)) {
      return false;
    }
    
    if (filtros.fechaFin && new Date(m.createdAt) > new Date(filtros.fechaFin)) {
      return false;
    }
    
    return true;
  });

  // Calcular estadísticas
  const totalEntradas = movimientosFiltrados.filter(m => m.tipo === 'entrada').length;
  const totalSalidas = movimientosFiltrados.filter(m => m.tipo === 'salida').length;
  const cantidadEntradas = movimientosFiltrados
    .filter(m => m.tipo === 'entrada')
    .reduce((sum, m) => sum + m.cantidad, 0);
  const cantidadSalidas = movimientosFiltrados
    .filter(m => m.tipo === 'salida')
    .reduce((sum, m) => sum + m.cantidad, 0);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="movimientos">
      <div className="movimientos-header">
        <h1 className="movimientos-title">Movimientos de Inventario</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancelar' : '+ Nuevo Movimiento'}
        </button>
      </div>

      {/* Barra de filtros */}
      <div className="movimientos-filters">
        <div className="movimientos-filter-group">
          <label className="movimientos-filter-label">Tipo</label>
          <select
            value={filtros.tipo}
            onChange={(e) => setFiltros({...filtros, tipo: e.target.value})}
            className="movimientos-filter-select"
          >
            <option value="todos">Todos</option>
            <option value="entrada">Solo entradas</option>
            <option value="salida">Solo salidas</option>
          </select>
        </div>

        <div className="movimientos-filter-group">
          <label className="movimientos-filter-label">Producto</label>
          <input
            type="text"
            value={filtros.producto}
            onChange={(e) => setFiltros({...filtros, producto: e.target.value})}
            placeholder="Buscar producto..."
            className="movimientos-filter-input"
          />
        </div>

        <div className="movimientos-filter-group">
          <label className="movimientos-filter-label">Fecha inicio</label>
          <input
            type="date"
            value={filtros.fechaInicio}
            onChange={(e) => setFiltros({...filtros, fechaInicio: e.target.value})}
            className="movimientos-filter-input"
          />
        </div>

        <div className="movimientos-filter-group">
          <label className="movimientos-filter-label">Fecha fin</label>
          <input
            type="date"
            value={filtros.fechaFin}
            onChange={(e) => setFiltros({...filtros, fechaFin: e.target.value})}
            className="movimientos-filter-input"
          />
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <div className="movimientos-stats">
        <div className="movimientos-stat">
          <div className="movimientos-stat-label">Total movimientos</div>
          <div className="movimientos-stat-value">{movimientosFiltrados.length}</div>
        </div>
        <div className="movimientos-stat">
          <div className="movimientos-stat-label">Entradas</div>
          <div className="movimientos-stat-value entradas">{totalEntradas}</div>
        </div>
        <div className="movimientos-stat">
          <div className="movimientos-stat-label">Salidas</div>
          <div className="movimientos-stat-value salidas">{totalSalidas}</div>
        </div>
        <div className="movimientos-stat">
          <div className="movimientos-stat-label">Unidades movidas</div>
          <div className="movimientos-stat-value">{cantidadEntradas + cantidadSalidas}</div>
        </div>
      </div>

      {/* Formulario de nuevo movimiento */}
      {showForm && (
        <form onSubmit={handleSubmit} className="movimientos-form">
          <h2 className="movimientos-form-title">Registrar Nuevo Movimiento</h2>

          <div className="movimientos-form-grid">
            <div className="movimientos-form-group">
              <label className="movimientos-form-label">Producto *</label>
              <select
                value={form.productoId}
                onChange={e => setForm({...form, productoId: parseInt(e.target.value)})}
                className="movimientos-form-select"
                required
              >
                <option value="">Seleccionar producto</option>
                {productos.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.codigo} - {p.nombre} (Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>

            <div className="movimientos-form-group">
              <label className="movimientos-form-label">Tipo *</label>
              <select
                value={form.tipo}
                onChange={e => setForm({...form, tipo: e.target.value})}
                className="movimientos-form-select"
              >
                <option value="entrada">Entrada</option>
                <option value="salida">Salida</option>
              </select>
            </div>

            <div className="movimientos-form-group">
              <label className="movimientos-form-label">Cantidad *</label>
              <input
                type="number"
                value={form.cantidad}
                onChange={e => setForm({...form, cantidad: e.target.value})}
                className="movimientos-form-input"
                placeholder="0"
                min="1"
                required
              />
            </div>

            <div className="movimientos-form-group">
              <label className="movimientos-form-label">Nota</label>
              <input
                type="text"
                value={form.nota}
                onChange={e => setForm({...form, nota: e.target.value})}
                className="movimientos-form-input"
                placeholder="Ej: Compra a proveedor"
              />
            </div>
          </div>

          {form.productoId && (
            <div className="movimientos-form-info">
              <span>📦 Stock actual del producto: <strong>{getStockActual(form.productoId)}</strong> unidades</span>
            </div>
          )}

          <div className="movimientos-form-actions">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm({ tipo: 'entrada', cantidad: '', nota: '', productoId: '' });
              }}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              Registrar Movimiento
            </button>
          </div>
        </form>
      )}

      {/* Tabla de movimientos */}
      <div className="movimientos-table">
        {movimientosFiltrados.length === 0 ? (
          <div className="movimientos-empty">
            No hay movimientos que coincidan con los filtros
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Producto</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Stock después</th>
                <th>Nota</th>
              </tr>
            </thead>
            <tbody>
              {movimientosFiltrados.map(m => (
                <tr key={m.id}>
                  <td>{formatDate(m.createdAt)}</td>
                  <td>
                    <div className="font-medium">{m.producto?.nombre}</div>
                    <div className="text-xs text-muted">{m.producto?.codigo}</div>
                  </td>
                  <td>
                    <span className={`movimiento-badge ${m.tipo === 'entrada' ? 'movimiento-badge-entrada' : 'movimiento-badge-salida'}`}>
                      {m.tipo === 'entrada' ? 'ENTRADA' : 'SALIDA'}
                    </span>
                  </td>
                  <td>
                    <span className={`movimiento-cantidad ${m.tipo}`}>
                      {m.cantidad}
                    </span>
                  </td>
                  <td>{m.producto?.stock} unds</td>
                  <td className="movimiento-nota" title={m.nota}>
                    {m.nota || '-'}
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

export default Movimientos;