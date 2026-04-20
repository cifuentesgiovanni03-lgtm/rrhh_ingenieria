const db = require('../config/db');

const AdminModel = {
    crearUsuario: (username, passwordHash, rol, callback) => {
        db.query(
            'CALL sp_crear_usuario(?, ?, ?)',
            [username, passwordHash, rol],
            callback
        );
    },

    obtenerUsuarioPorUsername: (username, callback) => {
        db.query(
            'CALL sp_obtener_usuario_por_username(?)',
            [username],
            (err, resultados) => {
                if (err) return callback(err);

                if (!resultados || !resultados[0] || !resultados[0][0]) {
                    return callback(null, null);
                }

                callback(null, resultados[0][0]);
            }
        );
    },

    obtenerUsuarios: (callback) => {
        db.query('CALL sp_obtener_usuarios()', (err, resultados) => {
            if (err) return callback(err);
            callback(null, resultados[0] || []);
        });
    },

    obtenerUsuarioPorId: (id, callback) => {
        db.query(
            'CALL sp_obtener_usuario_por_id(?)',
            [id],
            (err, resultados) => {
                if (err) return callback(err);

                if (!resultados || !resultados[0] || !resultados[0][0]) {
                    return callback(null, null);
                }

                callback(null, resultados[0][0]);
            }
        );
    },

    actualizarUsuario: (id, username, rol, callback) => {
        db.query(
            'CALL sp_actualizar_usuario(?, ?, ?)',
            [id, username, rol],
            callback
        );
    },

    actualizarPassword: (id, passwordHash, callback) => {
        db.query(
            'CALL sp_actualizar_password_usuario(?, ?)',
            [id, passwordHash],
            callback
        );
    },

    eliminarUsuario: (id, callback) => {
        db.query('CALL sp_eliminar_usuario(?)', [id], callback);
    }
};

module.exports = AdminModel;