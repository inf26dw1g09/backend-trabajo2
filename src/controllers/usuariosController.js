const pool = require('../config/db');
const { construirFiltros } = require('../utils/filtros');
const { esEmail, esTexto } = require('../utils/validacion');

// Comprueba el body de POST y PUT. Devuelve el mensaje de error o null si todo está bien.
const validarUsuario = ({ nombre, apellidos, email, telefono }) => {
  if (!esTexto(nombre) || !esTexto(apellidos) || !email) return 'Nombre, apellidos y email son obligatorios';
  if (!esEmail(email)) return 'El email no tiene un formato válido';
  if (telefono !== undefined && telefono !== null && typeof telefono !== 'string') return 'El teléfono debe ser un texto';
  return null;
};

// Filtros: ?nombre= (busca en nombre y apellidos), ?email=
const getUsuarios = async (req, res) => {
  const filtros = construirFiltros(req.query, [
    { param: 'nombre', columna: "CONCAT(nombre, ' ', apellidos)", tipo: 'contiene' },
    { param: 'email', columna: 'email', tipo: 'igual' }
  ]);
  if (filtros.error) return res.status(400).json({ error: filtros.error });
  try {
    const [rows] = await pool.query(`SELECT * FROM usuarios${filtros.where}`, filtros.valores);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los usuarios', detalles: error.message });
  }
};

const getUsuarioById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el usuario', detalles: error.message });
  }
};

const createUsuario = async (req, res) => {
  const { nombre, apellidos, email, telefono } = req.body;
  const errorValidacion = validarUsuario(req.body);
  if (errorValidacion) return res.status(400).json({ error: errorValidacion });
  try {
    const [result] = await pool.query(
      'INSERT INTO usuarios (nombre, apellidos, email, telefono) VALUES (?, ?, ?, ?)',
      [nombre, apellidos, email, telefono || null]
    );
    const [rows] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'El email ya está registrado' });
    }
    res.status(500).json({ error: 'Error al crear el usuario', detalles: error.message });
  }
};

const updateUsuario = async (req, res) => {
  const { nombre, apellidos, email, telefono } = req.body;
  const errorValidacion = validarUsuario(req.body);
  if (errorValidacion) return res.status(400).json({ error: errorValidacion });
  try {
    const [result] = await pool.query(
      'UPDATE usuarios SET nombre = ?, apellidos = ?, email = ?, telefono = ? WHERE id = ?',
      [nombre, apellidos, email, telefono || null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    const [rows] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'El email ya pertenece a otro usuario' });
    }
    res.status(500).json({ error: 'Error al actualizar el usuario', detalles: error.message });
  }
};

const deleteUsuario = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM usuarios WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar el usuario', detalles: error.message });
  }
};

// Relación m:n -> GET /usuarios/:id/prestamos devuelve los préstamos (y libros) de un usuario
const getPrestamosDeUsuario = async (req, res) => {
  try {
    const [usuarios] = await pool.query('SELECT id FROM usuarios WHERE id = ?', [req.params.id]);
    if (usuarios.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    const [rows] = await pool.query(`
      SELECT p.*, l.titulo AS libro_titulo
      FROM prestamos p
      JOIN libros l ON p.id_libro = l.id
      WHERE p.id_usuario = ?
    `, [req.params.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los préstamos del usuario', detalles: error.message });
  }
};

module.exports = { getUsuarios, getUsuarioById, createUsuario, updateUsuario, deleteUsuario, getPrestamosDeUsuario };