// backend/models/Producto.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Producto extends Model {
    static associate(models) {
      Producto.belongsTo(models.Categoria, { 
        foreignKey: 'categoriaId',
        as: 'categoria'
      });
      Producto.belongsTo(models.Proveedor, { 
        foreignKey: 'proveedorId',
        as: 'proveedor'
      });
      Producto.hasMany(models.Movimiento, { 
        foreignKey: 'productoId',
        as: 'movimientos'
      });
    }
  }
  
  Producto.init({
    codigo: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    nombre: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    precio: {
      type: DataTypes.DECIMAL(12,2),
      allowNull: false
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    stock_minimo: {
      type: DataTypes.INTEGER,
      defaultValue: 10
    }
  }, {
    sequelize,
    modelName: 'Producto',
    tableName: 'Productos'
  });
  
  return Producto;
};