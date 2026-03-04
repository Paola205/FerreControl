import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area 
} from 'recharts';
import { productosApi } from '../api/productos';
import { proveedoresApi } from '../api/proveedores';
import { movimientosApi } from '../api/movimientos';
import { categoriasApi } from '../api/categorias';
import { formatCurrency } from '../utils/formatters';

const Dashboard = () => {
  const [data, setData] = useState({
    productos: [],
    proveedores: [],
    movimientos: [],
    categorias: []
  });
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState('semana');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [productosRes, proveedoresRes, movimientosRes, categoriasRes] = await Promise.all([
        productosApi.getAll(),
        proveedoresApi.getAll(),
        movimientosApi.getAll(),
        categoriasApi.getAll()
      ]);
      
      setData({
        productos: productosRes.data,
        proveedores: proveedoresRes.data,
        movimientos: movimientosRes.data,
        categorias: categoriasRes.data
      });
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  // Preparar datos para gráficos
  const prepararDatosCategorias = () => {
    return data.categorias.map(cat => {
      const productosCat = data.productos.filter(p => p.categoriaId === cat.id);
      const totalValor = productosCat.reduce((sum, p) => sum + (p.precio * p.stock), 0);
      return {
        name: cat.nombre,
        value: totalValor,
        productos: productosCat.length,
        stock: productosCat.reduce((sum, p) => sum + p.stock, 0)
      };
    }).filter(cat => cat.value > 0);
  };

  const prepararDatosMovimientos = () => {
    const ultimos7Dias = [];
    for (let i = 6; i >= 0; i--) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - i);
      const fechaStr = fecha.toLocaleDateString('es-ES', { weekday: 'short' });
      
      const movimientosDia = data.movimientos.filter(m => {
        const fechaMov = new Date(m.createdAt);
        return fechaMov.toDateString() === fecha.toDateString();
      });

      ultimos7Dias.push({
        name: fechaStr,
        entradas: movimientosDia.filter(m => m.tipo === 'entrada').reduce((sum, m) => sum + m.cantidad, 0),
        salidas: movimientosDia.filter(m => m.tipo === 'salida').reduce((sum, m) => sum + m.cantidad, 0)
      });
    }
    return ultimos7Dias;
  };

  const prepararDatosStock = () => {
    const niveles = {
      'Stock Bajo': data.productos.filter(p => p.stock < p.stock_minimo && p.stock > 0).length,
      'Stock Normal': data.productos.filter(p => p.stock >= p.stock_minimo).length,
      'Sin Stock': data.productos.filter(p => p.stock === 0).length
    };
    
    return Object.entries(niveles).map(([name, value]) => ({ name, value }));
  };

  const COLORS = ['#FF8042', '#00C49F', '#FFBB28', '#0088FE', '#FF6B6B', '#4ECDC4'];

  const metrics = {
    totalProductos: data.productos.length,
    stockBajo: data.productos.filter(p => p.stock < p.stock_minimo).length,
    totalProveedores: data.proveedores.length,
    valorInventario: data.productos.reduce((sum, p) => sum + (p.precio * p.stock), 0),
    totalMovimientos: data.movimientos.length,
    productosSinStock: data.productos.filter(p => p.stock === 0).length
  };

  const datosCategorias = prepararDatosCategorias();
  const datosMovimientos = prepararDatosMovimientos();
  const datosStock = prepararDatosStock();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Dashboard</h1>
        <div className="dashboard-periodo">
          <button 
            className={`periodo-btn ${periodo === 'semana' ? 'active' : ''}`}
            onClick={() => setPeriodo('semana')}
          >
            Semana
          </button>
          <button 
            className={`periodo-btn ${periodo === 'mes' ? 'active' : ''}`}
            onClick={() => setPeriodo('mes')}
          >
            Mes
          </button>
          <button 
            className={`periodo-btn ${periodo === 'año' ? 'active' : ''}`}
            onClick={() => setPeriodo('año')}
          >
            Año
          </button>
        </div>
      </div>

      {/* Tarjetas de métricas */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon blue">📦</div>
          <div className="metric-info">
            <span className="metric-label">Total Productos</span>
            <span className="metric-value">{metrics.totalProductos}</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon orange">⚠️</div>
          <div className="metric-info">
            <span className="metric-label">Stock Bajo</span>
            <span className="metric-value">{metrics.stockBajo}</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon red">❌</div>
          <div className="metric-info">
            <span className="metric-label">Sin Stock</span>
            <span className="metric-value">{metrics.productosSinStock}</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon green">💰</div>
          <div className="metric-info">
            <span className="metric-label">Valor Total</span>
            <span className="metric-value">{formatCurrency(metrics.valorInventario)}</span>
          </div>
        </div>
      </div>

      {/* Gráficos principales - Grid de 2 columnas */}
      <div className="charts-grid">
        {/* Gráfico de movimientos (líneas) */}
        <div className="chart-card">
          <h3 className="chart-title">
            <span>📊</span> Movimientos por Día
          </h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={datosMovimientos} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="entradas" stroke="#22c55e" strokeWidth={2} />
                <Line type="monotone" dataKey="salidas" stroke="#ef4444" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico de distribución por categoría (torta) */}
        <div className="chart-card">
          <h3 className="chart-title">
            <span>🥧</span> Valor por Categoría
          </h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <Pie
                  data={datosCategorias}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#666', strokeWidth: 1 }}
                >
                  {datosCategorias.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico de stock (barras) */}
        <div className="chart-card">
          <h3 className="chart-title">
            <span>📈</span> Estado del Stock
          </h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={datosStock} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8">
                  {datosStock.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={
                      entry.name === 'Stock Bajo' ? '#FF8042' :
                      entry.name === 'Sin Stock' ? '#FF6B6B' : '#00C49F'
                    } />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico de área - Acumulado */}
        <div className="chart-card">
          <h3 className="chart-title">
            <span>📉</span> Tendencia de Movimientos
          </h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={datosMovimientos} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="entradas" stackId="1" stroke="#22c55e" fill="#86efac" />
                <Area type="monotone" dataKey="salidas" stackId="1" stroke="#ef4444" fill="#fca5a5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tabla de productos destacados */}
      <div className="featured-products">
        <h3 className="section-title">🏆 Productos Destacados</h3>
        <div className="products-grid">
          {data.productos.slice(0, 4).map(p => (
            <div key={p.id} className="product-card">
              <div className="product-badge" style={{
                backgroundColor: p.stock < p.stock_minimo ? '#FF8042' : '#22c55e'
              }}>
                {p.stock < p.stock_minimo ? '⚠️ Stock Bajo' : '✓ Normal'}
              </div>
              <h4 className="product-name">{p.nombre}</h4>
              <p className="product-code">{p.codigo}</p>
              <div className="product-details">
                <div className="product-detail">
                  <span>Stock</span>
                  <strong>{p.stock}</strong>
                </div>
                <div className="product-detail">
                  <span>Precio</span>
                  <strong>{formatCurrency(p.precio)}</strong>
                </div>
              </div>
              <div className="product-footer">
                <span className="product-category">{p.categoria?.nombre || 'Sin categoría'}</span>
                <Link to={`/inventario?id=${p.id}`} className="product-link">Ver detalles →</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;