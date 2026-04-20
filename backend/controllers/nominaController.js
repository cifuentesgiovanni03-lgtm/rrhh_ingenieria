const NominaModel = require('../models/nominaModel');

const NominaController = {
    // ==========================================
    // COLABORADORES
    // ==========================================
    listarColaboradores: (req, res) => {
        NominaModel.obtenerColaboradores((err, resultados) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }
            res.json(resultados);
        });
    },

    altaColaborador: (req, res) => {
        const {
            nombre,
            dpi,
            salario_base,
            fecha_ingreso,
            cargo,
            departamento
        } = req.body;

        if (!nombre || !dpi || !salario_base || !fecha_ingreso || !cargo || !departamento) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar nombre, dpi, salario_base, fecha_ingreso, cargo y departamento'
            });
        }

        NominaModel.altaColaborador(
            nombre,
            dpi,
            salario_base,
            fecha_ingreso,
            cargo,
            departamento,
            (err) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json({
                    mensaje: 'Colaborador agregado con éxito'
                });
            }
        );
    },

    actualizarColaborador: (req, res) => {
        const { id } = req.params;
        const {
            nombre,
            dpi,
            salario_base,
            fecha_ingreso,
            cargo,
            departamento
        } = req.body;

        if (!nombre || !dpi || !salario_base || !fecha_ingreso || !cargo || !departamento) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar nombre, dpi, salario_base, fecha_ingreso, cargo y departamento'
            });
        }

        NominaModel.actualizarColaborador(
            id,
            nombre,
            dpi,
            salario_base,
            fecha_ingreso,
            cargo,
            departamento,
            (err) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json({
                    mensaje: 'Colaborador actualizado con éxito'
                });
            }
        );
    },

    bajaColaborador: (req, res) => {
        const { id } = req.params;

        NominaModel.bajaColaborador(id, (err) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }

            res.json({
                mensaje: 'Colaborador dado de baja correctamente'
            });
        });
    },

    reactivarColaborador: (req, res) => {
        const { id } = req.params;

        NominaModel.reactivarColaborador(id, (err) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }

            res.json({
                mensaje: 'Colaborador reactivado correctamente'
            });
        });
    },

    // ==========================================
    // NÓMINA
    // ==========================================
    generarNomina: (req, res) => {
        const {
            fecha,
            tipo,
            aplica_isr = 0,
            aplica_irtra = 0,
            aplica_intecap = 0,
            mes_anio
        } = req.body;

        if (!fecha || !tipo || !mes_anio) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar fecha, tipo y mes_anio'
            });
        }

        const tiposValidos = ['Semanal', 'Quincenal', 'Mensual'];

        if (!tiposValidos.includes(tipo)) {
            return res.status(400).json({
                error: 'Tipo inválido',
                detalle: 'El tipo debe ser Semanal, Quincenal o Mensual'
            });
        }

        NominaModel.generarNomina(
            fecha,
            tipo,
            Number(aplica_isr) ? 1 : 0,
            Number(aplica_irtra) ? 1 : 0,
            Number(aplica_intecap) ? 1 : 0,
            mes_anio,
            (err) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json({
                    mensaje: `Planilla ${tipo} generada con éxito`,
                    configuracion: {
                        aplica_isr: Number(aplica_isr) ? 1 : 0,
                        aplica_irtra: Number(aplica_irtra) ? 1 : 0,
                        aplica_intecap: Number(aplica_intecap) ? 1 : 0,
                        mes_anio
                    }
                });
            }
        );
    },

    listarPlanillas: (req, res) => {
        NominaModel.obtenerPlanillasGeneradas((err, resultados) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }
            res.json(resultados);
        });
    },

    listarPlanillasPorTipo: (req, res) => {
        const { tipo } = req.params;
        const tiposValidos = ['Semanal', 'Quincenal', 'Mensual'];

        if (!tiposValidos.includes(tipo)) {
            return res.status(400).json({
                error: 'Tipo inválido',
                detalle: 'El tipo debe ser Semanal, Quincenal o Mensual'
            });
        }

        NominaModel.obtenerPlanillasPorTipo(tipo, (err, resultados) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }
            res.json(resultados);
        });
    },

    listarPlanillasPorColaborador: (req, res) => {
        const { id_colaborador } = req.params;

        NominaModel.obtenerPlanillasPorColaborador(id_colaborador, (err, resultados) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }
            res.json(resultados);
        });
    },

    listarPlanillasPorColaboradorYTipo: (req, res) => {
        const { id_colaborador, tipo } = req.params;
        const tiposValidos = ['Semanal', 'Quincenal', 'Mensual'];

        if (!tiposValidos.includes(tipo)) {
            return res.status(400).json({
                error: 'Tipo inválido',
                detalle: 'El tipo debe ser Semanal, Quincenal o Mensual'
            });
        }

        NominaModel.obtenerPlanillasPorColaboradorYTipo(id_colaborador, tipo, (err, resultados) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }
            res.json(resultados);
        });
    },

    // ==========================================
    // PRODUCTIVIDAD
    // ==========================================
    registrarProductividad: (req, res) => {
        const { id_colaborador, mes_anio, horas_extras, dias_ausencia } = req.body;

        if (!id_colaborador || !mes_anio) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar id_colaborador y mes_anio'
            });
        }

        NominaModel.registrarProductividad(
            id_colaborador,
            mes_anio,
            horas_extras || 0,
            dias_ausencia || 0,
            (err) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json({
                    mensaje: 'Productividad registrada con éxito'
                });
            }
        );
    },

    listarProductividad: (req, res) => {
        NominaModel.obtenerProductividad((err, resultados) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }
            res.json(resultados);
        });
    },

    // ==========================================
    // PRESTACIONES
    // ==========================================
    registrarPrestacion: (req, res) => {
        const {
            id_colaborador,
            tipo_prestacion,
            monto,
            fecha_pago,
            fecha_corte,
            observacion
        } = req.body;

        if (!id_colaborador || !tipo_prestacion || monto === undefined || !fecha_pago || !fecha_corte) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar id_colaborador, tipo_prestacion, monto, fecha_pago y fecha_corte'
            });
        }

        const tiposValidos = ['Bono 14', 'Aguinaldo', 'Vacaciones', 'Indemnizacion'];

        if (!tiposValidos.includes(tipo_prestacion)) {
            return res.status(400).json({
                error: 'Tipo inválido',
                detalle: 'El tipo_prestacion no es válido'
            });
        }

        if (Number(monto) < 0) {
            return res.status(400).json({
                error: 'Monto inválido',
                detalle: 'El monto no puede ser negativo'
            });
        }

        NominaModel.registrarPrestacion(
            id_colaborador,
            tipo_prestacion,
            Number(monto),
            fecha_pago,
            fecha_corte,
            observacion || 'Registro manual',
            (err) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json({
                    mensaje: 'Prestación registrada manualmente con éxito'
                });
            }
        );
    },

    registrarPrestacionAutomatica: (req, res) => {
        const {
            id_colaborador,
            tipo_prestacion,
            fecha_pago,
            fecha_corte,
            aplica_indemnizacion = 0
        } = req.body;

        if (!id_colaborador || !tipo_prestacion || !fecha_pago || !fecha_corte) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar id_colaborador, tipo_prestacion, fecha_pago y fecha_corte'
            });
        }

        const tiposValidos = ['Bono 14', 'Aguinaldo', 'Vacaciones', 'Indemnizacion'];

        if (!tiposValidos.includes(tipo_prestacion)) {
            return res.status(400).json({
                error: 'Tipo inválido',
                detalle: 'El tipo_prestacion no es válido'
            });
        }

        NominaModel.registrarPrestacionAutomatica(
            id_colaborador,
            tipo_prestacion,
            fecha_pago,
            fecha_corte,
            Number(aplica_indemnizacion) ? 1 : 0,
            (err) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json({
                    mensaje: 'Prestación calculada y registrada automáticamente con éxito'
                });
            }
        );
    },

    listarPrestaciones: (req, res) => {
        NominaModel.obtenerPrestaciones((err, resultados) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }
            res.json(resultados);
        });
    },

    // ==========================================
    // VACACIONES
    // ==========================================
    obtenerSaldoVacaciones: (req, res) => {
        const { id_colaborador } = req.params;
        const { fecha_corte } = req.query;

        if (!id_colaborador || !fecha_corte) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar id_colaborador y fecha_corte'
            });
        }

        NominaModel.obtenerSaldoVacaciones(
            id_colaborador,
            fecha_corte,
            (err, resultado) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json(resultado);
            }
        );
    },

    obtenerTodosLosSaldosVacaciones: (req, res) => {
        const { fecha_corte } = req.query;

        if (!fecha_corte) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar fecha_corte'
            });
        }

        NominaModel.obtenerTodosLosSaldosVacaciones(
            fecha_corte,
            (err, resultados) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json(resultados);
            }
        );
    },

    registrarUsoVacaciones: (req, res) => {
        const {
            id_colaborador,
            dias,
            fecha_movimiento,
            observacion
        } = req.body;

        if (!id_colaborador || !dias || !fecha_movimiento) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar id_colaborador, dias y fecha_movimiento'
            });
        }

        if (Number(dias) <= 0) {
            return res.status(400).json({
                error: 'Días inválidos',
                detalle: 'Los días deben ser mayores a cero'
            });
        }

        NominaModel.registrarUsoVacaciones(
            id_colaborador,
            Number(dias),
            fecha_movimiento,
            observacion || 'Uso de vacaciones',
            (err) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json({
                    mensaje: 'Uso de vacaciones registrado con éxito'
                });
            }
        );
    },

    registrarAjusteVacaciones: (req, res) => {
        const {
            id_colaborador,
            dias,
            fecha_movimiento,
            observacion
        } = req.body;

        if (!id_colaborador || dias === undefined || !fecha_movimiento) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar id_colaborador, dias y fecha_movimiento'
            });
        }

        NominaModel.registrarAjusteVacaciones(
            id_colaborador,
            Number(dias),
            fecha_movimiento,
            observacion || 'Ajuste de vacaciones',
            (err) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json({
                    mensaje: 'Ajuste de vacaciones registrado con éxito'
                });
            }
        );
    },

    listarMovimientosVacaciones: (req, res) => {
        NominaModel.obtenerMovimientosVacaciones((err, resultados) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }
            res.json(resultados);
        });
    },

    // ==========================================
    // PERMISOS
    // ==========================================
    registrarPermiso: (req, res) => {
    const {
        id_colaborador,
        tipo_permiso,
        fecha_inicio,
        fecha_fin,
        motivo
    } = req.body;

    if (!id_colaborador || !tipo_permiso || !fecha_inicio || !fecha_fin) {
        return res.status(400).json({
            error: 'Datos incompletos',
            detalle: 'Debe enviar id_colaborador, tipo_permiso, fecha_inicio y fecha_fin'
        });
    }

    const tiposValidos = ['Con goce', 'Sin goce'];

    if (!tiposValidos.includes(tipo_permiso)) {
        return res.status(400).json({
            error: 'Tipo inválido',
            detalle: 'El tipo_permiso debe ser "Con goce" o "Sin goce"'
        });
    }

    NominaModel.registrarPermiso(
        id_colaborador,
        tipo_permiso,
        fecha_inicio,
        fecha_fin,
        motivo || '',
        (err) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }

            res.json({
                mensaje: 'Permiso registrado con éxito'
            });
        }
    );
},

    listarPermisos: (req, res) => {
        NominaModel.obtenerPermisos((err, resultados) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }
            res.json(resultados);
        });
    }
};

module.exports = NominaController;