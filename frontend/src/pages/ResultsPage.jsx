// import { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import { BarChart3, ClipboardList } from 'lucide-react';
// import api from '../services/api';
// import Loading from '../components/Loading';

// export default function ResultsPage() {
//   const { id } = useParams();
//   const [results, setResults] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     api.get(`/surveys/${id}/results`).then(({ data }) => setResults(data)).catch((err) => setError(err.response?.data?.message || 'Unable to load results')).finally(() => setLoading(false));
//   }, [id]);

//   if (loading) return <Loading />;
//   if (error) return <div className="card p-8 text-center text-red-700">{error}</div>;
//   return (
//     <div>
//       <div className="mb-6"><h1 className="text-2xl font-bold">{results.survey.title}</h1><p className="mt-1 text-sm text-slate-500">Survey response summary</p></div>
//       <div className="grid gap-4 sm:grid-cols-2"><div className="card p-5"><div className="flex items-center gap-3"><div className="rounded-lg bg-brand-50 p-3 text-brand-600"><ClipboardList size={20} /></div><div><p className="text-sm text-slate-500">Total responses</p><p className="text-2xl font-bold">{results.totalResponses}</p></div></div></div><div className="card p-5"><div className="flex items-center gap-3"><div className="rounded-lg bg-emerald-50 p-3 text-emerald-600"><BarChart3 size={20} /></div><div><p className="text-sm text-slate-500">Choice questions</p><p className="text-2xl font-bold">{results.choiceQuestions.length}</p></div></div></div></div>
//       <div className="mt-6 space-y-4">{results.choiceQuestions.length === 0 ? <div className="card p-8 text-center text-sm text-slate-500">This survey has no single-choice questions.</div> : results.choiceQuestions.map((question) => (
//         <div key={question.questionId} className="card p-6"><h2 className="font-semibold">{question.questionText}</h2><div className="mt-5 space-y-4">{question.options.map((option) => <div key={option.label}><div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">{option.label}</span><span className="text-slate-500">{option.count} responses · {option.percentage}%</span></div><div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${option.percentage}%` }} /></div></div>)}</div></div>
//       ))}</div>
//     </div>
//   );
// }


import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  AlertCircle,
  Trophy,
  ArrowDownWideNarrow,
  ListOrdered,
  Inbox,
  ArrowLeft,
} from 'lucide-react';
import api from '../services/api';
import Loading from '../components/Loading';

export default function ResultsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // UI-only state: toggle sorting options by highest votes
  const [sortByVotes, setSortByVotes] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    api
      .get(`/surveys/${id}/results`)
      .then(({ data }) => setResults(data))
      .catch((err) =>
        setError(err.response?.data?.message || 'Unable to load results')
      )
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="card mx-auto max-w-lg rounded-2xl border border-red-200/80 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-600/15">
          <AlertCircle size={22} />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Could not load results
        </h2>
        <p className="mt-1 text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
      >
        <ArrowLeft
          size={16}
          className="transition-transform duration-150 group-hover:-translate-x-0.5"
        />
        <span>Back</span>
      </button>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600">
            <BarChart3 size={13} />
            Survey response summary
          </span>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">
            {results.survey.title}
          </h1>
        </div>

        {/* UI-only Sort Toggle */}
        {results.choiceQuestions.length > 0 && (
          <button
            type="button"
            onClick={() => setSortByVotes((prev) => !prev)}
            className={`inline-flex items-center gap-2 self-start rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 sm:self-auto ${
              sortByVotes
                ? 'border-brand-600/30 bg-brand-50 text-brand-600 shadow-sm'
                : 'border-slate-200/80 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            {sortByVotes ? (
              <ArrowDownWideNarrow size={15} />
            ) : (
              <ListOrdered size={15} />
            )}
            <span>{sortByVotes ? 'Sorted by top votes' : 'Sort by top votes'}</span>
          </button>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card group rounded-2xl border border-slate-200/80 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Total responses
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {results.totalResponses}
              </p>
            </div>
            <div className="rounded-xl bg-brand-50 p-3 text-brand-600 ring-1 ring-brand-600/15 transition-transform duration-200 group-hover:scale-110">
              <ClipboardList size={22} />
            </div>
          </div>
        </div>

        <div className="card group rounded-2xl border border-slate-200/80 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Choice questions
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {results.choiceQuestions.length}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 ring-1 ring-emerald-600/15 transition-transform duration-200 group-hover:scale-110">
              <BarChart3 size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Question Breakdown Cards */}
      <div className="space-y-4">
        {results.choiceQuestions.length === 0 ? (
          <div className="card flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Inbox size={22} />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              No choice questions
            </p>
            <p className="mt-1 text-sm text-slate-500">
              This survey has no single-choice questions.
            </p>
          </div>
        ) : (
          results.choiceQuestions.map((question, index) => {
            const maxCount = Math.max(
              ...question.options.map((o) => o.count),
              0
            );
            const displayedOptions = sortByVotes
              ? [...question.options].sort((a, b) => b.count - a.count)
              : question.options;

            return (
              <div
                key={question.questionId}
                className="card rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
              >
                {/* Question Header */}
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-600 tabular-nums">
                    Q{index + 1}
                  </span>
                  <h2 className="pt-0.5 text-base font-semibold text-slate-900">
                    {question.questionText}
                  </h2>
                </div>

                {/* Options & Progress Bars */}
                <div className="mt-5 space-y-3.5">
                  {displayedOptions.map((option) => {
                    const isLeader = maxCount > 0 && option.count === maxCount;

                    return (
                      <div
                        key={option.label}
                        className={`rounded-xl border p-3.5 transition-colors duration-150 ${
                          isLeader
                            ? 'border-brand-600/20 bg-brand-50/30'
                            : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50'
                        }`}
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-900">
                              {option.label}
                            </span>
                            {isLeader && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-brand-600/10 px-2 py-0.5 text-[11px] font-semibold text-brand-600">
                                <Trophy size={11} />
                                Top choice
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs tabular-nums">
                            <span className="text-slate-500">
                              {option.count}{' '}
                              {option.count === 1 ? 'response' : 'responses'}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 font-semibold ${
                                isLeader
                                  ? 'bg-brand-600 text-white'
                                  : 'bg-slate-200/70 text-slate-700'
                              }`}
                            >
                              {option.percentage}%
                            </span>
                          </div>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-200/70">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ease-out ${
                              isLeader ? 'bg-brand-600' : 'bg-brand-600/70'
                            }`}
                            style={{ width: `${option.percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      <section className="space-y-3" aria-labelledby="submissions-title">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="submissions-title" className="text-lg font-semibold text-slate-900">Individual submissions</h2>
            <p className="mt-1 text-sm text-slate-500">Review each respondent’s answers to the survey questions.</p>
          </div>
        </div>
        {results.submissions?.length ? (
          <div className="space-y-3">
            {results.submissions.map((submission, index) => {
              const expanded = selectedSubmission === submission.id;
              return (
                <article key={submission.id} className="card overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
                  <button type="button" aria-expanded={expanded} onClick={() => setSelectedSubmission(expanded ? null : submission.id)} className="flex w-full flex-wrap items-center justify-between gap-2 px-5 py-4 text-left hover:bg-slate-50">
                    <span className="font-medium text-slate-900">Response {results.submissions.length - index} <span className="font-normal text-slate-500">· {submission.respondent}</span></span>
                    <time className="text-xs text-slate-500" dateTime={submission.submittedAt}>{new Date(submission.submittedAt).toLocaleString()}</time>
                  </button>
                  {expanded && (
                    <div className="space-y-3 border-t border-slate-200/80 bg-slate-50/60 p-4 sm:p-5">
                      {submission.answers.map((answer, answerIndex) => (
                        <div key={answer.questionId} className="rounded-xl border border-slate-200 bg-white p-4">
                          <p className="text-sm font-semibold text-slate-800">{answerIndex + 1}. {answer.questionText}</p>
                          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{answer.answer || <span className="italic text-slate-400">No answer provided</span>}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="card rounded-2xl border border-slate-200/80 bg-white px-6 py-10 text-center">
            <Inbox className="mx-auto text-slate-400" size={24} />
            <p className="mt-3 text-sm font-semibold text-slate-900">No responses yet</p>
            <p className="mt-1 text-sm text-slate-500">Individual answers will appear here after someone submits this survey.</p>
          </div>
        )}
      </section>
    </div>
  );
}
