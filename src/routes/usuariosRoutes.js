const express = require('express');
const router = express.Router();
const { getUsuarios, getUsuarioById, createUsuario, updateUsuario, deleteUsuario, getPrestamosDeUsuario } = require('../controllers/usuariosController');

router.get('/', getUsuarios);
router.get('/:id', getUsuarioById);
router.get('/:id/prestamos', getPrestamosDeUsuario);
router.post('/', createUsuario);
router.put('/:id', updateUsuario);
router.delete('/:id', deleteUsuario);

module.exports = router;