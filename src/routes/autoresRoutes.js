const express = require('express');
const router = express.Router();
const { getAutores, getAutorById, createAutor, updateAutor, deleteAutor, getLibrosDeAutor } = require('../controllers/autoresController');

router.get('/', getAutores);
router.get('/:id', getAutorById);
router.get('/:id/libros', getLibrosDeAutor);
router.post('/', createAutor);
router.put('/:id', updateAutor);
router.delete('/:id', deleteAutor);

module.exports = router;