import { verifyToken } from './jwt.js';
import { User } from '../db/models/index.js';

export async function getUserFromRequest(req) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }

    const token = authHeader.split(' ')[1];

    let userId;
    try {
        userId = verifyToken(token).userId;
    } catch {
        return null;
    }

    return User.findByPk(userId, {
        attributes: ['id', 'email', 'role']
    });
}