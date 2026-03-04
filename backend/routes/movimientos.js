// backend/routes/movimientos.js
const express = require('express');
const router = express.Router();
const movimientoController = require('../controllers/movimientoController');

router.get('/', movimientoController.getAll);
router.get('/producto/:productoId', movimientoController.getByProducto);
router.get('/:id', movimientoController.getOne);
router.post('/', movimientoController.create);

module.exports = router;