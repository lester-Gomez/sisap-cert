const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function seed() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: '',
        database: 'sisap_cert'
    });

    console.log('🌱 Insertando datos de prueba...');

    const adminHash = await bcrypt.hash('admin123', 10);
    
    await connection.execute(
        `INSERT INTO usuarios (rol_id, nombres, apellidos, email, password_hash, estado) 
         VALUES (1, 'Admin', 'Sistema', 'admin@sisap.com', ?, 'activo')`,
        [adminHash]
    );

    await connection.execute(
        `INSERT INTO organizaciones (nombre, ruc, direccion, email) VALUES 
         ('Empresa Demo S.A.', '20123456789', 'Av. Principal 123, Lima', 'contacto@demo.com'),
         ('Constructora ABC', '20987654321', 'Jr. Los Pinos 456, Arequipa', 'info@abc.com')`
    );

    await connection.execute(
        `INSERT INTO departamentos (organizacion_id, nombre, descripcion) VALUES
         (1, 'Seguridad', 'Dept. de seguridad'),
         (1, 'Operaciones', 'Control operativo'),
         (2, 'Construcción', 'Obras')`
    );

    console.log('✅ Datos insertados');
    console.log('🔑 Admin: admin@sisap.com / admin123');
    
    await connection.end();
}

seed().catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
});