// backend/models/Movimiento.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Movimiento extends Model {
    static associate(models) {
      Movimiento.belongsTo(models.Producto, { 
        foreignKey: 'productoId',
        as: 'producto'
      });
    }
  }
  
  Movimiento.init({
    tipo: {
      type: DataTypes.ENUM('entrada', 'salida'),
      allowNull: false
    },
    cantidad: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    nota: {
      type: DataTypes.STRING(255)
    }
  }, {
    sequelize,
    modelName: 'Movimiento',
    tableName: 'Movimientos'
  });
  
  return Movimiento;
};