import Survey from '../models/Survey.js';
import ResponseModel from '../models/Response.js';

export async function submitResponse(req, res) {
  const survey = await Survey.findById(req.params.surveyId);
  if (!survey) return res.status(404).json({ message: 'Survey not found' });
  if (survey.status !== 'published') return res.status(400).json({ message: 'Only published surveys accept responses' });

  const submitted = req.body.answers;
  if (!Array.isArray(submitted)) return res.status(400).json({ message: 'Answers are required' });

  const answerMap = new Map(submitted.map((item) => [String(item.questionId), item.answer]));
  if (answerMap.size !== submitted.length) return res.status(400).json({ message: 'Duplicate question answers are not allowed' });

  const answers = [];
  for (const question of survey.questions) {
    const answer = answerMap.get(String(question._id));
    if (answer === undefined || (typeof answer === 'string' && answer.trim() === '') ) {
      if (question.required) return res.status(400).json({ message: `Answer is required: ${question.questionText}` });
      continue;
    }
    if (typeof answer !== 'string') return res.status(400).json({ message: 'Answers must be strings' });
    if (question.type === 'short-text') {
      answers.push({ questionId: question._id, answer: answer.trim() });
    } else if (!question.options.includes(answer)) {
      return res.status(400).json({ message: `Invalid answer for ${question.questionText}` });
    } else {
      answers.push({ questionId: question._id, answer });
    }
  }

  for (const item of submitted) {
    if (!survey.questions.some((question) => String(question._id) === String(item.questionId))) {
      return res.status(400).json({ message: 'An answer belongs to an unknown question' });
    }
  }

  const existing = await ResponseModel.findOne({ surveyId: survey._id, respondentId: req.user._id });
  if (existing) return res.status(409).json({ message: 'You have already submitted this survey' });

  const response = await ResponseModel.create({
    surveyId: survey._id,
    respondentId: req.user._id,
    answers
  });
  res.status(201).json({ message: 'Response submitted successfully', responseId: response._id });
}

export async function checkResponse(req, res) {
  const response = await ResponseModel.findOne({ surveyId: req.params.surveyId, respondentId: req.user._id });
  res.json({ submitted: Boolean(response) });
}

export async function surveyResults(req, res) {
  const survey = await Survey.findById(req.params.surveyId);
  if (!survey) return res.status(404).json({ message: 'Survey not found' });
  if (survey.createdBy.toString() !== req.user._id.toString() || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You do not have permission to view these results' });
  }

  const responses = await ResponseModel.find({ surveyId: survey._id })
    .populate('respondentId', 'name email')
    .sort({ submittedAt: -1 });
  const choiceQuestions = survey.questions
    .filter((question) => question.type === 'single-choice')
    .map((question) => {
      const counts = Object.fromEntries(question.options.map((option) => [option, 0]));
      let validResponses = 0;
      for (const response of responses) {
        const answer = response.answers.find((item) => item.questionId.equals(question._id));
        if (answer && Object.prototype.hasOwnProperty.call(counts, answer.answer)) {
          counts[answer.answer] += 1;
          validResponses += 1;
        }
      }
      return {
        questionId: question._id,
        questionText: question.questionText,
        options: question.options.map((option) => ({
          label: option,
          count: counts[option],
          percentage: validResponses ? Math.round((counts[option] / validResponses) * 100) : 0
        }))
      };
    });

  const submissions = responses.map((response) => ({
    id: response._id,
    respondent: response.respondentId?.name || 'Respondent',
    submittedAt: response.submittedAt,
    answers: survey.questions.map((question) => {
      const answer = response.answers.find((item) => item.questionId.equals(question._id));
      return {
        questionId: question._id,
        questionText: question.questionText,
        type: question.type,
        answer: answer?.answer ?? ''
      };
    })
  }));

  res.json({ survey: { id: survey._id, title: survey.title, status: survey.status }, totalResponses: responses.length, choiceQuestions, submissions });
}
