// backend/controllers/proveedorController.js
const db = require('../models');
const Proveedor = db.Proveedor;

// Obtener todos los proveedores
exports.getAll = async (req, res) => {
  try {
    const proveedores = await Proveedor.findAll();
    res.json(proveedores);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener un proveedor por ID
exports.getOne = async (req, res) => {
  try {
    const proveedor = await Proveedor.findByPk(req.params.id);
    if (!proveedor) {
      return res.status(404).json({ error: 'Proveedor no encontrado' });
    }
    res.json(proveedor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear un proveedor
exports.create = async (req, res) => {
  try {
    const { nombre, contacto, telefono, email } = req.body;
    
    if (!nombre) {
      return res.status(400).json({ error: 'El nombre es obligatorio' });
    }
    
    const proveedor = await Proveedor.create({ nombre, contacto, telefono, email });
    res.status(201).json(proveedor);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Actualizar un proveedor
exports.update = async (req, res) => {
  try {
    const proveedor = await Proveedor.findByPk(req.params.id);
    if (!proveedor) {
      return res.status(404).json({ error: 'Proveedor no encontrado' });
    }
    
    await proveedor.update(req.body);
    res.json(proveedor);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Eliminar un proveedor
exports.delete = async (req, res) => {
  try {
    const proveedor = await Proveedor.findByPk(req.params.id);
    if (!proveedor) {
      return res.status(404).json({ error: 'Proveedor no encontrado' });
    }
    
    await proveedor.destroy();
    res.json({ message: 'Proveedor eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};