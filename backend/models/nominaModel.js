const db = require('../config/db');

const NominaModel = {
    // ==========================================
    // COLABORADORES
    // ==========================================
    obtenerColaboradores: (callback) => {
        db.query('CALL sp_obtener_colaboradores()', (err, resultados) => {
            if (err) return callback(err);
            callback(null, resultados[0]);
        });
    },

    altaColaborador: (nombre, dpi, salario_base, fecha_ingreso, cargo, departamento, callback) => {
        db.query(
            'CALL sp_alta_colaborador(?, ?, ?, ?, ?, ?)',
            [nombre, dpi, salario_base, fecha_ingreso, cargo, departamento],
            callback
        );
    },

    actualizarColaborador: (
        id,
        nombre,
        dpi,
        salario_base,
        fecha_ingreso,
        cargo,
        departamento,
        callback
    ) => {
        db.query(
            'CALL sp_actualizar_colaborador(?, ?, ?, ?, ?, ?, ?)',
            [id, nombre, dpi, salario_base, fecha_ingreso, cargo, departamento],
            callback
        );
    },

    bajaColaborador: (id, callback) => {
        db.query('CALL sp_baja_colaborador(?)', [id], callback);
    },

    reactivarColaborador: (id, callback) => {
        db.query('CALL sp_reactivar_colaborador(?)', [id], callback);
    },

    // ==========================================
    // NÓMINA
    // ==========================================
    generarNomina: (
        fecha,
        tipo,
        aplica_isr,
        aplica_irtra,
        aplica_intecap,
        mes_anio,
        callback
    ) => {
        db.query(
            'CALL sp_generar_nomina(?, ?, ?, ?, ?, ?)',
            [fecha, tipo, aplica_isr, aplica_irtra, aplica_intecap, mes_anio],
            callback
        );
    },

    obtenerPlanillasGeneradas: (callback) => {
        db.query('CALL sp_obtener_planillas()', (err, resultados) => {
            if (err) return callback(err);
            callback(null, resultados[0]);
        });
    },

    obtenerPlanillasPorTipo: (tipo, callback) => {
        db.query(
            'CALL sp_obtener_planillas_por_tipo(?)',
            [tipo],
            (err, resultados) => {
                if (err) return callback(err);
                callback(null, resultados[0]);
            }
        );
    },

    obtenerPlanillasPorColaborador: (id_colaborador, callback) => {
        db.query(
            'CALL sp_obtener_planillas_por_colaborador(?)',
            [id_colaborador],
            (err, resultados) => {
                if (err) return callback(err);
                callback(null, resultados[0]);
            }
        );
    },

    obtenerPlanillasPorColaboradorYTipo: (id_colaborador, tipo, callback) => {
        db.query(
            'CALL sp_obtener_planillas_por_colaborador_y_tipo(?, ?)',
            [id_colaborador, tipo],
            (err, resultados) => {
                if (err) return callback(err);
                callback(null, resultados[0]);
            }
        );
    },

    // ==========================================
    // PRODUCTIVIDAD
    // ==========================================
    registrarProductividad: (id_colaborador, mes_anio, horas_extras, dias_ausencia, callback) => {
        db.query(
            'CALL sp_registrar_productividad(?, ?, ?, ?)',
            [id_colaborador, mes_anio, horas_extras, dias_ausencia],
            callback
        );
    },

    obtenerProductividad: (callback) => {
        db.query('CALL sp_obtener_productividad()', (err, resultados) => {
            if (err) return callback(err);
            callback(null, resultados[0]);
        });
    },

    // ==========================================
    // PRESTACIONES
    // ==========================================
    registrarPrestacion: (
        id_colaborador,
        tipo_prestacion,
        monto,
        fecha_pago,
        fecha_corte,
        observacion,
        callback
    ) => {
        db.query(
            'CALL sp_registrar_prestacion(?, ?, ?, ?, ?, ?)',
            [
                id_colaborador,
                tipo_prestacion,
                monto,
                fecha_pago,
                fecha_corte,
                observacion
            ],
            callback
        );
    },

    registrarPrestacionAutomatica: (
        id_colaborador,
        tipo_prestacion,
        fecha_pago,
        fecha_corte,
        aplica_indemnizacion,
        callback
    ) => {
        db.query(
            'CALL sp_registrar_prestacion_automatica(?, ?, ?, ?, ?)',
            [
                id_colaborador,
                tipo_prestacion,
                fecha_pago,
                fecha_corte,
                aplica_indemnizacion
            ],
            callback
        );
    },

    obtenerPrestaciones: (callback) => {
        db.query('CALL sp_obtener_prestaciones()', (err, resultados) => {
            if (err) return callback(err);
            callback(null, resultados[0]);
        });
    },

    // ==========================================
    // VACACIONES
    // ==========================================
    obtenerSaldoVacaciones: (id_colaborador, fecha_corte, callback) => {
        db.query(
            'CALL sp_obtener_saldo_vacaciones(?, ?)',
            [id_colaborador, fecha_corte],
            (err, resultados) => {
                if (err) return callback(err);
                callback(null, resultados[0][0] || null);
            }
        );
    },

    obtenerTodosLosSaldosVacaciones: (fecha_corte, callback) => {
        db.query(
            'CALL sp_obtener_todos_los_saldos_vacaciones(?)',
            [fecha_corte],
            (err, resultados) => {
                if (err) return callback(err);
                callback(null, resultados[0]);
            }
        );
    },

    registrarUsoVacaciones: (id_colaborador, dias, fecha_movimiento, observacion, callback) => {
        db.query(
            'CALL sp_registrar_uso_vacaciones(?, ?, ?, ?)',
            [id_colaborador, dias, fecha_movimiento, observacion],
            callback
        );
    },

    registrarAjusteVacaciones: (id_colaborador, dias, fecha_movimiento, observacion, callback) => {
        db.query(
            'CALL sp_registrar_ajuste_vacaciones(?, ?, ?, ?)',
            [id_colaborador, dias, fecha_movimiento, observacion],
            callback
        );
    },

    obtenerMovimientosVacaciones: (callback) => {
        db.query('CALL sp_obtener_movimientos_vacaciones()', (err, resultados) => {
            if (err) return callback(err);
            callback(null, resultados[0]);
        });
    },

    // ==========================================
    // PERMISOS
    // ==========================================
    registrarPermiso: (
    id_colaborador,
    tipo_permiso,
    fecha_inicio,
    fecha_fin,
    motivo,
    callback
) => {
    db.query(
        'CALL sp_registrar_permiso(?, ?, ?, ?, ?)',
        [id_colaborador, tipo_permiso, fecha_inicio, fecha_fin, motivo],
        callback
    );
},

    obtenerPermisos: (callback) => {
        db.query('CALL sp_obtener_permisos()', (err, resultados) => {
            if (err) return callback(err);
            callback(null, resultados[0]);
        });
    }
};

module.exports = NominaModel;