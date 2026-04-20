const express = require('express');
const router = express.Router();
const NominaController = require('../controllers/nominaController');

// ==========================================
// COLABORADORES
// ==========================================
router.get('/colaboradores', NominaController.listarColaboradores);
router.post('/colaboradores', NominaController.altaColaborador);
router.put('/colaboradores/:id', NominaController.actualizarColaborador);
router.put('/colaboradores/:id/baja', NominaController.bajaColaborador);
router.put('/colaboradores/:id/reactivar', NominaController.reactivarColaborador);

// ==========================================
// NÓMINA
// ==========================================
router.post('/generar-nomina', NominaController.generarNomina);
router.get('/planillas', NominaController.listarPlanillas);
router.get('/planillas/tipo/:tipo', NominaController.listarPlanillasPorTipo);
router.get('/planillas/colaborador/:id_colaborador', NominaController.listarPlanillasPorColaborador);
router.get('/planillas/colaborador/:id_colaborador/tipo/:tipo', NominaController.listarPlanillasPorColaboradorYTipo);

// ==========================================
// PRODUCTIVIDAD
// ==========================================
router.post('/productividad', NominaController.registrarProductividad);
router.get('/productividad', NominaController.listarProductividad);

// ==========================================
// PRESTACIONES
// ==========================================

// Registro manual
router.post('/prestaciones', NominaController.registrarPrestacion);

// Registro automático
router.post('/prestaciones/automatica', NominaController.registrarPrestacionAutomatica);

// Listado
router.get('/prestaciones', NominaController.listarPrestaciones);

// ==========================================
// VACACIONES
// ==========================================

// Saldo de un colaborador
router.get('/vacaciones/saldo/:id_colaborador', NominaController.obtenerSaldoVacaciones);

// Saldo de todos los colaboradores
router.get('/vacaciones/saldos', NominaController.obtenerTodosLosSaldosVacaciones);

// Registrar uso de vacaciones
router.post('/vacaciones/uso', NominaController.registrarUsoVacaciones);

// Registrar ajuste de vacaciones
router.post('/vacaciones/ajuste', NominaController.registrarAjusteVacaciones);

// Historial / movimientos de vacaciones
router.get('/vacaciones/movimientos', NominaController.listarMovimientosVacaciones);

// ==========================================
// PERMISOS
// ==========================================

// Registrar permiso
router.post('/permisos', NominaController.registrarPermiso);

// Listar permisos
router.get('/permisos', NominaController.listarPermisos);

module.exports = router;