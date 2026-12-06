const express = require('express');
const cors = require('cors');
require('dotenv').config();

const usuariosRoutes = require('./routes/usuariosRoutes');
const autoresRoutes = require('./routes/autoresRoutes');
const librosRoutes = require('./routes/librosRoutes');
const prestamosRoutes = require('./routes/prestamosRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
// Si la petición no trae body JSON, se usa un objeto vacío (así la validación responde 400 y no 500)
app.use((req, res, next) => {
  if (req.body === undefined) req.body = {};
  next();
});

app.get('/', (req, res) => {
  res.json({
    mensaje: 'API RESTful Biblioteca - Grupo inf26dw1g09',
    endpoints: ['/usuarios', '/autores', '/libros', '/prestamos']
  });
});

app.use('/usuarios', usuariosRoutes);
app.use('/autores', autoresRoutes);
app.use('/libros', librosRoutes);
app.use('/prestamos', prestamosRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint no encontrado' });
});

// Errores no controlados (por ejemplo, un body con JSON mal escrito) -> respuesta en JSON
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});