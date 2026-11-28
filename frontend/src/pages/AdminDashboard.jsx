// import { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import { ClipboardList, CheckCircle2, FilePenLine, Lock, Plus, BarChart3 } from 'lucide-react';
// import api from '../services/api';
// import Loading from '../components/Loading';
// import StatusBadge from '../components/StatusBadge';

// export default function AdminDashboard() {
//   const [surveys, setSurveys] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     api.get('/surveys').then(({ data }) => setSurveys(data.surveys)).finally(() => setLoading(false));
//   }, []);

//   if (loading) return <Loading />;
//   const stats = [
//     { label: 'Total surveys', value: surveys.length, icon: ClipboardList, color: 'text-brand-600 bg-brand-50' },
//     { label: 'Total responses', value: surveys.reduce((sum, survey) => sum + (survey.responseCount || 0), 0), icon: BarChart3, color: 'text-sky-600 bg-sky-50' },
//     { label: 'Published', value: surveys.filter((s) => s.status === 'published').length, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
//     { label: 'Drafts', value: surveys.filter((s) => s.status === 'draft').length, icon: FilePenLine, color: 'text-amber-600 bg-amber-50' },
//     { label: 'Closed', value: surveys.filter((s) => s.status === 'closed').length, icon: Lock, color: 'text-slate-600 bg-slate-100' }
//   ];

//   return (
//     <div>
//       <div className="mb-6 flex items-center justify-between"><div><h1 className="text-2xl font-bold">Dashboard</h1><p className="mt-1 text-sm text-slate-500">Monitor your surveys and responses</p></div><Link to="/admin/surveys/new" className="btn-primary"><Plus size={18} />Create survey</Link></div>
//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{stats.map(({ label, value, icon: Icon, color }) => <div key={label} className="card p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div><div className={`rounded-lg p-3 ${color}`}><Icon size={20} /></div></div></div>)}</div>
//       <div className="card mt-6 overflow-hidden"><div className="border-b border-slate-200 px-5 py-4"><h2 className="font-semibold">Recent surveys</h2></div>
//         {surveys.length === 0 ? <div className="px-5 py-12 text-center text-sm text-slate-500">No surveys yet.</div> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3 font-medium">Title</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Questions</th><th className="px-5 py-3 font-medium">Responses</th><th className="px-5 py-3 font-medium">Updated</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y divide-slate-100">{surveys.slice(0, 8).map((survey) => <tr key={survey._id}><td className="px-5 py-4 font-medium">{survey.title}</td><td className="px-5 py-4"><StatusBadge status={survey.status} /></td><td className="px-5 py-4 text-slate-500">{survey.questions.length}</td><td className="px-5 py-4 text-slate-500">{survey.responseCount || 0}</td><td className="px-5 py-4 text-slate-500">{new Date(survey.updatedAt).toLocaleDateString()}</td><td className="px-5 py-4"><Link to={`/admin/surveys/${survey._id}/results`} className="inline-flex items-center gap-1 font-medium text-brand-600"><BarChart3 size={16} />Results</Link></td></tr>)}</tbody></table></div>}
//       </div>
//     </div>
//   );
// }

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  CheckCircle2,
  FilePenLine,
  Lock,
  Plus,
  BarChart3,
  Search,
  ArrowUpRight,
  Calendar,
  HelpCircle,
  MessageSquare,
  X,
} from 'lucide-react';
import api from '../services/api';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

export default function AdminDashboard() {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);

  // UI-only filter states
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    api
      .get('/surveys')
      .then(({ data }) => setSurveys(data.surveys))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  const stats = [
    {
      label: 'Total surveys',
      value: surveys.length,
      icon: ClipboardList,
      color: 'text-brand-600 bg-brand-50 ring-brand-600/15',
      filterKey: 'all',
    },
    {
      label: 'Total responses',
      value: surveys.reduce((sum, survey) => sum + (survey.responseCount || 0), 0),
      icon: BarChart3,
      color: 'text-sky-600 bg-sky-50 ring-sky-600/15',
      filterKey: null,
    },
    {
      label: 'Published',
      value: surveys.filter((s) => s.status === 'published').length,
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50 ring-emerald-600/15',
      filterKey: 'published',
    },
    {
      label: 'Drafts',
      value: surveys.filter((s) => s.status === 'draft').length,
      icon: FilePenLine,
      color: 'text-amber-600 bg-amber-50 ring-amber-600/15',
      filterKey: 'draft',
    },
    {
      label: 'Closed',
      value: surveys.filter((s) => s.status === 'closed').length,
      icon: Lock,
      color: 'text-slate-600 bg-slate-100 ring-slate-600/15',
      filterKey: 'closed',
    },
  ];

  // UI-only filtering for the recent surveys table
  const filteredSurveys = surveys.filter((survey) => {
    const matchesStatus =
      statusFilter === 'all' || survey.status === statusFilter;
    const matchesSearch = survey.title
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your surveys and responses at a glance
          </p>
        </div>
        <Link
          to="/admin/surveys/new"
          className="btn-primary group inline-flex items-center justify-center gap-2 shadow-sm shadow-brand-600/20 transition-all duration-200 hover:shadow-md active:scale-[0.98]"
        >
          <Plus
            size={18}
            className="transition-transform duration-200 group-hover:rotate-90"
          />
          <span>Create survey</span>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, color, filterKey }) => {
          const isClickable = filterKey !== null;
          const isActive = isClickable && statusFilter === filterKey;

          return (
            <div
              key={label}
              onClick={() => isClickable && setStatusFilter(filterKey)}
              className={`card group relative overflow-hidden rounded-2xl border bg-white p-5 transition-all duration-200 ${
                isClickable
                  ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md'
                  : 'hover:shadow-sm'
              } ${
                isActive
                  ? 'border-brand-600/40 ring-2 ring-brand-600/15'
                  : 'border-slate-200/80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                    {label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {value}
                  </p>
                </div>
                <div
                  className={`rounded-xl p-2.5 ring-1 transition-transform duration-200 group-hover:scale-110 ${color}`}
                >
                  <Icon size={20} />
                </div>
              </div>
              {isClickable && (
                <p className="mt-3 text-xs font-medium text-slate-400 transition-colors group-hover:text-brand-600">
                  {isActive ? 'Showing in table' : 'Click to filter'}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Recent Surveys Table Card */}
      <div className="card overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {/* Card Header with Search & Status Pills */}
        <div className="flex flex-col gap-3 border-b border-slate-200/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">
              Recent surveys
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
              {filteredSurveys.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Quick Search */}
            <div className="relative flex-1 sm:w-56 sm:flex-initial">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search surveys..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pr-8 pl-9 text-sm text-slate-700 placeholder:text-slate-400 transition-all focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/15 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Active Filter Reset Pill */}
            {statusFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="inline-flex items-center gap-1 rounded-xl border border-brand-600/20 bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-600 transition-colors hover:bg-brand-100"
              >
                <span className="capitalize">{statusFilter}</span>
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Empty State vs Table */}
        {surveys.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <ClipboardList size={24} />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-900">
              No surveys yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Create your first survey to start collecting responses.
            </p>
            <Link
              to="/admin/surveys/new"
              className="btn-primary mt-4 inline-flex items-center gap-1.5 text-sm"
            >
              <Plus size={16} />
              Create survey
            </Link>
          </div>
        ) : filteredSurveys.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              No matching surveys
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search or status filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setSearchQuery('');
              }}
              className="mt-3 text-sm font-semibold text-brand-600 hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-xs tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Title</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Questions</th>
                  <th className="px-5 py-3.5 font-semibold">Responses</th>
                  <th className="px-5 py-3.5 font-semibold">Updated</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSurveys.slice(0, 8).map((survey) => (
                  <tr
                    key={survey._id}
                    className="group transition-colors duration-150 hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4 font-medium text-slate-900">
                      {survey.title}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={survey.status} />
                    </td>
                    <td className="px-5 py-4 text-slate-600 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <HelpCircle size={14} className="text-slate-400" />
                        {survey.questions.length}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600 tabular-nums">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        <MessageSquare size={14} className="text-slate-400" />
                        {survey.responseCount || 0}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-500 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar size={14} className="text-slate-400" />
                        {new Date(survey.updatedAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/admin/surveys/${survey._id}/results`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50"
                      >
                        <BarChart3 size={15} />
                        <span>Results</span>
                        <ArrowUpRight
                          size={14}
                          className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}