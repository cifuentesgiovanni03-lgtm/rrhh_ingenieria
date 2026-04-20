const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const { verificarToken, soloAdmin } = require('../middlewares/authMiddleware');

// Login público
router.post('/login', AdminController.login);

// CRUD de usuarios protegido para admin
router.post('/usuarios', verificarToken, soloAdmin, AdminController.crearUsuario);
router.get('/usuarios', verificarToken, soloAdmin, AdminController.listarUsuarios);
router.get('/usuarios/:id', verificarToken, soloAdmin, AdminController.obtenerUsuarioPorId);
router.put('/usuarios/:id', verificarToken, soloAdmin, AdminController.actualizarUsuario);
router.put('/usuarios/:id/password', verificarToken, soloAdmin, AdminController.actualizarPassword);
router.delete('/usuarios/:id', verificarToken, soloAdmin, AdminController.eliminarUsuario);

module.exports = router;