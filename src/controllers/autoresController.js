const pool = require('../config/db');
const { construirFiltros } = require('../utils/filtros');
const { esFecha, esTexto } = require('../utils/validacion');

// Comprueba el body de POST y PUT. Devuelve el mensaje de error o null si todo está bien.
const validarAutor = ({ nombre, fecha_nacimiento }) => {
  if (!esTexto(nombre)) return 'El nombre del autor es obligatorio';
  if (fecha_nacimiento && !esFecha(fecha_nacimiento)) return 'fecha_nacimiento debe tener el formato AAAA-MM-DD';
  return null;
};

// Filtros: ?nombre= (contiene), ?nacionalidad=
const getAutores = async (req, res) => {
  const filtros = construirFiltros(req.query, [
    { param: 'nombre', columna: 'nombre', tipo: 'contiene' },
    { param: 'nacionalidad', columna: 'nacionalidad', tipo: 'igual' }
  ]);
  if (filtros.error) return res.status(400).json({ error: filtros.error });
  try {
    const [rows] = await pool.query(`SELECT * FROM autores${filtros.where}`, filtros.valores);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los autores', detalles: error.message });
  }
};

const getAutorById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM autores WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Autor no encontrado' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el autor', detalles: error.message });
  }
};

const createAutor = async (req, res) => {
  const { nombre, nacionalidad, fecha_nacimiento } = req.body;
  const errorValidacion = validarAutor(req.body);
  if (errorValidacion) return res.status(400).json({ error: errorValidacion });
  try {
    const [result] = await pool.query(
      'INSERT INTO autores (nombre, nacionalidad, fecha_nacimiento) VALUES (?, ?, ?)',
      [nombre, nacionalidad || null, fecha_nacimiento || null]
    );
    res.status(201).json({ id: result.insertId, nombre, nacionalidad: nacionalidad || null, fecha_nacimiento: fecha_nacimiento || null });
  } catch (error) {
    res.status(500).json({ error: 'Error al crear el autor', detalles: error.message });
  }
};

const updateAutor = async (req, res) => {
  const { nombre, nacionalidad, fecha_nacimiento } = req.body;
  const errorValidacion = validarAutor(req.body);
  if (errorValidacion) return res.status(400).json({ error: errorValidacion });
  try {
    const [result] = await pool.query(
      'UPDATE autores SET nombre = ?, nacionalidad = ?, fecha_nacimiento = ? WHERE id = ?',
      [nombre, nacionalidad || null, fecha_nacimiento || null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Autor no encontrado' });
    res.json({ id: Number(req.params.id), nombre, nacionalidad: nacionalidad || null, fecha_nacimiento: fecha_nacimiento || null });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el autor', detalles: error.message });
  }
};

const deleteAutor = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM autores WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Autor no encontrado' });
    res.json({ mensaje: 'Autor eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar el autor', detalles: error.message });
  }
};

// Relación 1:n -> GET /autores/:id/libros devuelve los libros de un autor
const getLibrosDeAutor = async (req, res) => {
  try {
    const [autores] = await pool.query('SELECT id FROM autores WHERE id = ?', [req.params.id]);
    if (autores.length === 0) return res.status(404).json({ error: 'Autor no encontrado' });
    const [rows] = await pool.query('SELECT * FROM libros WHERE id_autor = ?', [req.params.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los libros del autor', detalles: error.message });
  }
};

module.exports = { getAutores, getAutorById, createAutor, updateAutor, deleteAutor, getLibrosDeAutor };