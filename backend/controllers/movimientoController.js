// backend/controllers/movimientoController.js
const db = require('../models');
const Movimiento = db.Movimiento;
const Producto = db.Producto;

// Obtener todos los movimientos
exports.getAll = async (req, res) => {
  try {
    const movimientos = await Movimiento.findAll({
      include: [
        { model: Producto, as: 'producto' }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(movimientos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener un movimiento por ID
exports.getOne = async (req, res) => {
  try {
    const movimiento = await Movimiento.findByPk(req.params.id, {
      include: [
        { model: Producto, as: 'producto' }
      ]
    });
    if (!movimiento) {
      return res.status(404).json({ error: 'Movimiento no encontrado' });
    }
    res.json(movimiento);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear un movimiento (entrada o salida)
exports.create = async (req, res) => {
  const t = await db.sequelize.transaction();
  
  try {
    const { tipo, cantidad, nota, productoId } = req.body;
    
    if (!tipo || !cantidad || !productoId) {
      return res.status(400).json({ error: 'Tipo, cantidad y productoId son obligatorios' });
    }
    
    if (cantidad <= 0) {
      return res.status(400).json({ error: 'La cantidad debe ser mayor a 0' });
    }
    
    // Buscar el producto
    const producto = await Producto.findByPk(productoId, { transaction: t });
    if (!producto) {
      await t.rollback();
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    // Actualizar stock según el tipo de movimiento
    if (tipo === 'entrada') {
      producto.stock += cantidad;
    } else if (tipo === 'salida') {
      if (producto.stock < cantidad) {
        await t.rollback();
        return res.status(400).json({ error: 'Stock insuficiente' });
      }
      producto.stock -= cantidad;
    } else {
      await t.rollback();
      return res.status(400).json({ error: 'Tipo debe ser "entrada" o "salida"' });
    }
    
    await producto.save({ transaction: t });
    
    // Crear el movimiento
    const movimiento = await Movimiento.create({
      tipo,
      cantidad,
      nota,
      productoId
    }, { transaction: t });
    
    await t.commit();
    
    // Devolver el movimiento con el producto actualizado
    const movimientoCompleto = await Movimiento.findByPk(movimiento.id, {
      include: [
        { model: Producto, as: 'producto' }
      ]
    });
    
    res.status(201).json(movimientoCompleto);
  } catch (error) {
    await t.rollback();
    res.status(400).json({ error: error.message });
  }
};

// Obtener movimientos de un producto específico
exports.getByProducto = async (req, res) => {
  try {
    const movimientos = await Movimiento.findAll({
      where: { productoId: req.params.productoId },
      include: [
        { model: Producto, as: 'producto' }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(movimientos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};