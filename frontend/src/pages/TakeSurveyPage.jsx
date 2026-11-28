// import { useEffect, useState } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import { ArrowLeft } from 'lucide-react';
// import api from '../services/api';
// import Loading from '../components/Loading';

// export default function TakeSurveyPage() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [survey, setSurvey] = useState(null);
//   const [answers, setAnswers] = useState({});
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     Promise.all([api.get(`/surveys/${id}`), api.get(`/responses/check/${id}`)])
//       .then(([surveyResult, checkResult]) => {
//         if (checkResult.data.submitted) navigate(`/surveys/${id}/success`, { replace: true });
//         setSurvey(surveyResult.data.survey);
//       })
//       .catch((err) => setError(err.response?.data?.message || 'Unable to load survey'))
//       .finally(() => setLoading(false));
//   }, [id, navigate]);

//   async function submit(event) {
//     event.preventDefault();
//     setError('');
//     setSubmitting(true);
//     try {
//       await api.post(`/responses/${id}`, {
//         answers: Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer }))
//       });
//       navigate(`/surveys/${id}/success`);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Unable to submit response');
//     } finally { setSubmitting(false); }
//   }

//   if (loading) return <Loading />;
//   if (!survey) return <div className="card p-8 text-center text-red-700">{error || 'Survey not found'}</div>;
//   return (
//     <div className="mx-auto max-w-3xl">
//       <button onClick={() => navigate('/surveys')} className="mb-5 flex items-center gap-2 text-sm font-medium text-slate-600"><ArrowLeft size={17} />All surveys</button>
//       <div className="card p-6 sm:p-8"><h1 className="text-2xl font-bold">{survey.title}</h1>{survey.description && <p className="mt-2 text-sm leading-6 text-slate-500">{survey.description}</p>}</div>
//       <form onSubmit={submit} className="mt-6 space-y-4">{survey.questions.map((question, index) => (
//         <div key={question._id} className="card p-6"><p className="font-semibold">{index + 1}. {question.questionText}{question.required && <span className="ml-1 text-red-500">*</span>}</p>
//           {question.type === 'short-text' ? <input className="input mt-4" required={question.required} value={answers[question._id] || ''} onChange={(e) => setAnswers({ ...answers, [question._id]: e.target.value })} placeholder="Your answer" /> :
//             <div className="mt-4 space-y-2">{question.options.map((option) => <label key={option} className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm hover:bg-slate-50"><input type="radio" name={question._id} required={question.required} checked={answers[question._id] === option} onChange={() => setAnswers({ ...answers, [question._id]: option })} className="h-4 w-4 text-brand-600" />{option}</label>)}</div>}
//         </div>
//       ))}
//         {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
//         <div className="flex justify-end"><button className="btn-primary" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit response'}</button></div>
//       </form>
//     </div>
//   );
// }

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Send,
  X,
} from 'lucide-react';
import api from '../services/api';
import Loading from '../components/Loading';

export default function TakeSurveyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get(`/surveys/${id}`), api.get(`/responses/check/${id}`)])
      .then(([surveyResult, checkResult]) => {
        if (checkResult.data.submitted) {
          navigate(`/surveys/${id}/success`, { replace: true });
        }
        setSurvey(surveyResult.data.survey);
      })
      .catch((err) =>
        setError(err.response?.data?.message || 'Unable to load survey')
      )
      .finally(() => setLoading(false));
  }, [id, navigate]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post(`/responses/${id}`, {
        answers: Object.entries(answers).map(([questionId, answer]) => ({
          questionId,
          answer,
        })),
      });
      navigate(`/surveys/${id}/success`);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit response');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Loading />;

  if (!survey) {
    return (
      <div className="card mx-auto max-w-lg rounded-2xl border border-red-200/80 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-600/15">
          <AlertCircle size={22} />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Survey unavailable
        </h2>
        <p className="mt-1 text-sm text-red-600">
          {error || 'Survey not found'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/surveys')}
          className="btn-secondary mt-5 inline-flex items-center gap-1.5 text-sm"
        >
          <ArrowLeft size={16} />
          <span>Back to surveys</span>
        </button>
      </div>
    );
  }

  // UI-only progress calculation
  const totalQuestions = survey.questions.length;
  const answeredCount = survey.questions.filter((q) => {
    const val = answers[q._id];
    return typeof val === 'string' ? val.trim().length > 0 : Boolean(val);
  }).length;
  const progressPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  return (
    <div className="mx-auto max-w-3xl pb-12">
      {/* Top Navigation & Progress Pill */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/surveys')}
          className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
        >
          <ArrowLeft
            size={16}
            className="transition-transform duration-150 group-hover:-translate-x-0.5"
          />
          <span>All surveys</span>
        </button>

        <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-xs">
          <CheckCircle2
            size={14}
            className={
              answeredCount === totalQuestions && totalQuestions > 0
                ? 'text-emerald-500'
                : 'text-brand-600'
            }
          />
          <span className="tabular-nums">
            <strong className="font-semibold text-slate-900">
              {answeredCount}
            </strong>{' '}
            of {totalQuestions} answered
          </span>
        </div>
      </div>

      {/* Survey Header Card */}
      <div className="card relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand-600 to-sky-400" />

        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-600/15 sm:flex">
            <ClipboardList size={22} />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {survey.title}
            </h1>
            {survey.description && (
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {survey.description}
              </p>
            )}
          </div>
        </div>

        {/* Live Progress Bar */}
        <div className="mt-6 border-t border-slate-100 pt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
            <span>Progress</span>
            <span className="font-semibold text-slate-700 tabular-nums">
              {progressPercent}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-600 transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Questions Form */}
      <form onSubmit={submit} className="mt-6 space-y-4">
        {survey.questions.map((question, index) => {
          const currentAnswer = answers[question._id] || '';
          const isAnswered = currentAnswer.trim().length > 0;

          return (
            <div
              key={question._id}
              className={`card rounded-2xl border bg-white p-6 shadow-xs transition-all duration-200 ${
                isAnswered
                  ? 'border-brand-600/25'
                  : 'border-slate-200/80 hover:border-slate-300/90'
              }`}
            >
              {/* Question Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums transition-colors ${
                      isAnswered
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-brand-50 text-brand-600'
                    }`}
                  >
                    {isAnswered ? <CheckCircle2 size={15} /> : `Q${index + 1}`}
                  </span>
                  <p className="pt-0.5 text-base font-semibold text-slate-900">
                    {question.questionText}
                    {question.required && (
                      <span className="ml-1 text-red-500">*</span>
                    )}
                  </p>
                </div>

                {question.required && (
                  <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
                    Required
                  </span>
                )}
              </div>

              {/* Input / Options */}
              {question.type === 'short-text' ? (
                <input
                  className="input mt-4 w-full transition-all duration-200 focus:ring-2 focus:ring-brand-600/20"
                  required={question.required}
                  value={currentAnswer}
                  onChange={(e) =>
                    setAnswers({ ...answers, [question._id]: e.target.value })
                  }
                  placeholder="Type your answer here..."
                />
              ) : (
                <div className="mt-4 space-y-2.5">
                  {question.options.map((option) => {
                    const isSelected = currentAnswer === option;

                    return (
                      <label
                        key={option}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-sm transition-all duration-150 ${
                          isSelected
                            ? 'border-brand-600 bg-brand-50/50 font-medium text-slate-900 ring-1 ring-brand-600/20'
                            : 'border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/80'
                        }`}
                      >
                        <input
                          type="radio"
                          name={question._id}
                          required={question.required}
                          checked={isSelected}
                          onChange={() =>
                            setAnswers({ ...answers, [question._id]: option })
                          }
                          className="h-4 w-4 accent-brand-600"
                        />
                        <span className="flex-1">{option}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Dismissible Error Alert */}
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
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

        {/* Bottom Submit Bar */}
        <div className="flex flex-col-reverse items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row">
          <p className="text-xs text-slate-500">
            Fields marked with <span className="text-red-500">*</span> are
            required
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary inline-flex w-full items-center justify-center gap-2 shadow-sm shadow-brand-600/20 transition-all duration-200 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>Submit response</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}