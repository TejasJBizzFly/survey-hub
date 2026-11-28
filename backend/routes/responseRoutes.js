import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { submitResponse, checkResponse } from '../controllers/responseController.js';

const router = Router();
router.use(authenticate);
router.post('/:surveyId', requireRole('respondent'), submitResponse);
router.get('/check/:surveyId', requireRole('respondent'), checkResponse);
export default router;
