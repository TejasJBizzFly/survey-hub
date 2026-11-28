export function validateSurvey(payload) {
  const title = payload.title?.trim();
  if (!title) throw Object.assign(new Error('Survey title is required'), { status: 400 });
  if (!Array.isArray(payload.questions) || payload.questions.length === 0) {
    throw Object.assign(new Error('At least one question is required'), { status: 400 });
  }

  const questions = payload.questions.map((question) => {
    if (!question.questionText?.trim()) {
      throw Object.assign(new Error('Question text is required'), { status: 400 });
    }
    if (!['short-text', 'single-choice'].includes(question.type)) {
      throw Object.assign(new Error('Invalid question type'), { status: 400 });
    }
    if (question.type === 'single-choice') {
      const options = (question.options || []).map((option) => option.trim()).filter(Boolean);
      if (options.length < 2) {
        throw Object.assign(new Error('Single-choice questions need at least two options'), { status: 400 });
      }
      return { questionText: question.questionText.trim(), type: question.type, options, required: Boolean(question.required) };
    }
    return { questionText: question.questionText.trim(), type: 'short-text', options: [], required: Boolean(question.required) };
  });

  return { title, description: payload.description?.trim() || '', questions };
}
