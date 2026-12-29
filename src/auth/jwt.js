import jwt from 'jsonwebtoken';
import env from '../config/env.cjs';

const { config } = env;

export function generateToken(userId) {
    return jwt.sign({ userId }, config.jwtSecret, {
        algorithm: 'HS256',
        expiresIn: config.jwtExpiresIn
    });
}

export function verifyToken(token) {
    const payload = jwt.verify(token, config.jwtSecret, {
        algorithms: ['HS256']
    });

    if (!Number.isInteger(payload.userId) || payload.userId <= 0) {
        throw new Error('Invalid user ID');
    }

    return payload;
}