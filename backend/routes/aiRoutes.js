import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { generateQuestions } from '../controllers/aiController.js';

const router = Router();
router.use(authenticate, requireRole('admin'));
router.post('/generate-questions', generateQuestions);

export default router;
