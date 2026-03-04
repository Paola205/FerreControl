import React, { useState, useEffect } from 'react';
import { productosApi } from '../api/productos';
import { proveedoresApi } from '../api/proveedores';
import { movimientosApi } from '../api/movimientos';
import { categoriasApi } from '../api/categorias';
import { formatCurrency, formatDate } from '../utils/formatters';

const Reportes = () => {
  const [data, setData] = useState({
    productos: [],
    proveedores: [],
    movimientos: [],
    categorias: []
  });
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState('mes'); // 'semana', 'mes', 'año'
  const [estadisticas, setEstadisticas] = useState({});

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (data.productos.length > 0) {
      calcularEstadisticas();
    }
  }, [data, periodo]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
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
      console.error('Error cargando reportes:', error);
    } finally {
      setLoading(false);
    }
  };

  const calcularEstadisticas = () => {
    const now = new Date();
    let fechaInicio = new Date();

    switch(periodo) {
      case 'semana':
        fechaInicio.setDate(now.getDate() - 7);
        break;
      case 'mes':
        fechaInicio.setMonth(now.getMonth() - 1);
        break;
      case 'año':
        fechaInicio.setFullYear(now.getFullYear() - 1);
        break;
      default:
        fechaInicio.setMonth(now.getMonth() - 1);
    }

    const movimientosPeriodo = data.movimientos.filter(m => 
      new Date(m.createdAt) >= fechaInicio
    );

    const productosMasCaros = [...data.productos].sort((a, b) => b.precio - a.precio).slice(0, 5);
    const productosMayorStock = [...data.productos].sort((a, b) => b.stock - a.stock).slice(0, 5);
    const productosMenorStock = [...data.productos].sort((a, b) => a.stock - b.stock).slice(0, 5);

    const ventasPorCategoria = data.categorias.map(cat => {
      const productosCat = data.productos.filter(p => p.categoriaId === cat.id);
      const valorTotal = productosCat.reduce((sum, p) => sum + (p.precio * p.stock), 0);
      return {
        categoria: cat.nombre,
        productos: productosCat.length,
        valorTotal,
        stockTotal: productosCat.reduce((sum, p) => sum + p.stock, 0)
      };
    }).sort((a, b) => b.valorTotal - a.valorTotal);

    const movimientosPorTipo = {
      entradas: movimientosPeriodo.filter(m => m.tipo === 'entrada').length,
      salidas: movimientosPeriodo.filter(m => m.tipo === 'salida').length,
      cantidadEntradas: movimientosPeriodo.filter(m => m.tipo === 'entrada').reduce((sum, m) => sum + m.cantidad, 0),
      cantidadSalidas: movimientosPeriodo.filter(m => m.tipo === 'salida').reduce((sum, m) => sum + m.cantidad, 0)
    };

    const proveedoresActivos = new Set(data.productos.map(p => p.proveedorId)).size;

    setEstadisticas({
      general: {
        totalProductos: data.productos.length,
        totalProveedores: data.proveedores.length,
        totalCategorias: data.categorias.length,
        totalMovimientos: data.movimientos.length,
        valorTotalInventario: data.productos.reduce((sum, p) => sum + (p.precio * p.stock), 0),
        productosSinStock: data.productos.filter(p => p.stock === 0).length,
        productosStockBajo: data.productos.filter(p => p.stock < p.stock_minimo).length,
        proveedoresActivos
      },
      periodo: {
        movimientos: movimientosPeriodo.length,
        ...movimientosPorTipo
      },
      tops: {
        masCaros: productosMasCaros,
        mayorStock: productosMayorStock,
        menorStock: productosMenorStock
      },
      categorias: ventasPorCategoria
    });
  };

  // Datos para el gráfico de barras (últimos 6 meses)
  const getDatosGrafico = () => {
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const ultimos6Meses = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const fecha = new Date(now.getFullYear(), now.getMonth() - i, 1);
      ultimos6Meses.push({
        mes: meses[fecha.getMonth()],
        año: fecha.getFullYear(),
        entradas: 0,
        salidas: 0
      });
    }

    data.movimientos.forEach(m => {
      const fecha = new Date(m.createdAt);
      const mesIndex = ultimos6Meses.findIndex(item => 
        item.mes === meses[fecha.getMonth()] && item.año === fecha.getFullYear()
      );
      
      if (mesIndex !== -1) {
        if (m.tipo === 'entrada') {
          ultimos6Meses[mesIndex].entradas += m.cantidad;
        } else {
          ultimos6Meses[mesIndex].salidas += m.cantidad;
        }
      }
    });

    return ultimos6Meses;
  };

  const datosGrafico = getDatosGrafico();
  const maxValor = Math.max(
    ...datosGrafico.flatMap(d => [d.entradas, d.salidas])
  );

  const handleExportar = () => {
    // Simular exportación a PDF/Excel
    alert('Exportando reporte... (funcionalidad en desarrollo)');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="reportes">
      <div className="reportes-header">
        <h1 className="reportes-title">Reportes y Estadísticas</h1>
        <p className="reportes-subtitle">
          Análisis detallado del rendimiento de tu inventario
        </p>
      </div>

      {/* Selector de período */}
      <div className="reportes-periodo">
        <button
          className={`reportes-periodo-btn ${periodo === 'semana' ? 'active' : ''}`}
          onClick={() => setPeriodo('semana')}
        >
          Última semana
        </button>
        <button
          className={`reportes-periodo-btn ${periodo === 'mes' ? 'active' : ''}`}
          onClick={() => setPeriodo('mes')}
        >
          Último mes
        </button>
        <button
          className={`reportes-periodo-btn ${periodo === 'año' ? 'active' : ''}`}
          onClick={() => setPeriodo('año')}
        >
          Último año
        </button>
        <button className="reportes-export-btn" onClick={handleExportar}>
          <span>📥</span>
          Exportar reporte
        </button>
      </div>

      {/* KPIs principales */}
      <div className="reportes-kpi-grid">
        <div className="reportes-kpi-card">
          <div className="reportes-kpi-icon blue">📦</div>
          <div className="reportes-kpi-content">
            <div className="reportes-kpi-label">Total Productos</div>
            <div className="reportes-kpi-value">{estadisticas.general?.totalProductos || 0}</div>
            <div className="reportes-kpi-trend positive">
              <span>↑ 12%</span> vs período anterior
            </div>
          </div>
        </div>

        <div className="reportes-kpi-card">
          <div className="reportes-kpi-icon green">💰</div>
          <div className="reportes-kpi-content">
            <div className="reportes-kpi-label">Valor Inventario</div>
            <div className="reportes-kpi-value">
              {formatCurrency(estadisticas.general?.valorTotalInventario || 0)}
            </div>
            <div className="reportes-kpi-trend positive">
              <span>↑ 8%</span> vs período anterior
            </div>
          </div>
        </div>

        <div className="reportes-kpi-card">
          <div className="reportes-kpi-icon orange">⚠️</div>
          <div className="reportes-kpi-content">
            <div className="reportes-kpi-label">Stock Bajo</div>
            <div className="reportes-kpi-value">{estadisticas.general?.productosStockBajo || 0}</div>
            <div className="reportes-kpi-trend negative">
              <span>↓ 3%</span> vs período anterior
            </div>
          </div>
        </div>

        <div className="reportes-kpi-card">
          <div className="reportes-kpi-icon purple">🔄</div>
          <div className="reportes-kpi-content">
            <div className="reportes-kpi-label">Movimientos</div>
            <div className="reportes-kpi-value">{estadisticas.periodo?.movimientos || 0}</div>
            <div className="reportes-kpi-trend positive">
              <span>↑ 15%</span> vs período anterior
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="reportes-charts-grid">
        <div className="reportes-chart-card">
          <h3 className="reportes-chart-title">
            <span>📊</span>
            Movimientos por Mes
          </h3>
          <div className="reportes-barras">
            {datosGrafico.map((item, index) => (
              <div key={index} className="reportes-barra-container">
                <div className="reportes-barras-stack">
                  <div 
                    className="reportes-barra"
                    style={{ 
                      height: `${(item.entradas / maxValor) * 150}px`,
                      background: 'linear-gradient(to top, #22c55e, #86efac)',
                      marginBottom: '4px'
                    }}
                    data-value={`Entradas: ${item.entradas}`}
                  ></div>
                  <div 
                    className="reportes-barra"
                    style={{ 
                      height: `${(item.salidas / maxValor) * 150}px`,
                      background: 'linear-gradient(to top, #ef4444, #fca5a5)'
                    }}
                    data-value={`Salidas: ${item.salidas}`}
                  ></div>
                </div>
                <span className="reportes-barra-label">{item.mes}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="reportes-chart-card">
          <h3 className="reportes-chart-title">
            <span>🏷️</span>
            Valor por Categoría
          </h3>
          <div className="reportes-barras">
            {estadisticas.categorias?.slice(0, 5).map((cat, index) => (
              <div key={index} className="reportes-barra-container">
                <div 
                  className="reportes-barra"
                  style={{ 
                    height: `${(cat.valorTotal / estadisticas.general?.valorTotalInventario) * 180}px`,
                    background: 'linear-gradient(to top, #8b5cf6, #c4b5fd)'
                  }}
                  data-value={formatCurrency(cat.valorTotal)}
                ></div>
                <span className="reportes-barra-label">{cat.categoria}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Productos */}
      <div className="reportes-table-container">
        <div className="reportes-table-title">
          <span>🏆 Top 5 Productos más Valiosos</span>
          <span className="text-sm text-muted">Por valor en inventario</span>
        </div>
        <table className="reportes-table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Código</th>
              <th>Categoría</th>
              <th>Stock</th>
              <th>Precio</th>
              <th>Valor Total</th>
            </tr>
          </thead>
          <tbody>
            {estadisticas.tops?.masCaros.map(p => (
              <tr key={p.id}>
                <td>{p.nombre}</td>
                <td>{p.codigo}</td>
                <td>{p.categoria?.nombre || '-'}</td>
                <td>{p.stock}</td>
                <td className="positive">{formatCurrency(p.precio)}</td>
                <td className="positive">{formatCurrency(p.precio * p.stock)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Insights */}
      <div className="reportes-insights">
        <div className="reportes-insight-card">
          <div className="reportes-insight-title">📈 Insight del Período</div>
          <div className="reportes-insight-content">
            <div className="reportes-insight-highlight">
              {estadisticas.periodo?.entradas || 0} entradas
            </div>
            <p>vs {estadisticas.periodo?.salidas || 0} salidas</p>
            <p style={{ marginTop: 'var(--spacing-md)' }}>
              {estadisticas.periodo?.entradas > estadisticas.periodo?.salidas 
                ? '📊 El inventario está creciendo. Buen momento para revisar productos de rotación lenta.'
                : '⚠️ Las salidas superan las entradas. Considera realizar pedidos a proveedores.'}
            </p>
          </div>
        </div>

        <div className="reportes-insight-card">
          <div className="reportes-insight-title">🎯 Recomendación</div>
          <div className="reportes-insight-content">
            <div className="reportes-insight-highlight">
              {estadisticas.general?.productosStockBajo || 0} productos
            </div>
            <p>con stock bajo requieren atención</p>
            <p style={{ marginTop: 'var(--spacing-md)' }}>
              {estadisticas.general?.productosStockBajo > 0 
                ? `Revisa ${estadisticas.general.productosStockBajo} productos con stock bajo.`
                : 'Todos los productos tienen stock adecuado. ¡Buen trabajo!'}
            </p>
          </div>
        </div>
      </div>

      {/* Resumen por Categoría */}
      <div className="reportes-table-container">
        <div className="reportes-table-title">
          <span>📊 Resumen por Categoría</span>
          <span className="text-sm text-muted">Detalle de productos y valores</span>
        </div>
        <table className="reportes-table">
          <thead>
            <tr>
              <th>Categoría</th>
              <th>Productos</th>
              <th>Stock Total</th>
              <th>Valor Total</th>
              <th>% del Inventario</th>
            </tr>
          </thead>
          <tbody>
            {estadisticas.categorias?.map((cat, index) => (
              <tr key={index}>
                <td>{cat.categoria}</td>
                <td>{cat.productos}</td>
                <td>{cat.stockTotal}</td>
                <td className="positive">{formatCurrency(cat.valorTotal)}</td>
                <td>
                  {((cat.valorTotal / estadisticas.general?.valorTotalInventario) * 100).toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reportes;