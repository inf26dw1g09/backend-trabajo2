const pool = require('../config/db');
const { construirFiltros } = require('../utils/filtros');
const { esEnteroPositivo, esTexto } = require('../utils/validacion');

// Comprueba el body de POST y PUT. Devuelve el mensaje de error o null si todo está bien.
// "disponible" no se recibe: lo decide la API según los préstamos (ver prestamosController).
const validarLibro = ({ titulo, isbn, id_autor, anio_publicacion }) => {
  if (!esTexto(titulo) || !esTexto(isbn) || id_autor === undefined) return 'Título, ISBN e id_autor son obligatorios';
  if (!esEnteroPositivo(id_autor)) return 'id_autor debe ser un número entero positivo';
  if (anio_publicacion !== undefined && anio_publicacion !== null && !/^-?\d+$/.test(String(anio_publicacion))) {
    return 'anio_publicacion debe ser un número entero';
  }
  return null;
};

const SELECT_LIBRO = `
  SELECT l.*, a.nombre AS autor_nombre
  FROM libros l
  JOIN autores a ON l.id_autor = a.id
`;

// Filtros: ?titulo= (contiene), ?genero=, ?disponible=true|false, ?id_autor=
const getLibros = async (req, res) => {
  const filtros = construirFiltros(req.query, [
    { param: 'titulo', columna: 'l.titulo', tipo: 'contiene' },
    { param: 'genero', columna: 'l.genero', tipo: 'igual' },
    { param: 'disponible', columna: 'l.disponible', tipo: 'booleano' },
    { param: 'id_autor', columna: 'l.id_autor', tipo: 'entero' }
  ]);
  if (filtros.error) return res.status(400).json({ error: filtros.error });
  try {
    const [rows] = await pool.query(`${SELECT_LIBRO}${filtros.where}`, filtros.valores);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los libros', detalles: error.message });
  }
};

const getLibroById = async (req, res) => {
  try {
    const [rows] = await pool.query(`${SELECT_LIBRO} WHERE l.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Libro no encontrado' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el libro', detalles: error.message });
  }
};

const createLibro = async (req, res) => {
  const errorValidacion = validarLibro(req.body);
  if (errorValidacion) return res.status(400).json({ error: errorValidacion });
  const { titulo, isbn, genero, anio_publicacion, id_autor } = req.body;
  try {
    // Un libro nuevo no tiene préstamos, así que siempre empieza disponible
    const [result] = await pool.query(
      'INSERT INTO libros (titulo, isbn, genero, anio_publicacion, disponible, id_autor) VALUES (?, ?, ?, ?, TRUE, ?)',
      [titulo, isbn, genero || null, anio_publicacion ?? null, id_autor]
    );
    const [rows] = await pool.query(`${SELECT_LIBRO} WHERE l.id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'El ISBN ya existe en el catálogo' });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ error: 'El id_autor especificado no existe' });
    }
    res.status(500).json({ error: 'Error al crear el libro', detalles: error.message });
  }
};

const updateLibro = async (req, res) => {
  const errorValidacion = validarLibro(req.body);
  if (errorValidacion) return res.status(400).json({ error: errorValidacion });
  const { titulo, isbn, genero, anio_publicacion, id_autor } = req.body;
  try {
    // "disponible" no se toca aquí: solo cambia al prestar o devolver el libro
    const [result] = await pool.query(
      'UPDATE libros SET titulo = ?, isbn = ?, genero = ?, anio_publicacion = ?, id_autor = ? WHERE id = ?',
      [titulo, isbn, genero || null, anio_publicacion ?? null, id_autor, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Libro no encontrado' });
    const [rows] = await pool.query(`${SELECT_LIBRO} WHERE l.id = ?`, [req.params.id]);
    res.json(rows[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'El ISBN ya existe en el catálogo' });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ error: 'El id_autor especificado no existe' });
    }
    res.status(500).json({ error: 'Error al actualizar el libro', detalles: error.message });
  }
};

const deleteLibro = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM libros WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Libro no encontrado' });
    res.json({ mensaje: 'Libro eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar el libro', detalles: error.message });
  }
};

module.exports = { getLibros, getLibroById, createLibro, updateLibro, deleteLibro };
