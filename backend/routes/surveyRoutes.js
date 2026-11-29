import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import {
  createSurvey, listSurveys, responseActivity, availableSurveys, getSurvey, updateSurvey,
  deleteSurvey, publishSurvey, closeSurvey
} from '../controllers/surveyController.js';
import { surveyResults } from '../controllers/responseController.js';

const router = Router();
router.use(authenticate);
router.post('/', requireRole('admin'), createSurvey);
router.get('/', requireRole('admin'), listSurveys);
router.get('/activity', requireRole('admin'), responseActivity);
router.get('/available', requireRole('respondent'), availableSurveys);
router.get('/:surveyId/results', requireRole('admin'), surveyResults);
router.get('/:id', getSurvey);
router.put('/:id', requireRole('admin'), updateSurvey);
router.delete('/:id', requireRole('admin'), deleteSurvey);
router.patch('/:id/publish', requireRole('admin'), publishSurvey);
router.patch('/:id/close', requireRole('admin'), closeSurvey);
export default router;
