// src/pages/Inicio.jsx
import React, { useState, useEffect } from 'react';
import { productosApi } from '../api/productos';
import { Link } from 'react-router-dom';

const Inicio = () => {
  const [stats, setStats] = useState({
    totalProductos: 0,
    stockBajo: 0,
    totalProveedores: 0,
    ultimosMovimientos: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [productosRes, lowStockRes] = await Promise.all([
        productosApi.getAll(),
        productosApi.getLowStock()
      ]);

      setStats({
        totalProductos: productosRes.data.length,
        stockBajo: lowStockRes.data.length,
        totalProveedores: 5, // Esto debería venir de la API
        ultimosMovimientos: [] // Esto debería venir de la API
      });
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-600">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
      
      {/* Tarjetas de estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm">Total Productos</div>
          <div className="text-3xl font-bold text-green-600">{stats.totalProductos}</div>
          <Link to="/inventario" className="text-sm text-green-500 hover:text-green-700 mt-2 block">
            Ver inventario →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm">Stock Bajo</div>
          <div className="text-3xl font-bold text-orange-500">{stats.stockBajo}</div>
          <Link to="/inventario?filter=lowstock" className="text-sm text-orange-500 hover:text-orange-700 mt-2 block">
            Revisar stock →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm">Proveedores</div>
          <div className="text-3xl font-bold text-blue-600">{stats.totalProveedores}</div>
          <Link to="/proveedores" className="text-sm text-blue-500 hover:text-blue-700 mt-2 block">
            Ver proveedores →
          </Link>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Acciones rápidas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/inventario/nuevo" className="bg-green-100 text-green-700 p-4 rounded-lg text-center hover:bg-green-200">
            ➕ Nuevo Producto
          </Link>
          <Link to="/movimientos/nuevo" className="bg-blue-100 text-blue-700 p-4 rounded-lg text-center hover:bg-blue-200">
            📦 Registrar Movimiento
          </Link>
          <Link to="/proveedores/nuevo" className="bg-purple-100 text-purple-700 p-4 rounded-lg text-center hover:bg-purple-200">
            🤝 Nuevo Proveedor
          </Link>
          <Link to="/categorias/nueva" className="bg-yellow-100 text-yellow-700 p-4 rounded-lg text-center hover:bg-yellow-200">
            🏷️ Nueva Categoría
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Inicio;