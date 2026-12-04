import { Router } from 'express';
import { getProfile, login, logout, register } from '../controllers/authController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const authRouter = Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.get('/profile', verifyToken, getProfile);
authRouter.post('/logout', logout);

export default authRouter;
