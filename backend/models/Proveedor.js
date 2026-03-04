// backend/models/Proveedor.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Proveedor extends Model {
    static associate(models) {
      Proveedor.hasMany(models.Producto, { 
        foreignKey: 'proveedorId',
        as: 'productos'
      });
    }
  }
  
  Proveedor.init({
    nombre: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    contacto: {
      type: DataTypes.STRING(100)
    },
    telefono: {
      type: DataTypes.STRING(20)
    },
    email: {
      type: DataTypes.STRING(100)
    }
  }, {
    sequelize,
    modelName: 'Proveedor',
    tableName: 'Proveedores'
  });
  
  return Proveedor;
};