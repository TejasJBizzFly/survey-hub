import Survey from '../models/Survey.js';
import ResponseModel from '../models/Response.js';
import { validateSurvey } from '../utils/validation.js';

function ownerOrForbidden(survey, user) {
  if (!survey.createdBy.equals(user._id) || user.role !== 'admin') {
    const error = new Error('You do not have permission to manage this survey');
    error.status = 403;
    throw error;
  }
}

export async function createSurvey(req, res) {
  const data = validateSurvey(req.body);
  const survey = await Survey.create({ ...data, createdBy: req.user._id, status: req.body.status === 'published' ? 'published' : 'draft' });
  res.status(201).json({ survey });
}

export async function listSurveys(req, res) {
  const surveys = await Survey.find({ createdBy: req.user._id }).sort({ updatedAt: -1 });
  const withCounts = await Promise.all(surveys.map(async (survey) => {
    const count = await ResponseModel.countDocuments({ surveyId: survey._id });
    return { ...survey.toObject(), responseCount: count };
  }));
  res.json({ surveys: withCounts });
}

export async function availableSurveys(req, res) {
  const surveys = await Survey.find({ status: 'published' }).select('-createdBy').sort({ createdAt: -1 });
  res.json({ surveys });
}

export async function getSurvey(req, res) {
  const survey = await Survey.findById(req.params.id);
  if (!survey) return res.status(404).json({ message: 'Survey not found' });
  if (req.user.role === 'respondent' && survey.status !== 'published') {
    return res.status(403).json({ message: 'This survey is not available' });
  }
  if (req.user.role === 'admin') ownerOrForbidden(survey, req.user);
  res.json({ survey });
}

export async function updateSurvey(req, res) {
  const survey = await Survey.findById(req.params.id);
  if (!survey) return res.status(404).json({ message: 'Survey not found' });
  ownerOrForbidden(survey, req.user);
  if (survey.status !== 'draft') return res.status(400).json({ message: 'Only draft surveys can be edited' });
  const data = validateSurvey(req.body);
  Object.assign(survey, data);
  if (req.body.status === 'published') survey.status = 'published';
  await survey.save();
  res.json({ survey });
}

export async function deleteSurvey(req, res) {
  const survey = await Survey.findById(req.params.id);
  if (!survey) return res.status(404).json({ message: 'Survey not found' });
  ownerOrForbidden(survey, req.user);
  if (survey.status !== 'draft') return res.status(400).json({ message: 'Only draft surveys can be deleted' });
  await ResponseModel.deleteMany({ surveyId: survey._id });
  await survey.deleteOne();
  res.json({ message: 'Survey deleted' });
}

export async function publishSurvey(req, res) {
  const survey = await Survey.findById(req.params.id);
  if (!survey) return res.status(404).json({ message: 'Survey not found' });
  ownerOrForbidden(survey, req.user);
  if (survey.status === 'closed') return res.status(400).json({ message: 'A closed survey cannot be republished' });
  survey.status = 'published';
  await survey.save();
  res.json({ survey });
}

export async function closeSurvey(req, res) {
  const survey = await Survey.findById(req.params.id);
  if (!survey) return res.status(404).json({ message: 'Survey not found' });
  ownerOrForbidden(survey, req.user);
  if (survey.status !== 'published') return res.status(400).json({ message: 'Only published surveys can be closed' });
  survey.status = 'closed';
  await survey.save();
  res.json({ survey });
}
