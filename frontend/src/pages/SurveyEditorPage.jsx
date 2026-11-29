// import { useEffect, useState } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
// import api from '../services/api';
// import Loading from '../components/Loading';

// const blankQuestion = () => ({ questionText: '', type: 'short-text', options: ['', ''], required: false });

// export default function SurveyEditorPage() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [title, setTitle] = useState('');
//   const [description, setDescription] = useState('');
//   const [questions, setQuestions] = useState([blankQuestion()]);
//   const [loading, setLoading] = useState(Boolean(id));
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     if (!id) return;
//     api.get(`/surveys/${id}`).then(({ data }) => {
//       setTitle(data.survey.title);
//       setDescription(data.survey.description);
//       setQuestions(data.survey.questions.map((q) => ({ questionText: q.questionText, type: q.type, options: q.options?.length ? q.options : ['', ''], required: q.required })));
//     }).catch((err) => setError(err.response?.data?.message || 'Unable to load survey')).finally(() => setLoading(false));
//   }, [id]);

//   function updateQuestion(index, changes) {
//     setQuestions((items) => items.map((item, i) => i === index ? { ...item, ...changes } : item));
//   }

//   async function save(status) {
//     setError('');
//     setSaving(true);
//     try {
//       const payload = { title, description, questions, status };
//       if (id) await api.put(`/surveys/${id}`, payload);
//       else await api.post('/surveys', payload);
//       navigate(status === 'published' ? '/admin/surveys' : '/admin/surveys');
//     } catch (err) {
//       setError(err.response?.data?.message || 'Unable to save survey');
//     } finally { setSaving(false); }
//   }

//   if (loading) return <Loading />;
//   return (
//     <div className="mx-auto max-w-4xl">
//       <button onClick={() => navigate(-1)} className="mb-5 flex items-center gap-2 text-sm font-medium text-slate-600"><ArrowLeft size={17} />Back</button>
//       <h1 className="mb-6 text-2xl font-bold">{id ? 'Edit survey' : 'Create survey'}</h1>
//       {error && <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
//       <div className="card p-6"><div className="space-y-5"><div><label className="mb-1.5 block text-sm font-medium">Survey title</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Customer experience survey" /></div><div><label className="mb-1.5 block text-sm font-medium">Description</label><textarea className="input min-h-24 resize-y" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Tell respondents what this survey is for" /></div></div></div>
//       <div className="mt-6 space-y-4">{questions.map((question, index) => (
//         <div key={index} className="card p-6">
//           <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Question {index + 1}</h2>{questions.length > 1 && <button onClick={() => setQuestions((items) => items.filter((_, i) => i !== index))} className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={17} /></button>}</div>
//           <div className="grid gap-4 sm:grid-cols-[1fr_220px]"><input className="input" value={question.questionText} onChange={(e) => updateQuestion(index, { questionText: e.target.value })} placeholder="Enter question text" /><select className="input" value={question.type} onChange={(e) => updateQuestion(index, { type: e.target.value })}><option value="short-text">Short text</option><option value="single-choice">Single choice</option></select></div>
//           {question.type === 'single-choice' && <div className="mt-4 space-y-2">{question.options.map((option, optionIndex) => <div key={optionIndex} className="flex gap-2"><input className="input" value={option} onChange={(e) => setQuestions((items) => items.map((item, i) => i === index ? { ...item, options: item.options.map((value, j) => j === optionIndex ? e.target.value : value) } : item))} placeholder={`Option ${optionIndex + 1}`} /><button disabled={question.options.length <= 2} onClick={() => updateQuestion(index, { options: question.options.filter((_, i) => i !== optionIndex) })} className="rounded-lg p-2.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30"><Trash2 size={16} /></button></div>)}<button onClick={() => updateQuestion(index, { options: [...question.options, ''] })} className="text-sm font-medium text-brand-600">+ Add option</button></div>}
//           <label className="mt-4 flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={question.required} onChange={(e) => updateQuestion(index, { required: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-brand-600" />Required question</label>
//         </div>
//       ))}</div>
//       <button onClick={() => setQuestions((items) => [...items, blankQuestion()])} className="btn-secondary mt-4"><Plus size={17} />Add question</button>
//       <div className="mt-8 flex justify-end gap-3"><button onClick={() => save('draft')} disabled={saving} className="btn-secondary">Save draft</button><button onClick={() => save('published')} disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Publish survey'}</button></div>
//     </div>
//   );
// }


import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
  AlertCircle,
  X,
  FileText,
  HelpCircle,
  Save,
  Send,
  Loader2,
  Circle,
  Copy,
  Eye,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import Loading from '../components/Loading';

let nextQuestionKey = 0;

const blankQuestion = () => ({
  clientKey: `question-${nextQuestionKey++}`,
  questionText: '',
  type: 'short-text',
  options: ['', ''],
  required: false,
});

export default function SurveyEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState([blankQuestion()]);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [savingStatus, setSavingStatus] = useState('');
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiQuestionCount, setAiQuestionCount] = useState(5);
  const [aiInstructions, setAiInstructions] = useState('');
  const [aiQuestionType, setAiQuestionType] = useState('mixed');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiDraft, setAiDraft] = useState(null);
  const [aiNotice, setAiNotice] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setLoadError('');
    api
      .get(`/surveys/${id}`)
      .then(({ data }) => {
        if (!data?.survey || !Array.isArray(data.survey.questions)) {
          throw new Error('The survey data is incomplete');
        }
        setTitle(typeof data.survey.title === 'string' ? data.survey.title : '');
        setDescription(typeof data.survey.description === 'string' ? data.survey.description : '');
        const loadedQuestions = data.survey.questions
          .filter((question) => question && typeof question === 'object')
          .map((question) => ({
            clientKey: question._id || `question-${nextQuestionKey++}`,
            questionText: typeof question.questionText === 'string' ? question.questionText : '',
            type: question.type === 'single-choice' ? 'single-choice' : 'short-text',
            options: Array.isArray(question.options)
              ? question.options.filter((option) => typeof option === 'string')
              : ['', ''],
            required: Boolean(question.required),
          }));
        setQuestions(loadedQuestions.length ? loadedQuestions : [blankQuestion()]);
      })
      .catch((err) => {
        const message = err.response?.data?.message || err.message || 'Unable to load survey';
        setLoadError(message);
        setError(message);
      })
      .finally(() => setLoading(false));
  }, [id]);

  function updateQuestion(index, changes) {
    setQuestions((items) =>
      items.map((item, i) => (i === index ? { ...item, ...changes } : item))
    );
  }

  async function save(status) {
    setError('');
    setSaving(true);
    setSavingStatus(status);
    try {
      const payload = {
        title,
        description,
        questions: questions.map(({ clientKey, ...question }) => question),
        status,
      };
      if (id) await api.put(`/surveys/${id}`, payload);
      else await api.post('/surveys', payload);
      navigate('/admin/surveys');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save survey');
    } finally {
      setSaving(false);
      setSavingStatus('');
    }
  }

  function moveQuestion(index, direction) {
    const destination = index + direction;
    if (destination < 0 || destination >= questions.length) return;
    setQuestions((items) => {
      const reordered = [...items];
      [reordered[index], reordered[destination]] = [
        reordered[destination],
        reordered[index],
      ];
      return reordered;
    });
  }

  function duplicateQuestion(index) {
    const duplicate = questions[index];
    setQuestions((items) => [
      ...items.slice(0, index + 1),
      { ...duplicate, clientKey: `question-${nextQuestionKey++}`, options: [...duplicate.options] },
      ...items.slice(index + 1),
    ]);
  }

  async function generateWithAi(event) {
    event.preventDefault();
    setAiError('');
    setAiDraft(null);
    setAiGenerating(true);
    try {
      const { data } = await api.post('/ai/generate-questions', {
        topic: aiTopic,
        questionCount: Number(aiQuestionCount),
        questionType: aiQuestionType,
        instructions: aiInstructions,
      });
      setAiDraft(data.survey);
    } catch (err) {
      setAiError(err.response?.data?.message || 'Unable to generate questions. Please try again.');
    } finally {
      setAiGenerating(false);
    }
  }

  function addGeneratedQuestions() {
    if (!aiDraft) return;
    const newQuestions = aiDraft.questions.map((question) => ({
      ...question,
      clientKey: `question-${nextQuestionKey++}`,
      options: [...question.options],
    }));
    setQuestions((items) => {
      const hasOnlyBlankStarter = items.length === 1
        && !items[0].questionText.trim()
        && !items[0].options.some((option) => option.trim());
      return hasOnlyBlankStarter ? newQuestions : [...items, ...newQuestions];
    });
    setTitle((current) => current.trim() ? current : aiDraft.title);
    setDescription((current) => current.trim() ? current : aiDraft.description);
    setAiModalOpen(false);
    setAiDraft(null);
    setAiNotice('Generated questions added to your draft. Review them below; save or publish when you are ready.');
  }

  if (loading) return <Loading />;
  if (id && loadError) {
    return (
      <div className="mx-auto max-w-4xl">
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
          <span>{loadError}</span>
        </div>
        <button type="button" onClick={() => navigate('/admin/surveys')} className="btn-secondary mt-4">
          <ArrowLeft size={16} />
          Back to surveys
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl pb-12">
      {/* Top Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="group mb-3 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-150 group-hover:-translate-x-0.5"
            />
            <span>Back</span>
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {id ? 'Edit survey' : 'Create survey'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure your survey details and build your questions below
          </p>
        </div>

        {/* Question Count Pill */}
        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 shadow-sm sm:self-end">
          <HelpCircle size={15} className="text-brand-600" />
          <span className="tabular-nums">
            <strong className="font-semibold text-slate-900">
              {questions.length}
            </strong>{' '}
            {questions.length === 1 ? 'question' : 'questions'}
          </span>
        </div>
      </div>

      {/* Dismissible Error Alert */}
      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            className="rounded-md p-0.5 text-red-400 transition-colors hover:bg-red-100 hover:text-red-600"
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {aiNotice && (
        <div role="status" className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{aiNotice}</span>
          <button type="button" onClick={() => setAiNotice('')} className="rounded-md p-0.5 text-emerald-700 hover:bg-emerald-100" aria-label="Dismiss message"><X size={16} /></button>
        </div>
      )}

      {/* Survey Details Card */}
      <div className="card overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center gap-2.5 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <FileText size={16} />
          </div>
          <h2 className="text-sm font-semibold text-slate-900">
            Survey details
          </h2>
        </div>

        <div className="space-y-5 p-6">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Survey title
            </label>
            <input
              className="input w-full transition-all duration-200 focus:ring-2 focus:ring-brand-600/20"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Customer experience survey"
            />
            <p className="mt-1.5 text-right text-xs text-slate-400">
              {title.length} characters
            </p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              className="input min-h-24 w-full resize-y transition-all duration-200 focus:ring-2 focus:ring-brand-600/20"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell respondents what this survey is for"
            />
            <p className="mt-1.5 text-right text-xs text-slate-400">
              {description.length} characters
            </p>
          </div>
        </div>
      </div>

      {/* Questions Section */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-brand-600/15 bg-brand-50/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Build questions your way</h2>
          <p className="mt-1 text-sm text-slate-600">Add questions manually or use AI to create an editable starting point.</p>
        </div>
        <button type="button" onClick={() => { setAiModalOpen(true); setAiError(''); }} className="btn-primary inline-flex shrink-0 items-center justify-center gap-2">
          <Sparkles size={16} />
          Generate with AI
        </button>
      </div>

      <div className="mt-6 space-y-4">
        {questions.map((question, index) => (
          <div
            key={question.clientKey}
            className="card group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:border-slate-300/90 hover:shadow-md"
          >
            {/* Question Header */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-600 tabular-nums">
                  Q{index + 1}
                </span>
                <h2 className="text-sm font-semibold text-slate-900">
                  Question {index + 1}
                </h2>
                {question.required && (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                    Required
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => moveQuestion(index, -1)}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label={`Move question ${index + 1} up`}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  disabled={index === questions.length - 1}
                  onClick={() => moveQuestion(index, 1)}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label={`Move question ${index + 1} down`}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateQuestion(index)}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-brand-50 hover:text-brand-600"
                  aria-label={`Duplicate question ${index + 1}`}
                >
                  <Copy size={15} />
                </button>
                {questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setQuestions((items) => items.filter((_, i) => i !== index))
                    }
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    aria-label={`Remove question ${index + 1}`}
                  >
                    <Trash2 size={15} />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                )}
              </div>
            </div>

            {/* Question Text & Type */}
            <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
              <input
                className="input w-full transition-all duration-200 focus:ring-2 focus:ring-brand-600/20"
                value={question.questionText}
                onChange={(e) =>
                  updateQuestion(index, { questionText: e.target.value })
                }
                placeholder="Enter question text"
              />
              <select
                className="input w-full cursor-pointer transition-all duration-200 focus:ring-2 focus:ring-brand-600/20"
                value={question.type}
                onChange={(e) =>
                  updateQuestion(index, { type: e.target.value })
                }
              >
                <option value="short-text">Short text</option>
                <option value="single-choice">Single choice</option>
              </select>
            </div>

            {/* Single-Choice Options */}
            {question.type === 'single-choice' && (
              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Answer options
                </p>
                <div className="space-y-2.5">
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex items-center gap-2.5">
                      <Circle
                        size={16}
                        className="shrink-0 text-slate-300"
                      />
                      <input
                        className="input w-full bg-white transition-all duration-200 focus:ring-2 focus:ring-brand-600/20"
                        value={option}
                        onChange={(e) =>
                          setQuestions((items) =>
                            items.map((item, i) =>
                              i === index
                                ? {
                                    ...item,
                                    options: item.options.map((value, j) =>
                                      j === optionIndex ? e.target.value : value
                                    ),
                                  }
                                : item
                            )
                          )
                        }
                        placeholder={`Option ${optionIndex + 1}`}
                      />
                      <button
                        type="button"
                        disabled={question.options.length <= 2}
                        onClick={() =>
                          updateQuestion(index, {
                            options: question.options.filter(
                              (_, i) => i !== optionIndex
                            ),
                          })
                        }
                        className="rounded-lg p-2.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                        aria-label={`Remove option ${optionIndex + 1}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateQuestion(index, {
                      options: [...question.options, ''],
                    })
                  }
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50"
                >
                  <Plus size={14} />
                  <span>Add option</span>
                </button>
              </div>
            )}

            {/* Required Toggle */}
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700 select-none">
                <span className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    checked={question.required}
                    onChange={(e) =>
                      updateQuestion(index, { required: e.target.checked })
                    }
                    className="peer sr-only"
                  />
                  <span className="h-5 w-9 rounded-full bg-slate-200 transition-colors duration-200 peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600/30" />
                  <span className="absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 peer-checked:translate-x-4" />
                </span>
                <span>Required question</span>
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* Add Question Button */}
      <button
        type="button"
        onClick={() => setQuestions((items) => [...items, blankQuestion()])}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-white/70 py-4 text-sm font-semibold text-slate-600 transition-all duration-200 hover:border-brand-600/40 hover:bg-brand-50/40 hover:text-brand-600 active:scale-[0.99]"
      >
        <Plus size={18} />
        <span>Add question</span>
      </button>

      {/* Bottom Action Bar */}
      <div className="mt-8 flex flex-col-reverse gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          className="btn-secondary inline-flex items-center justify-center gap-2"
        >
          <Eye size={16} />
          <span>Preview</span>
        </button>
        <button
          type="button"
          onClick={() => save('draft')}
          disabled={saving}
          className="btn-secondary inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={16} />
          <span>{savingStatus === 'draft' ? 'Saving draft...' : 'Save draft'}</span>
        </button>
        <button
          type="button"
          onClick={() => setConfirmPublish(true)}
          disabled={saving}
          className="btn-primary inline-flex items-center justify-center gap-2 shadow-sm shadow-brand-600/20 transition-all duration-200 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {savingStatus === 'published' ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Send size={16} />
          )}
          <span>{savingStatus === 'published' ? 'Publishing...' : 'Publish survey'}</span>
        </button>
      </div>

      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 px-4 py-8 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="survey-preview-title"
        >
          <div className="my-auto max-h-full w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-xl sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-wide text-brand-600 uppercase">Survey preview</p>
                <h2 id="survey-preview-title" className="mt-1 text-xl font-bold text-slate-900">
                  {title.trim() || 'Untitled survey'}
                </h2>
                {description && <p className="mt-2 text-sm text-slate-600">{description}</p>}
              </div>
              <button type="button" onClick={() => setPreviewOpen(false)} aria-label="Close preview" className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-slate-700">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              {questions.map((question, index) => (
                <div key={question.clientKey} className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="mb-3 text-sm font-semibold text-slate-900">
                    {index + 1}. {question.questionText || 'Question text'}
                    {question.required && <span className="ml-1 text-red-500">*</span>}
                  </p>
                  {question.type === 'single-choice' ? (
                    <div className="space-y-2">
                      {question.options.map((option, optionIndex) => (
                        <div key={optionIndex} className="flex items-center gap-2 text-sm text-slate-600">
                          <Circle size={15} className="text-slate-300" />
                          {option || `Option ${optionIndex + 1}`}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-10 rounded-lg border border-slate-200 bg-slate-50" />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-end">
              <button type="button" onClick={() => setPreviewOpen(false)} className="btn-secondary">Close preview</button>
            </div>
          </div>
        </div>
      )}

      {aiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 px-3 py-6 backdrop-blur-sm sm:px-5" role="dialog" aria-modal="true" aria-labelledby="ai-generator-title">
          <div className="my-auto max-h-full w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Sparkles size={19} /></div>
                <div>
                  <h2 id="ai-generator-title" className="text-lg font-bold text-slate-900">Generate questions with AI</h2>
                  <p className="mt-1 text-sm text-slate-500">Review the result before adding it to your survey draft.</p>
                </div>
              </div>
              <button type="button" onClick={() => setAiModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close AI question generator"><X size={18} /></button>
            </div>

            <form onSubmit={generateWithAi} className="space-y-4 p-5 sm:p-6">
              {aiError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{aiError}</div>}
              <div>
                <label htmlFor="ai-topic" className="mb-1.5 block text-sm font-medium text-slate-700">Survey topic <span className="text-red-500">*</span></label>
                <input id="ai-topic" className="input w-full" required minLength={3} maxLength={160} value={aiTopic} onChange={(event) => setAiTopic(event.target.value)} placeholder="e.g. Employee job satisfaction" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ai-question-count" className="mb-1.5 block text-sm font-medium text-slate-700">Number of questions</label>
                  <input id="ai-question-count" className="input w-full" type="number" min="3" max="15" step="1" required value={aiQuestionCount} onChange={(event) => setAiQuestionCount(event.target.value)} />
                </div>
                <div>
                  <label htmlFor="ai-question-type" className="mb-1.5 block text-sm font-medium text-slate-700">Question type</label>
                  <select id="ai-question-type" className="input w-full" value={aiQuestionType} onChange={(event) => setAiQuestionType(event.target.value)}>
                    <option value="short-text">Short text</option>
                    <option value="single-choice">Single choice</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="ai-instructions" className="mb-1.5 block text-sm font-medium text-slate-700">Additional instructions <span className="font-normal text-slate-400">(optional)</span></label>
                <textarea id="ai-instructions" className="input min-h-20 w-full resize-y" maxLength={1000} value={aiInstructions} onChange={(event) => setAiInstructions(event.target.value)} placeholder="e.g. Keep questions simple and professional." />
              </div>

              <button type="submit" disabled={aiGenerating || !aiTopic.trim()} className="btn-primary inline-flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60">
                {aiGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                {aiGenerating ? 'Generating questions...' : aiDraft ? 'Regenerate questions' : 'Generate Questions'}
              </button>

              {aiDraft && (
                <div className="border-t border-slate-100 pt-5">
                  <div className="mb-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Generated preview</p>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">{aiDraft.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{aiDraft.description}</p>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                    {aiDraft.questions.map((question, index) => (
                      <div key={`${index}-${question.questionText}`} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <div className="flex items-start gap-2">
                          <span className="text-xs font-bold text-brand-600">Q{index + 1}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-800">{question.questionText}</p>
                            <p className="mt-1 text-xs text-slate-500">{question.type === 'single-choice' ? `Single choice · ${question.options.join(' · ')}` : 'Short text'}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button type="button" onClick={() => setAiDraft(null)} className="btn-secondary">Discard preview</button>
                    <button type="button" onClick={addGeneratedQuestions} className="btn-primary inline-flex items-center justify-center gap-2"><Plus size={16} />Add generated questions</button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {confirmPublish && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-survey-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 id="publish-survey-title" className="text-lg font-semibold text-slate-900">
              Publish this survey?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Respondents will be able to find and submit responses to “{title.trim() || 'Untitled survey'}”.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setConfirmPublish(false)} className="btn-secondary" disabled={saving}>
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setConfirmPublish(false);
                  await save('published');
                }}
                className="btn-primary"
                disabled={saving}
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                {saving ? 'Publishing...' : 'Confirm publish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
