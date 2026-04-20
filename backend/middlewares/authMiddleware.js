const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return res.status(401).json({
            error: 'Token requerido'
        });
    }

    const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : authHeader;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            error: 'Token inválido o expirado'
        });
    }
};

const soloAdmin = (req, res, next) => {
    if (!req.usuario) {
        return res.status(401).json({
            error: 'Usuario no autenticado'
        });
    }

    if (req.usuario.rol !== 'Administrador') {
        return res.status(403).json({
            error: 'Acceso denegado',
            detalle: 'Solo el administrador puede realizar esta acción'
        });
    }

    next();
};

module.exports = {
    verificarToken,
    soloAdmin
};