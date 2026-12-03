const pool = require('../config/db');
const { construirFiltros } = require('../utils/filtros');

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
  const { titulo, isbn, genero, anio_publicacion, disponible, id_autor } = req.body;
  if (!titulo || !isbn || !id_autor) {
    return res.status(400).json({ error: 'Título, ISBN e id_autor son obligatorios' });
  }
  try {
    const disp = disponible !== undefined ? Boolean(disponible) : true;
    const [result] = await pool.query(
      'INSERT INTO libros (titulo, isbn, genero, anio_publicacion, disponible, id_autor) VALUES (?, ?, ?, ?, ?, ?)',
      [titulo, isbn, genero || null, anio_publicacion || null, disp, id_autor]
    );
    res.status(201).json({ id: result.insertId, titulo, isbn, genero: genero || null, anio_publicacion: anio_publicacion || null, disponible: disp, id_autor });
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
  const { titulo, isbn, genero, anio_publicacion, disponible, id_autor } = req.body;
  if (!titulo || !isbn || !id_autor) {
    return res.status(400).json({ error: 'Título, ISBN e id_autor son obligatorios' });
  }
  try {
    // Si no se envía "disponible", se mantiene el valor actual (COALESCE)
    const disp = disponible !== undefined ? Boolean(disponible) : null;
    const [result] = await pool.query(
      'UPDATE libros SET titulo = ?, isbn = ?, genero = ?, anio_publicacion = ?, disponible = COALESCE(?, disponible), id_autor = ? WHERE id = ?',
      [titulo, isbn, genero || null, anio_publicacion || null, disp, id_autor, req.params.id]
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
