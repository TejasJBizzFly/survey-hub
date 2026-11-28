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
} from 'lucide-react';
import api from '../services/api';
import Loading from '../components/Loading';

const blankQuestion = () => ({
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
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api
      .get(`/surveys/${id}`)
      .then(({ data }) => {
        setTitle(data.survey.title);
        setDescription(data.survey.description);
        setQuestions(
          data.survey.questions.map((q) => ({
            questionText: q.questionText,
            type: q.type,
            options: q.options?.length ? q.options : ['', ''],
            required: q.required,
          }))
        );
      })
      .catch((err) =>
        setError(err.response?.data?.message || 'Unable to load survey')
      )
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
    try {
      const payload = { title, description, questions, status };
      if (id) await api.put(`/surveys/${id}`, payload);
      else await api.post('/surveys', payload);
      navigate(status === 'published' ? '/admin/surveys' : '/admin/surveys');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save survey');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;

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
          </div>
        </div>
      </div>

      {/* Questions Section */}
      <div className="mt-6 space-y-4">
        {questions.map((question, index) => (
          <div
            key={index}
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
          onClick={() => save('draft')}
          disabled={saving}
          className="btn-secondary inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={16} />
          <span>Save draft</span>
        </button>
        <button
          type="button"
          onClick={() => save('published')}
          disabled={saving}
          className="btn-primary inline-flex items-center justify-center gap-2 shadow-sm shadow-brand-600/20 transition-all duration-200 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Send size={16} />
              <span>Publish survey</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}