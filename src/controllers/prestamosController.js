const pool = require('../config/db');

const getPrestamos = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, u.nombre AS usuario_nombre, u.apellidos AS usuario_apellidos, l.titulo AS libro_titulo 
      FROM prestamos p
      JOIN usuarios u ON p.id_usuario = u.id
      JOIN libros l ON p.id_libro = l.id
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los préstamos', detalles: error.message });
  }
};

const getPrestamoById = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, u.nombre AS usuario_nombre, u.apellidos AS usuario_apellidos, l.titulo AS libro_titulo 
      FROM prestamos p
      JOIN usuarios u ON p.id_usuario = u.id
      JOIN libros l ON p.id_libro = l.id
      WHERE p.id = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Préstamo no encontrado' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el préstamo', detalles: error.message });
  }
};

const createPrestamo = async (req, res) => {
  const { id_usuario, id_libro, fecha_prestamo, fecha_devolucion_prevista } = req.body;
  if (!id_usuario || !id_libro || !fecha_prestamo || !fecha_devolucion_prevista) {
    return res.status(400).json({ error: 'id_usuario, id_libro, fecha_prestamo y fecha_devolucion_prevista son obligatorios' });
  }
  try {
    const [libros] = await pool.query('SELECT disponible FROM libros WHERE id = ?', [id_libro]);
    if (libros.length === 0) return res.status(404).json({ error: 'El libro indicado no existe' });
    if (!libros[0].disponible) return res.status(400).json({ error: 'El libro ya se encuentra prestado' });

    const [result] = await pool.query(
      'INSERT INTO prestamos (id_usuario, id_libro, fecha_prestamo, fecha_devolucion_prevista, devuelto) VALUES (?, ?, ?, ?, FALSE)',
      [id_usuario, id_libro, fecha_prestamo, fecha_devolucion_prevista]
    );

    await pool.query('UPDATE libros SET disponible = FALSE WHERE id = ?', [id_libro]);

    res.status(201).json({
      id: result.insertId,
      id_usuario,
      id_libro,
      fecha_prestamo,
      fecha_devolucion_prevista,
      devuelto: false
    });
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ error: 'El usuario o libro especificado no existe' });
    }
    res.status(500).json({ error: 'Error al registrar el préstamo', detalles: error.message });
  }
};

const updatePrestamo = async (req, res) => {
  const { fecha_devolucion_prevista, devuelto } = req.body;
  try {
    const [prestamos] = await pool.query('SELECT * FROM prestamos WHERE id = ?', [req.params.id]);
    if (prestamos.length === 0) return res.status(404).json({ error: 'Préstamo no encontrado' });

    const prestamoActual = prestamos[0];
    const nuevoEstadoDevuelto = devuelto !== undefined ? devuelto : prestamoActual.devuelto;
    const nuevaFecha = fecha_devolucion_prevista || prestamoActual.fecha_devolucion_prevista;

    await pool.query(
      'UPDATE prestamos SET fecha_devolucion_prevista = ?, devuelto = ? WHERE id = ?',
      [nuevaFecha, nuevoEstadoDevuelto, req.params.id]
    );

    if (nuevoEstadoDevuelto) {
      await pool.query('UPDATE libros SET disponible = TRUE WHERE id = ?', [prestamoActual.id_libro]);
    }

    res.json({
      id: Number(req.params.id),
      id_usuario: prestamoActual.id_usuario,
      id_libro: prestamoActual.id_libro,
      fecha_prestamo: prestamoActual.fecha_prestamo,
      fecha_devolucion_prevista: nuevaFecha,
      devuelto: Boolean(nuevoEstadoDevuelto)
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el préstamo', detalles: error.message });
  }
};

const deletePrestamo = async (req, res) => {
  try {
    const [prestamos] = await pool.query('SELECT * FROM prestamos WHERE id = ?', [req.params.id]);
    if (prestamos.length === 0) return res.status(404).json({ error: 'Préstamo no encontrado' });

    if (!prestamos[0].devuelto) {
      await pool.query('UPDATE libros SET disponible = TRUE WHERE id = ?', [prestamos[0].id_libro]);
    }

    await pool.query('DELETE FROM prestamos WHERE id = ?', [req.params.id]);
    res.json({ mensaje: 'Préstamo eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar el préstamo', detalles: error.message });
  }
};

module.exports = { getPrestamos, getPrestamoById, createPrestamo, updatePrestamo, deletePrestamo };