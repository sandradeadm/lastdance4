const express = require('express');
const router = express.Router();
const controller = require('../controller/usuarios.controller.js');
const authController = require('../controller/auth.controller.js');
const milddleware = require('../middleware/usuarios.milddleware.js');
const auth = require('../middleware/auth.middleware.js');

router.get('/',    auth.estaAutorizado('Administrador', 'Soporte'), controller.listarUsuarios);
router.get('/me',  controller.obtenerUsuario);

router.get('/grupos',          auth.estaAutorizado('Administrador', 'Soporte'), controller.grupos);
router.get('/roles',           auth.estaAutorizado('Administrador', 'Soporte'), controller.roles);
router.get('/usuarios-por-rol', auth.estaAutorizado('Administrador', 'Soporte'), controller.cargarUsuariosPorRol);

router.post(
  '/',
  auth.estaAutorizado('Administrador', 'Soporte'),
  milddleware.validarDatos,
  milddleware.passwordValidator,
  milddleware.validarErrores,
  authController.registrar
);

router.put('/:id/cambiar-grupo',  auth.estaAutorizado('Administrador', 'Soporte'), controller.cambiarGrupo);
router.put('/:id/cambiar-rol',    auth.estaAutorizado('Administrador'), controller.cambiarRol);
router.put('/:id/habilitar',      auth.estaAutorizado('Administrador', 'Soporte'), controller.habilitarUsuario);
router.put('/:id/desbloquear',    auth.estaAutorizado('Administrador', 'Soporte'), controller.desbloquearUsuario);
router.put('/:id/deshabilitar',   auth.estaAutorizado('Administrador'), controller.deshabilitarUsuario);

module.exports = router;