const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Configurar multer para archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/evidencias');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

// Conexión a MySQL
const dbConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
};

let db;
async function connectDB() {
  db = await mysql.createPool({ ...dbConfig, waitForConnections: true, connectionLimit: 10 });
  console.log('✅ Conectado a MySQL');
}

// Middleware de autenticación
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
}

// ==========================================
// RUTAS DE AUTENTICACIÓN
// ==========================================
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const [rows] = await db.execute('SELECT * FROM usuarios WHERE email = ?', [email]);
  
  if (rows.length === 0) return res.status(401).json({ error: 'Credenciales inválidas' });
  
  const usuario = rows[0];
  const valido = await bcrypt.compare(password, usuario.password_hash);
  
  if (!valido) return res.status(401).json({ error: 'Credenciales inválidas' });
  
  const token = jwt.sign(
    { id: usuario.id, email: usuario.email, rol_id: usuario.rol_id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
  
  await db.execute('UPDATE usuarios SET ultimo_acceso = NOW() WHERE id = ?', [usuario.id]);
  
  res.json({
    token,
    usuario: {
      id: usuario.id,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      email: usuario.email,
      rol_id: usuario.rol_id
    }
  });
});

app.get('/api/auth/verificar', authMiddleware, (req, res) => {
  res.json({ usuario: req.usuario });
});

// ==========================================
// RUTAS DE USUARIOS
// ==========================================
app.get('/api/usuarios', authMiddleware, async (req, res) => {
  const [rows] = await db.execute(`
    SELECT u.id, u.nombres, u.apellidos, u.email, u.telefono, u.estado, u.created_at,
           r.nombre as rol_nombre
    FROM usuarios u
    LEFT JOIN roles r ON u.rol_id = r.id
    WHERE u.estado = 'activo'
    ORDER BY u.created_at DESC
  `);
  res.json({ data: rows });
});

app.post('/api/usuarios', authMiddleware, async (req, res) => {
  const { rol_id, nombres, apellidos, email, password, telefono } = req.body;
  const hash = await bcrypt.hash(password, 10);
  
  const [result] = await db.execute(
    'INSERT INTO usuarios (rol_id, nombres, apellidos, email, password_hash, telefono) VALUES (?, ?, ?, ?, ?, ?)',
    [rol_id, nombres, apellidos, email, hash, telefono]
  );
  
  res.status(201).json({ id: result.insertId, mensaje: 'Usuario creado' });
});

// ==========================================
// RUTAS DE ORGANIZACIONES
// ==========================================
app.get('/api/organizaciones', authMiddleware, async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM organizaciones WHERE estado = "activo" ORDER BY created_at DESC');
  res.json({ data: rows });
});

app.post('/api/organizaciones', authMiddleware, async (req, res) => {
  const { nombre, ruc, direccion, telefono, email } = req.body;
  const [result] = await db.execute(
    'INSERT INTO organizaciones (nombre, ruc, direccion, telefono, email) VALUES (?, ?, ?, ?, ?)',
    [nombre, ruc, direccion, telefono, email]
  );
  res.status(201).json({ id: result.insertId, mensaje: 'Organización creada' });
});

// ==========================================
// RUTAS DE DEPARTAMENTOS
// ==========================================
app.get('/api/departamentos/organizacion/:id', authMiddleware, async (req, res) => {
  const [rows] = await db.execute(
    'SELECT * FROM departamentos WHERE organizacion_id = ? AND estado = "activo"',
    [req.params.id]
  );
  res.json({ data: rows });
});

app.post('/api/departamentos', authMiddleware, async (req, res) => {
  const { organizacion_id, nombre, descripcion } = req.body;
  const [result] = await db.execute(
    'INSERT INTO departamentos (organizacion_id, nombre, descripcion) VALUES (?, ?, ?)',
    [organizacion_id, nombre, descripcion]
  );
  res.status(201).json({ id: result.insertId, mensaje: 'Departamento creado' });
});

// ==========================================
// RUTAS DE INCIDENTES
// ==========================================
app.get('/api/incidentes', authMiddleware, async (req, res) => {
  const [rows] = await db.execute(`
    SELECT i.*, e.nombre as estado_nombre, e.color as estado_color,
           o.nombre as organizacion_nombre, d.nombre as departamento_nombre
    FROM incidentes i
    LEFT JOIN estados e ON i.estado_id = e.id
    LEFT JOIN organizaciones o ON i.organizacion_id = o.id
    LEFT JOIN departamentos d ON i.departamento_id = d.id
    ORDER BY i.created_at DESC
  `);
  res.json({ data: rows });
});

app.post('/api/incidentes', authMiddleware, async (req, res) => {
  const { organizacion_id, departamento_id, titulo, descripcion, tipo, prioridad } = req.body;
  const codigo = 'INC-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  
  const [result] = await db.execute(
    'INSERT INTO incidentes (codigo, organizacion_id, departamento_id, reportado_por, titulo, descripcion, tipo, prioridad) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [codigo, organizacion_id, departamento_id, req.usuario.id, titulo, descripcion, tipo, prioridad]
  );
  
  res.status(201).json({ id: result.insertId, codigo, mensaje: 'Incidente creado' });
});

app.patch('/api/incidentes/:id/estado', authMiddleware, async (req, res) => {
  const { estado_id } = req.body;
  await db.execute('UPDATE incidentes SET estado_id = ? WHERE id = ?', [estado_id, req.params.id]);
  res.json({ mensaje: 'Estado actualizado' });
});

// ==========================================
// RUTAS DE DASHBOARD
// ==========================================
app.get('/api/dashboard/estadisticas', authMiddleware, async (req, res) => {
  const [[resumen]] = await db.execute(`
    SELECT 
      COUNT(*) as total_incidentes,
      SUM(CASE WHEN estado_id = 1 THEN 1 ELSE 0 END) as pendientes,
      SUM(CASE WHEN estado_id = 2 THEN 1 ELSE 0 END) as en_proceso,
      SUM(CASE WHEN estado_id = 4 THEN 1 ELSE 0 END) as resueltos,
      COUNT(DISTINCT organizacion_id) as total_organizaciones
    FROM incidentes
  `);
  
  const [recientes] = await db.execute(`
    SELECT i.*, e.nombre as estado_nombre, e.color as estado_color
    FROM incidentes i
    LEFT JOIN estados e ON i.estado_id = e.id
    ORDER BY i.created_at DESC
    LIMIT 5
  `);
  
  res.json({ data: { resumen, recientes } });
});

// ==========================================
// RUTAS DE EVIDENCIAS
// ==========================================
app.post('/api/evidencias', authMiddleware, upload.single('archivo'), async (req, res) => {
  const { incidente_id, descripcion } = req.body;
  
  const [result] = await db.execute(
    'INSERT INTO evidencias (incidente_id, subido_por, nombre_archivo, ruta_archivo, tipo_archivo, tamano_bytes, descripcion) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [incidente_id, req.usuario.id, req.file.originalname, req.file.filename, req.file.mimetype, req.file.size, descripcion]
  );
  
  res.status(201).json({ id: result.insertId, mensaje: 'Evidencia subida' });
});

// ==========================================
// INICIAR SERVIDOR
// ==========================================
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 SISAP-CERT Backend corriendo en puerto ${PORT}`);
  });
});