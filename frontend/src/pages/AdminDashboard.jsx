import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FilePenLine,
  HelpCircle,
  Lock,
  MessageSquare,
  Plus,
  Search,
  X,
} from 'lucide-react';
import api from '../services/api';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

const pageSize = 8;

function surveyDate(value) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString();
}

function responseCount(survey) {
  return Number.isFinite(survey.responseCount) && survey.responseCount >= 0
    ? survey.responseCount
    : 0;
}

export default function AdminDashboard() {
  const [surveys, setSurveys] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('updated-desc');
  const [page, setPage] = useState(1);

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const [surveyResponse, activityResponse] = await Promise.all([
        api.get('/surveys'),
        api.get('/surveys/activity'),
      ]);
      if (!Array.isArray(surveyResponse.data?.surveys)) {
        throw new Error('The surveys response is incomplete');
      }
      if (!Array.isArray(activityResponse.data?.activity)) {
        throw new Error('Response activity is unavailable');
      }
      setSurveys(surveyResponse.data.surveys.filter((survey) => survey && typeof survey === 'object'));
      setActivity(activityResponse.data.activity.filter(
        (item) => item && typeof item.date === 'string' && Number.isFinite(item.count) && item.count >= 0
      ));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load dashboard data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const totalResponses = surveys.reduce((sum, survey) => sum + responseCount(survey), 0);
  const publishedCount = surveys.filter((survey) => survey.status === 'published').length;
  const draftCount = surveys.filter((survey) => survey.status === 'draft').length;
  const closedCount = surveys.filter((survey) => survey.status === 'closed').length;
  const averageResponses = surveys.length ? (totalResponses / surveys.length).toFixed(1) : '0.0';
  const publishedShare = surveys.length ? Math.round((publishedCount / surveys.length) * 100) : 0;

  const stats = [
    {
      label: 'Total surveys',
      value: surveys.length,
      detail: `${publishedCount} published · ${draftCount} drafts`,
      icon: ClipboardList,
      color: 'text-brand-600 bg-brand-50 ring-brand-600/15',
      filterKey: 'all',
    },
    {
      label: 'Total responses',
      value: totalResponses,
      detail: `${averageResponses} per survey on average`,
      icon: BarChart3,
      color: 'text-sky-600 bg-sky-50 ring-sky-600/15',
      filterKey: null,
    },
    {
      label: 'Published',
      value: publishedCount,
      detail: `${publishedShare}% of all surveys`,
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50 ring-emerald-600/15',
      filterKey: 'published',
    },
    {
      label: 'Drafts',
      value: draftCount,
      detail: 'Ready to review and publish',
      icon: FilePenLine,
      color: 'text-amber-600 bg-amber-50 ring-amber-600/15',
      filterKey: 'draft',
    },
    {
      label: 'Closed',
      value: closedCount,
      detail: 'No longer accepting responses',
      icon: Lock,
      color: 'text-slate-600 bg-slate-100 ring-slate-600/15',
      filterKey: 'closed',
    },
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
      if (sortBy === 'title-asc') return String(a.title || '').localeCompare(String(b.title || ''));
      const aUpdated = new Date(a.updatedAt || 0).getTime() || 0;
      const bUpdated = new Date(b.updatedAt || 0).getTime() || 0;
      return sortBy === 'updated-asc' ? aUpdated - bUpdated : bUpdated - aUpdated;
    });

  const pageCount = Math.max(1, Math.ceil(filteredSurveys.length / pageSize));
  const visibleSurveys = filteredSurveys.slice((page - 1) * pageSize, page * pageSize);
  const maxActivity = Math.max(1, ...activity.map((item) => item.count));

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  if (loading) return <Loading label="Loading your dashboard..." />;
  if (error && surveys.length === 0 && activity.length === 0) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">Monitor your surveys and responses at a glance</p>
          </div>
          <Link to="/admin/surveys/new" className="btn-primary inline-flex items-center justify-center gap-2">
            <Plus size={18} /><span>Create survey</span>
          </Link>
        </div>
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <p>{error}</p>
          <button type="button" onClick={loadDashboard} className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-semibold hover:bg-red-100">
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Monitor your surveys and responses at a glance</p>
        </div>
        <Link to="/admin/surveys/new" className="btn-primary group inline-flex items-center justify-center gap-2 shadow-sm shadow-brand-600/20 transition-all duration-200 hover:shadow-md active:scale-[0.98]">
          <Plus size={18} className="transition-transform duration-200 group-hover:rotate-90" />
          <span>Create survey</span>
        </Link>
      </div>

      {error && (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center">
          <span className="flex-1">{error}</span>
          <button type="button" onClick={loadDashboard} className="rounded-lg border border-red-200 bg-white px-3 py-1.5 font-semibold text-red-700 hover:bg-red-100">
            Try again
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ label, value, detail, icon: Icon, color, filterKey }) => {
          const canFilter = filterKey !== null;
          const isActive = canFilter && statusFilter === filterKey;
          const className = `card group relative w-full overflow-hidden rounded-2xl border bg-white p-5 text-left transition-all duration-200 ${
            canFilter ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md' : 'hover:shadow-sm'
          } ${isActive ? 'border-brand-600/40 ring-2 ring-brand-600/15' : 'border-slate-200/80'}`;
          const contents = (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">{value}</p>
                </div>
                <div className={`rounded-xl p-2.5 ring-1 transition-transform duration-200 group-hover:scale-110 ${color}`}><Icon size={20} /></div>
              </div>
              <p className="mt-3 text-xs text-slate-500">{detail}</p>
              {canFilter && <p className="mt-1 text-[11px] font-medium text-slate-400">{isActive ? 'Showing in table' : 'Click to filter'}</p>}
            </>
          );
          return canFilter ? (
            <button key={label} type="button" onClick={() => { setStatusFilter(filterKey); setPage(1); }} aria-pressed={isActive} className={className}>
              {contents}
            </button>
          ) : (
            <div key={label} className={className}>{contents}</div>
          );
        })}
      </div>

      <section className="card overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm" aria-labelledby="response-activity-title">
        <div className="flex flex-col gap-1 border-b border-slate-200/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="response-activity-title" className="text-base font-semibold text-slate-900">Response activity</h2>
            <p className="mt-0.5 text-xs text-slate-500">Responses submitted over the last 7 days</p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {activity.reduce((sum, item) => sum + item.count, 0)} responses in this period
          </span>
        </div>
        {activity.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">No response activity data is available yet.</p>
        ) : (
          <div className="grid grid-cols-7 gap-2 px-4 py-5 sm:gap-4 sm:px-6">
            {activity.map((item) => {
              const date = new Date(`${item.date}T00:00:00Z`);
              const label = Number.isNaN(date.getTime())
                ? item.date
                : date.toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' });
              const barHeight = item.count ? Math.max(6, (item.count / maxActivity) * 100) : 0;
              return (
                <div key={item.date} className="flex min-w-0 flex-col items-center gap-2" title={`${item.count} response${item.count === 1 ? '' : 's'}`}>
                  <span className="text-xs font-semibold text-slate-700 tabular-nums">{item.count}</span>
                  <div className="flex h-24 w-full items-end rounded-lg bg-slate-50 p-1.5">
                    <div className="w-full rounded-md bg-brand-600 transition-all" style={{ height: `${barHeight}%` }} />
                  </div>
                  <span className="text-[11px] text-slate-500">{label}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm" aria-labelledby="recent-surveys-title">
        <div className="flex flex-col gap-3 border-b border-slate-200/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2 id="recent-surveys-title" className="text-base font-semibold text-slate-900">Recent surveys</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 tabular-nums">{filteredSurveys.length}</span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="text" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }} placeholder="Search surveys..." aria-label="Search surveys" className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pr-8 pl-9 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/15 focus:outline-none" />
              {searchQuery && <button type="button" onClick={() => { setSearchQuery(''); setPage(1); }} className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600" aria-label="Clear search"><X size={14} /></button>}
            </div>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} aria-label="Filter surveys by status" className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 focus:outline-none">
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
              <option value="closed">Closed</option>
            </select>
            <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }} aria-label="Sort surveys" className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 focus:outline-none">
              <option value="updated-desc">Recently updated</option>
              <option value="updated-asc">Least recently updated</option>
              <option value="responses-desc">Most responses</option>
              <option value="responses-asc">Fewest responses</option>
              <option value="title-asc">Title (A–Z)</option>
            </select>
            {statusFilter !== 'all' && (
              <button type="button" onClick={() => { setStatusFilter('all'); setPage(1); }} className="inline-flex items-center gap-1 rounded-xl border border-brand-600/20 bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100">
                <span className="capitalize">{statusFilter}</span><X size={13} />
              </button>
            )}
          </div>
        </div>

        {surveys.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><ClipboardList size={24} /></div>
            <p className="mt-3 text-sm font-medium text-slate-900">No surveys yet</p>
            <p className="mt-1 text-sm text-slate-500">Create your first survey to start collecting responses.</p>
            <Link to="/admin/surveys/new" className="btn-primary mt-4 inline-flex items-center gap-1.5 text-sm"><Plus size={16} />Create survey</Link>
          </div>
        ) : filteredSurveys.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">No matching surveys</p>
            <p className="mt-1 text-sm text-slate-500">Try adjusting your search or status filter.</p>
            <button type="button" onClick={() => { setStatusFilter('all'); setSearchQuery(''); setPage(1); }} className="mt-3 text-sm font-semibold text-brand-600 hover:underline">Reset filters</button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/80 text-xs tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Title</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Questions</th>
                    <th className="px-5 py-3.5 font-semibold">Responses</th>
                    <th className="px-5 py-3.5 font-semibold">Updated</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleSurveys.map((survey, index) => {
                    const title = typeof survey.title === 'string' && survey.title.trim() ? survey.title : 'Untitled survey';
                    const questions = Array.isArray(survey.questions) ? survey.questions.length : 0;
                    const status = ['draft', 'published', 'closed'].includes(survey.status) ? survey.status : 'unknown';
                    return (
                      <tr key={survey._id || `${title}-${index}`} className="group transition-colors duration-150 hover:bg-slate-50/80">
                        <td className="max-w-xs truncate px-5 py-4 font-medium text-slate-900">{title}</td>
                        <td className="px-5 py-4"><StatusBadge status={status} /></td>
                        <td className="px-5 py-4 text-slate-600 tabular-nums"><span className="inline-flex items-center gap-1.5"><HelpCircle size={14} className="text-slate-400" />{questions}</span></td>
                        <td className="px-5 py-4 text-slate-600 tabular-nums"><span className="inline-flex items-center gap-1.5 font-medium text-slate-700"><MessageSquare size={14} className="text-slate-400" />{responseCount(survey)}</span></td>
                        <td className="px-5 py-4 text-slate-500 tabular-nums"><span className="inline-flex items-center gap-1.5"><Calendar size={14} className="text-slate-400" />{surveyDate(survey.updatedAt)}</span></td>
                        <td className="px-5 py-4 text-right">
                          {survey._id ? (
                            <Link to={`/admin/surveys/${survey._id}/results`} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50">
                              <BarChart3 size={15} /><span>Results</span><ArrowUpRight size={14} className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </Link>
                          ) : <span className="text-xs text-slate-400">Unavailable</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {pageCount > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
                <p className="text-sm text-slate-500">Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filteredSurveys.length)} of {filteredSurveys.length}</p>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="btn-secondary p-2" aria-label="Previous page"><ChevronLeft size={16} /></button>
                  <span className="text-sm tabular-nums text-slate-600">{page} / {pageCount}</span>
                  <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount} className="btn-secondary p-2" aria-label="Next page"><ChevronRight size={16} /></button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
