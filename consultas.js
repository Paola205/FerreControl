const mysql = require('mysql2');

const conexion = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '2005p',
    database: 'academia'
});

conexion.connect((error) => {
    if (error) {
        console.log('Error de conexión:', error);
        return;
    }
    console.log('Conectado a MySQL Workbench ✓');
    ejecutarSentencias();
});

function ejecutarSentencias() {

    // ── INSERT ──────────────────────────────────────
    const nombre = 'Matemáticas';
    const codigo = 'MAT-101';

    const sql = 'INSERT INTO asignatura (nombre, codigo, activo) VALUES (?, ?, 1)';

    conexion.query(sql, [nombre, codigo], (error, resultado) => {  
        if (error) {
            console.log('Error al insertar:', error.message);
        } else {
            console.log('Registro insertado, ID:', resultado.insertId);
        }
    });

    // ── SELECT ──────────────────────────────────────
    const consultar = 'SELECT * FROM facultad WHERE activo = 1';

    conexion.query(consultar, (error, filas) => {
        if (error) {
            console.log('Error al consultar:', error.message);
        } else {
            console.log('Facultades activas:');
            console.table(filas);
        }
    });

    // ── UPDATE ──────────────────────────────────────
    const actualizar = `
        UPDATE facultad SET nombre = 'Ing. Sistemas y Computación' 
        WHERE codigo = 'ING-SIS'
    `;

    conexion.query(actualizar, (error, resultado) => {
        if (error) {
            console.log('Error al actualizar:', error.message);
        } else {
            console.log('Filas actualizadas:', resultado.affectedRows);
        }
    });
}