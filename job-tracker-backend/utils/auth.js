const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'careertrack-dev-secret-change-me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function hashPassword(password) {
    return bcrypt.hash(password, 10);
}

function verifyPassword(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
}

function signToken(user) {
    return jwt.sign({ sub: String(user._id) }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Shape sent to the client — never expose the password hash.
function publicUser(user) {
    return {
        id: String(user._id),
        name: user.name,
        email: user.email,
        isDemo: Boolean(user.isDemo),
    };
}

module.exports = { JWT_SECRET, hashPassword, verifyPassword, signToken, publicUser };
