const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../utils/auth');

// Requires a valid `Authorization: Bearer <token>` header and sets req.userId.
function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Please log in to continue.' });
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.userId = payload.sub;
        next();
    } catch {
        return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
    }
}

module.exports = requireAuth;
