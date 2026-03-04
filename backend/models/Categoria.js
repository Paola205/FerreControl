// backend/models/Categoria.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Categoria extends Model {
    static associate(models) {
      Categoria.hasMany(models.Producto, { 
        foreignKey: 'categoriaId',
        as: 'productos'
      });
    }
  }
  
  Categoria.init({
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    descripcion: {
      type: DataTypes.TEXT
    }
  }, {
    sequelize,
    modelName: 'Categoria',
    tableName: 'Categorias'
  });
  
  return Categoria;
};