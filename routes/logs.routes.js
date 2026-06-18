const express = require('express');
const router = express.Router();
const controller = require('../controller/logs.controller.js');
const auth = require('../middleware/auth.middleware.js');

router.get('/',
  auth.estaAutorizado('Administrador', 'Auditor'),
  controller.obternerLogs
);

router.get('/ultimos',
  auth.estaAutorizado('Administrador', 'Auditor', 'Profesor', 'Preceptor', 'Soporte'),
  controller.ultimosLogs
);

router.post('/', controller.hacerLog);

module.exports = router;