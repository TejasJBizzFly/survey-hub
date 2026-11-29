import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit,
  Eye,
  HelpCircle,
  Lock,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import api from '../services/api';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';

const pageSize = 8;

function surveyDate(value) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString();
}

function responseCount(survey) {
  return Number.isFinite(survey.responseCount) && survey.responseCount >= 0
    ? survey.responseCount
    : 0;
}

export default function SurveyListPage() {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [previewSurvey, setPreviewSurvey] = useState(null);
  const [busyAction, setBusyAction] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('updated-desc');
  const [page, setPage] = useState(1);

  async function loadSurveys(showLoading = true) {
    if (showLoading) setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/surveys');
      if (!Array.isArray(data?.surveys)) {
        throw new Error('The surveys response is incomplete');
      }
      setSurveys(data.surveys.filter((survey) => survey && typeof survey === 'object'));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load surveys');
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  useEffect(() => {
    loadSurveys();
  }, []);

  const filterTabs = [
    { key: 'all', label: 'All', count: surveys.length },
    { key: 'published', label: 'Published', count: surveys.filter((s) => s.status === 'published').length },
    { key: 'draft', label: 'Drafts', count: surveys.filter((s) => s.status === 'draft').length },
    { key: 'closed', label: 'Closed', count: surveys.filter((s) => s.status === 'closed').length },
  ];

  const filteredSurveys = surveys
    .filter((survey) => {
      const matchesStatus = statusFilter === 'all' || survey.status === statusFilter;
      const title = typeof survey.title === 'string' ? survey.title : '';
      return matchesStatus && title.toLowerCase().includes(searchQuery.trim().toLowerCase());
    })
    .sort((a, b) => {
      if (sortBy === 'responses-desc') return responseCount(b) - responseCount(a);
      if (sortBy === 'responses-asc') return responseCount(a) - responseCount(b);
      if (sortBy === 'title-asc') {
        return String(a.title || '').localeCompare(String(b.title || ''));
      }
      const aUpdated = new Date(a.updatedAt || 0).getTime() || 0;
      const bUpdated = new Date(b.updatedAt || 0).getTime() || 0;
      return sortBy === 'updated-asc' ? aUpdated - bUpdated : bUpdated - aUpdated;
    });

  const pageCount = Math.max(1, Math.ceil(filteredSurveys.length / pageSize));
  const visibleSurveys = filteredSurveys.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  function changeStatus(status) {
    setStatusFilter(status);
    setPage(1);
  }

  function changeSearch(value) {
    setSearchQuery(value);
    setPage(1);
  }

  function changeSort(value) {
    setSortBy(value);
    setPage(1);
  }

  async function performAction(survey, action) {
    const key = `${survey._id}:${action}`;
    setBusyAction(key);
    setError('');
    setSuccess('');
    try {
      if (action === 'duplicate') {
        const questions = Array.isArray(survey.questions)
          ? survey.questions.filter((question) => question && typeof question === 'object').map((question) => ({
              questionText: question.questionText,
              type: question.type,
              options: Array.isArray(question.options) ? question.options : [],
              required: Boolean(question.required),
            }))
          : [];
        await api.post('/surveys', {
          title: `${typeof survey.title === 'string' ? survey.title : 'Untitled survey'} (copy)`,
          description: typeof survey.description === 'string' ? survey.description : '',
          questions,
          status: 'draft',
        });
      } else if (action === 'delete') {
        await api.delete(`/surveys/${survey._id}`);
        setSurveys((current) => current.filter((item) => item._id !== survey._id));
        setSuccess('Survey and its responses deleted successfully.');
      } else {
        await api.patch(`/surveys/${survey._id}/${action}`);
      }
      await loadSurveys(false);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to complete this action');
      return false;
    } finally {
      setBusyAction('');
    }
  }

  if (loading) return <Loading label="Loading your surveys..." />;
  if (error && surveys.length === 0) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My surveys</h1>
          <p className="mt-1 text-sm text-slate-500">Create, manage and review surveys</p>
        </div>
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <p>{error}</p>
          <button type="button" onClick={() => loadSurveys()} className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-semibold hover:bg-red-100">
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My surveys</h1>
          <p className="mt-1 text-sm text-slate-500">Create, manage and review surveys</p>
        </div>
        <Link
          to="/admin/surveys/new"
          className="btn-primary group inline-flex items-center justify-center gap-2 shadow-sm shadow-brand-600/20 transition-all duration-200 hover:shadow-md active:scale-[0.98]"
        >
          <Plus size={18} className="transition-transform duration-200 group-hover:rotate-90" />
          <span>Create survey</span>
        </Link>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError('')} className="rounded-md p-0.5 text-red-400 hover:bg-red-100 hover:text-red-600" aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      {success && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</div>}

      {surveys.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex flex-wrap rounded-xl border border-slate-200/80 bg-slate-100/70 p-1">
            {filterTabs.map((tab) => {
              const isActive = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => changeStatus(tab.key)}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
                    isActive ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${isActive ? 'bg-brand-50 text-brand-600' : 'bg-slate-200/70 text-slate-500'}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => changeSearch(e.target.value)}
                placeholder="Search surveys..."
                aria-label="Search surveys"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-8 pl-9 text-sm text-slate-700 placeholder:text-slate-400 transition-all focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 focus:outline-none"
              />
              {searchQuery && (
                <button type="button" onClick={() => changeSearch('')} className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
            </div>
            <select
              value={sortBy}
              onChange={(e) => changeSort(e.target.value)}
              aria-label="Sort surveys"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 focus:outline-none"
            >
              <option value="updated-desc">Recently updated</option>
              <option value="updated-asc">Least recently updated</option>
              <option value="responses-desc">Most responses</option>
              <option value="responses-asc">Fewest responses</option>
              <option value="title-asc">Title (A–Z)</option>
            </select>
          </div>
        </div>
      )}

      {surveys.length === 0 ? (
        <EmptyState
          title="No surveys yet"
          description="Create your first survey to start collecting feedback."
          action={<Link to="/admin/surveys/new" className="btn-primary">Create survey</Link>}
        />
      ) : filteredSurveys.length === 0 ? (
        <div className="card flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center">
          <p className="text-sm font-semibold text-slate-900">No matching surveys</p>
          <p className="mt-1 text-sm text-slate-500">Try switching filters or clearing your search.</p>
          <button type="button" onClick={() => { changeStatus('all'); changeSearch(''); }} className="mt-3 text-sm font-semibold text-brand-600 hover:underline">
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {visibleSurveys.map((survey) => {
              const title = typeof survey.title === 'string' && survey.title.trim() ? survey.title : 'Untitled survey';
              const questionTotal = Array.isArray(survey.questions) ? survey.questions.length : 0;
              const responses = responseCount(survey);
              const status = ['draft', 'published', 'closed'].includes(survey.status) ? survey.status : 'unknown';
              const busy = busyAction.startsWith(`${survey._id}:`);
              return (
                <div key={survey._id || `${title}-${survey.updatedAt}`} className="card group flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="truncate text-base font-semibold text-slate-900 transition-colors group-hover:text-brand-600">{title}</h2>
                      <StatusBadge status={status} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 tabular-nums">
                      <span className="inline-flex items-center gap-1.5"><HelpCircle size={13} className="text-slate-400" />{questionTotal} {questionTotal === 1 ? 'question' : 'questions'}</span>
                      <span className="inline-flex items-center gap-1.5"><MessageSquare size={13} className="text-slate-400" />{responses} {responses === 1 ? 'response' : 'responses'}</span>
                      <span className="inline-flex items-center gap-1.5"><Calendar size={13} className="text-slate-400" />Updated {surveyDate(survey.updatedAt)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                    {survey.status === 'draft' && (
                      <>
                        {survey._id ? <Link to={`/admin/surveys/${survey._id}/edit`} className="btn-secondary inline-flex items-center gap-1.5 text-xs">
                          <Edit size={15} /><span>Edit</span>
                        </Link> : <span className="text-xs text-slate-400">Actions unavailable</span>}
                        <button type="button" onClick={() => performAction(survey, 'publish')} disabled={busy || !survey._id} className="btn-secondary inline-flex items-center gap-1.5 text-xs hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700">
                          <Upload size={15} /><span>{busyAction === `${survey._id}:publish` ? 'Publishing...' : 'Publish'}</span>
                        </button>
                      </>
                    )}
                    {survey.status === 'published' && (
                      <button type="button" onClick={() => performAction(survey, 'close')} disabled={busy || !survey._id} className="btn-secondary inline-flex items-center gap-1.5 text-xs hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700">
                        <Lock size={15} /><span>{busyAction === `${survey._id}:close` ? 'Closing...' : 'Close'}</span>
                      </button>
                    )}
                    <button type="button" onClick={() => setPreviewSurvey(survey)} className="btn-secondary inline-flex items-center gap-1.5 text-xs">
                      <Eye size={15} /><span>Preview</span>
                    </button>
                    <button type="button" onClick={() => performAction(survey, 'duplicate')} disabled={busy || !survey._id} className="btn-secondary inline-flex items-center gap-1.5 text-xs">
                      <Copy size={15} /><span>{busyAction === `${survey._id}:duplicate` ? 'Copying...' : 'Duplicate'}</span>
                    </button>
                    {survey._id && <Link to={`/admin/surveys/${survey._id}/results`} className="btn-secondary inline-flex items-center gap-1.5 text-xs hover:border-brand-600/30 hover:bg-brand-50 hover:text-brand-600">
                      <BarChart3 size={15} /><span>Results</span>
                    </Link>}
                    {survey._id && <button type="button" onClick={() => setPendingDelete(survey)} disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50" title="Delete survey">
                      {busyAction === `${survey._id}:delete` ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-500 border-t-transparent" /> : <Trash2 size={15} />}<span>Delete</span>
                    </button>}
                  </div>
                </div>
              );
            })}
          </div>
          {pageCount > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-3">
              <p className="text-sm text-slate-500">
                Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filteredSurveys.length)} of {filteredSurveys.length}
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="btn-secondary p-2" aria-label="Previous page">
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm tabular-nums text-slate-600">{page} / {pageCount}</span>
                <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount} className="btn-secondary p-2" aria-label="Next page">
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {previewSurvey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 px-4 py-8 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="survey-preview-title">
          <div className="my-auto max-h-full w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-xl sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-wide text-brand-600 uppercase">Survey preview</p>
                <h2 id="survey-preview-title" className="mt-1 text-xl font-bold text-slate-900">{previewSurvey.title || 'Untitled survey'}</h2>
                {previewSurvey.description && <p className="mt-2 text-sm text-slate-600">{previewSurvey.description}</p>}
              </div>
              <button type="button" onClick={() => setPreviewSurvey(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-slate-700" aria-label="Close preview"><X size={18} /></button>
            </div>
            {!Array.isArray(previewSurvey.questions) || previewSurvey.questions.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">No questions are available to preview.</p>
            ) : (
              <div className="space-y-3">
                {previewSurvey.questions.filter((question) => question && typeof question === 'object').map((question, index) => (
                  <div key={question._id || index} className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="mb-3 text-sm font-semibold text-slate-900">{index + 1}. {question.questionText || 'Question text'}{question.required && <span className="ml-1 text-red-500">*</span>}</p>
                    {question.type === 'single-choice' && Array.isArray(question.options) ? (
                      <div className="space-y-2">{question.options.map((option, optionIndex) => <p key={optionIndex} className="flex items-center gap-2 text-sm text-slate-600"><span className="h-4 w-4 rounded-full border border-slate-300" />{option || `Option ${optionIndex + 1}`}</p>)}</div>
                    ) : (
                      <div className="h-10 rounded-lg border border-slate-200 bg-slate-50" />
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="mt-5 flex justify-end"><button type="button" onClick={() => setPreviewSurvey(null)} className="btn-secondary">Close preview</button></div>
          </div>
        </div>
      )}

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="delete-survey-title">
          <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600"><Trash2 size={20} /></div>
              <div>
                <h2 id="delete-survey-title" className="text-lg font-semibold text-slate-900">Delete survey?</h2>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">Are you sure you want to delete this survey? This action cannot be undone.</p>
                <p className="mt-1 text-sm text-slate-500">All associated responses will also be deleted.</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setPendingDelete(null)} className="btn-secondary" disabled={busyAction === `${pendingDelete._id}:delete`}>Cancel</button>
              <button type="button" onClick={async () => { if (await performAction(pendingDelete, 'delete')) setPendingDelete(null); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60" disabled={busyAction === `${pendingDelete._id}:delete`}>
                <Trash2 size={16} /><span>{busyAction === `${pendingDelete._id}:delete` ? 'Deleting...' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

