const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AdminModel = require('../models/adminModel');

const AdminController = {
    login: (req, res) => {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar username y password'
            });
        }

        AdminModel.obtenerUsuarioPorUsername(username, async (err, usuario) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }

            if (!usuario) {
                return res.status(401).json({
                    error: 'Credenciales inválidas'
                });
            }

            try {
                const passwordValido = await bcrypt.compare(password, usuario.password_hash);

                if (!passwordValido) {
                    return res.status(401).json({
                        error: 'Credenciales inválidas'
                    });
                }

                const token = jwt.sign(
                    {
                        id: usuario.id,
                        username: usuario.username,
                        rol: usuario.rol
                    },
                    process.env.JWT_SECRET,
                    { expiresIn: '8h' }
                );

                return res.json({
                    mensaje: 'Login exitoso',
                    token,
                    usuario: {
                        id: usuario.id,
                        username: usuario.username,
                        rol: usuario.rol
                    }
                });
            } catch (error) {
                return res.status(500).json({
                    error: 'Error interno',
                    detalle: error.message
                });
            }
        });
    },

    crearUsuario: async (req, res) => {
        const { username, password, rol } = req.body;

        if (!username || !password || !rol) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar username, password y rol'
            });
        }

        const rolesValidos = ['Administrador', 'RRHH'];
        if (!rolesValidos.includes(rol)) {
            return res.status(400).json({
                error: 'Rol inválido'
            });
        }

        try {
            const passwordHash = await bcrypt.hash(password, 10);

            AdminModel.crearUsuario(username, passwordHash, rol, (err) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json({
                    mensaje: 'Usuario creado con éxito'
                });
            });
        } catch (error) {
            res.status(500).json({
                error: 'Error interno',
                detalle: error.message
            });
        }
    },

    listarUsuarios: (req, res) => {
        AdminModel.obtenerUsuarios((err, resultados) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }

            res.json(resultados);
        });
    },

    obtenerUsuarioPorId: (req, res) => {
        const { id } = req.params;

        AdminModel.obtenerUsuarioPorId(id, (err, usuario) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }

            if (!usuario) {
                return res.status(404).json({
                    error: 'Usuario no encontrado'
                });
            }

            res.json(usuario);
        });
    },

    actualizarUsuario: (req, res) => {
        const { id } = req.params;
        const { username, rol } = req.body;

        if (!username || !rol) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar username y rol'
            });
        }

        const rolesValidos = ['Administrador', 'RRHH'];
        if (!rolesValidos.includes(rol)) {
            return res.status(400).json({
                error: 'Rol inválido'
            });
        }

        AdminModel.actualizarUsuario(id, username, rol, (err) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }

            res.json({
                mensaje: 'Usuario actualizado con éxito'
            });
        });
    },

    actualizarPassword: async (req, res) => {
        const { id } = req.params;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                error: 'Datos incompletos',
                detalle: 'Debe enviar password'
            });
        }

        try {
            const passwordHash = await bcrypt.hash(password, 10);

            AdminModel.actualizarPassword(id, passwordHash, (err) => {
                if (err) {
                    return res.status(500).json({
                        error: 'Error DB',
                        detalle: err.message
                    });
                }

                res.json({
                    mensaje: 'Contraseña actualizada con éxito'
                });
            });
        } catch (error) {
            res.status(500).json({
                error: 'Error interno',
                detalle: error.message
            });
        }
    },

    eliminarUsuario: (req, res) => {
        const { id } = req.params;

        AdminModel.eliminarUsuario(id, (err) => {
            if (err) {
                return res.status(500).json({
                    error: 'Error DB',
                    detalle: err.message
                });
            }

            res.json({
                mensaje: 'Usuario eliminado con éxito'
            });
        });
    }
};

module.exports = AdminController;