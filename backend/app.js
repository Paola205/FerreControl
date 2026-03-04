// backend/app.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./models');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use('/api/categorias', require('./routes/categorias'));
app.use('/api/proveedores', require('./routes/proveedores'));
app.use('/api/productos', require('./routes/productos'));
app.use('/api/movimientos', require('./routes/movimientos'));

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ 
    message: '✅ API funcionando',
    timestamp: new Date().toISOString()
  });
});

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores generales
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
db.sequelize.authenticate()
  .then(() => {
    console.log('✅ Conexión a MySQL establecida');
    console.log('📊 Modelos cargados:', Object.keys(db).filter(key => key !== 'sequelize' && key !== 'Sequelize'));
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
      console.log(`📝 Endpoints disponibles:`);
      console.log(`   - GET  /api/health`);
      console.log(`   - GET  /api/categorias`);
      console.log(`   - GET  /api/proveedores`);
      console.log(`   - GET  /api/productos`);
      console.log(`   - GET  /api/productos/low-stock`);
      console.log(`   - GET  /api/movimientos`);
      console.log(`   - POST /api/productos`);
      console.log(`   - POST /api/movimientos`);
    });
  })
  .catch(err => {
    console.error('❌ Error conectando a MySQL:', err);
  });