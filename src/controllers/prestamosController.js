const pool = require('../config/db');
const { construirFiltros } = require('../utils/filtros');
const { esEnteroPositivo, esFecha, esBooleano } = require('../utils/validacion');

const SELECT_PRESTAMO = `
  SELECT p.*, u.nombre AS usuario_nombre, u.apellidos AS usuario_apellidos, l.titulo AS libro_titulo
  FROM prestamos p
  JOIN usuarios u ON p.id_usuario = u.id
  JOIN libros l ON p.id_libro = l.id
`;

// Filtros: ?devuelto=true|false, ?id_usuario=, ?id_libro=
const getPrestamos = async (req, res) => {
  const filtros = construirFiltros(req.query, [
    { param: 'devuelto', columna: 'p.devuelto', tipo: 'booleano' },
    { param: 'id_usuario', columna: 'p.id_usuario', tipo: 'entero' },
    { param: 'id_libro', columna: 'p.id_libro', tipo: 'entero' }
  ]);
  if (filtros.error) return res.status(400).json({ error: filtros.error });
  try {
    const [rows] = await pool.query(`${SELECT_PRESTAMO}${filtros.where}`, filtros.valores);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los préstamos', detalles: error.message });
  }
};

const getPrestamoById = async (req, res) => {
  try {
    const [rows] = await pool.query(`${SELECT_PRESTAMO} WHERE p.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Préstamo no encontrado' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el préstamo', detalles: error.message });
  }
};

// Los préstamos modifican dos tablas (prestamos y libros.disponible),
// así que se hacen dentro de una transacción: o se guarda todo o nada.

const createPrestamo = async (req, res) => {
  const { id_usuario, id_libro, fecha_prestamo, fecha_devolucion_prevista } = req.body;
  if (!id_usuario || !id_libro || !fecha_prestamo || !fecha_devolucion_prevista) {
    return res.status(400).json({ error: 'id_usuario, id_libro, fecha_prestamo y fecha_devolucion_prevista son obligatorios' });
  }
  if (!esEnteroPositivo(id_usuario) || !esEnteroPositivo(id_libro)) {
    return res.status(400).json({ error: 'id_usuario e id_libro deben ser números enteros positivos' });
  }
  if (!esFecha(fecha_prestamo) || !esFecha(fecha_devolucion_prevista)) {
    return res.status(400).json({ error: 'Las fechas deben tener el formato AAAA-MM-DD' });
  }
  // Las fechas AAAA-MM-DD se pueden comparar como texto
  if (fecha_devolucion_prevista < fecha_prestamo) {
    return res.status(400).json({ error: 'fecha_devolucion_prevista no puede ser anterior a fecha_prestamo' });
  }
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [usuarios] = await conn.query('SELECT id FROM usuarios WHERE id = ?', [id_usuario]);
    if (usuarios.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'El usuario indicado no existe' });
    }

    // FOR UPDATE bloquea la fila del libro para que no se preste dos veces a la vez
    const [libros] = await conn.query('SELECT disponible FROM libros WHERE id = ? FOR UPDATE', [id_libro]);
    if (libros.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'El libro indicado no existe' });
    }
    if (!libros[0].disponible) {
      await conn.rollback();
      return res.status(400).json({ error: 'El libro ya se encuentra prestado' });
    }

    const [result] = await conn.query(
      'INSERT INTO prestamos (id_usuario, id_libro, fecha_prestamo, fecha_devolucion_prevista, devuelto) VALUES (?, ?, ?, ?, FALSE)',
      [id_usuario, id_libro, fecha_prestamo, fecha_devolucion_prevista]
    );
    await conn.query('UPDATE libros SET disponible = FALSE WHERE id = ?', [id_libro]);

    await conn.commit();
    const [rows] = await pool.query(`${SELECT_PRESTAMO} WHERE p.id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) {
    if (conn) await conn.rollback().catch(() => {});
    res.status(500).json({ error: 'Error al registrar el préstamo', detalles: error.message });
  } finally {
    if (conn) conn.release();
  }
};

const updatePrestamo = async (req, res) => {
  const { fecha_devolucion_prevista, devuelto } = req.body;
  if (fecha_devolucion_prevista === undefined && devuelto === undefined) {
    return res.status(400).json({ error: 'Hay que enviar fecha_devolucion_prevista y/o devuelto' });
  }
  if (devuelto !== undefined && !esBooleano(devuelto)) {
    return res.status(400).json({ error: 'devuelto debe ser true o false (sin comillas)' });
  }
  if (fecha_devolucion_prevista !== undefined && !esFecha(fecha_devolucion_prevista)) {
    return res.status(400).json({ error: 'fecha_devolucion_prevista debe tener el formato AAAA-MM-DD' });
  }
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [prestamos] = await conn.query('SELECT * FROM prestamos WHERE id = ? FOR UPDATE', [req.params.id]);
    if (prestamos.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Préstamo no encontrado' });
    }

    const actual = prestamos[0];
    const estabaDevuelto = Boolean(actual.devuelto);
    const nuevoDevuelto = devuelto !== undefined ? devuelto : estabaDevuelto;
    const nuevaFecha = fecha_devolucion_prevista || actual.fecha_devolucion_prevista;
    if (nuevaFecha < actual.fecha_prestamo) {
      await conn.rollback();
      return res.status(400).json({ error: 'fecha_devolucion_prevista no puede ser anterior a fecha_prestamo' });
    }

    if (estabaDevuelto && !nuevoDevuelto) {
      // Se "reabre" el préstamo: el libro tiene que estar libre y pasa a no disponible
      const [libros] = await conn.query('SELECT disponible FROM libros WHERE id = ? FOR UPDATE', [actual.id_libro]);
      if (!libros[0].disponible) {
        await conn.rollback();
        return res.status(400).json({ error: 'El libro está prestado en otro préstamo activo' });
      }
      await conn.query('UPDATE libros SET disponible = FALSE WHERE id = ?', [actual.id_libro]);
    } else if (!estabaDevuelto && nuevoDevuelto) {
      // Se devuelve el libro: vuelve a estar disponible
      await conn.query('UPDATE libros SET disponible = TRUE WHERE id = ?', [actual.id_libro]);
    }

    await conn.query(
      'UPDATE prestamos SET fecha_devolucion_prevista = ?, devuelto = ? WHERE id = ?',
      [nuevaFecha, nuevoDevuelto, req.params.id]
    );

    await conn.commit();
    const [rows] = await pool.query(`${SELECT_PRESTAMO} WHERE p.id = ?`, [req.params.id]);
    res.json(rows[0]);
  } catch (error) {
    if (conn) await conn.rollback().catch(() => {});
    res.status(500).json({ error: 'Error al actualizar el préstamo', detalles: error.message });
  } finally {
    if (conn) conn.release();
  }
};

const deletePrestamo = async (req, res) => {
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [prestamos] = await conn.query('SELECT * FROM prestamos WHERE id = ? FOR UPDATE', [req.params.id]);
    if (prestamos.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Préstamo no encontrado' });
    }

    // Si el préstamo seguía activo, el libro queda libre otra vez
    if (!prestamos[0].devuelto) {
      await conn.query('UPDATE libros SET disponible = TRUE WHERE id = ?', [prestamos[0].id_libro]);
    }
    await conn.query('DELETE FROM prestamos WHERE id = ?', [req.params.id]);

    await conn.commit();
    res.json({ mensaje: 'Préstamo eliminado correctamente' });
  } catch (error) {
    if (conn) await conn.rollback().catch(() => {});
    res.status(500).json({ error: 'Error al eliminar el préstamo', detalles: error.message });
  } finally {
    if (conn) conn.release();
  }
};

module.exports = { getPrestamos, getPrestamoById, createPrestamo, updatePrestamo, deletePrestamo };
