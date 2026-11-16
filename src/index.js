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

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});