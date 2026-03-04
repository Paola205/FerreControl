// backend/controllers/productoController.js
const db = require('../models');
const Producto = db.Producto;
const Categoria = db.Categoria;
const Proveedor = db.Proveedor;

// Obtener todos los productos
exports.getAll = async (req, res) => {
  try {
    const productos = await Producto.findAll({
      include: [
        { model: Categoria, as: 'categoria' },
        { model: Proveedor, as: 'proveedor' }
      ]
    });
    res.json(productos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener un producto por ID
exports.getOne = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id, {
      include: [
        { model: Categoria, as: 'categoria' },
        { model: Proveedor, as: 'proveedor' }
      ]
    });
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(producto);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear un producto
exports.create = async (req, res) => {
  try {
    const { codigo, nombre, precio, stock, stock_minimo, categoriaId, proveedorId } = req.body;
    
    // Validaciones
    if (!codigo || !nombre || !precio) {
      return res.status(400).json({ error: 'Código, nombre y precio son obligatorios' });
    }
    
    const producto = await Producto.create({
      codigo,
      nombre,
      precio,
      stock: stock || 0,
      stock_minimo: stock_minimo || 10,
      categoriaId,
      proveedorId
    });
    
    // Recargar el producto con sus relaciones
    const productoCompleto = await Producto.findByPk(producto.id, {
      include: [
        { model: Categoria, as: 'categoria' },
        { model: Proveedor, as: 'proveedor' }
      ]
    });
    
    res.status(201).json(productoCompleto);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Actualizar un producto
exports.update = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    await producto.update(req.body);
    
    // Recargar el producto actualizado con sus relaciones
    const productoActualizado = await Producto.findByPk(producto.id, {
      include: [
        { model: Categoria, as: 'categoria' },
        { model: Proveedor, as: 'proveedor' }
      ]
    });
    
    res.json(productoActualizado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Eliminar un producto
exports.delete = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    await producto.destroy();
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Productos con stock bajo
exports.getLowStock = async (req, res) => {
  try {
    const productos = await Producto.findAll({
      where: {
        stock: {
          [db.Sequelize.Op.lte]: db.Sequelize.col('stock_minimo')
        }
      },
      include: [
        { model: Categoria, as: 'categoria' }
      ]
    });
    res.json(productos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};