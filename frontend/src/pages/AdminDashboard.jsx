import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, CheckCircle2, FilePenLine, Lock, Plus, BarChart3 } from 'lucide-react';
import api from '../services/api';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

export default function AdminDashboard() {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/surveys').then(({ data }) => setSurveys(data.surveys)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  const stats = [
    { label: 'Total surveys', value: surveys.length, icon: ClipboardList, color: 'text-brand-600 bg-brand-50' },
    { label: 'Total responses', value: surveys.reduce((sum, survey) => sum + (survey.responseCount || 0), 0), icon: BarChart3, color: 'text-sky-600 bg-sky-50' },
    { label: 'Published', value: surveys.filter((s) => s.status === 'published').length, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Drafts', value: surveys.filter((s) => s.status === 'draft').length, icon: FilePenLine, color: 'text-amber-600 bg-amber-50' },
    { label: 'Closed', value: surveys.filter((s) => s.status === 'closed').length, icon: Lock, color: 'text-slate-600 bg-slate-100' }
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between"><div><h1 className="text-2xl font-bold">Dashboard</h1><p className="mt-1 text-sm text-slate-500">Monitor your surveys and responses</p></div><Link to="/admin/surveys/new" className="btn-primary"><Plus size={18} />Create survey</Link></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{stats.map(({ label, value, icon: Icon, color }) => <div key={label} className="card p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div><div className={`rounded-lg p-3 ${color}`}><Icon size={20} /></div></div></div>)}</div>
      <div className="card mt-6 overflow-hidden"><div className="border-b border-slate-200 px-5 py-4"><h2 className="font-semibold">Recent surveys</h2></div>
        {surveys.length === 0 ? <div className="px-5 py-12 text-center text-sm text-slate-500">No surveys yet.</div> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3 font-medium">Title</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Questions</th><th className="px-5 py-3 font-medium">Responses</th><th className="px-5 py-3 font-medium">Updated</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y divide-slate-100">{surveys.slice(0, 8).map((survey) => <tr key={survey._id}><td className="px-5 py-4 font-medium">{survey.title}</td><td className="px-5 py-4"><StatusBadge status={survey.status} /></td><td className="px-5 py-4 text-slate-500">{survey.questions.length}</td><td className="px-5 py-4 text-slate-500">{survey.responseCount || 0}</td><td className="px-5 py-4 text-slate-500">{new Date(survey.updatedAt).toLocaleDateString()}</td><td className="px-5 py-4"><Link to={`/admin/surveys/${survey._id}/results`} className="inline-flex items-center gap-1 font-medium text-brand-600"><BarChart3 size={16} />Results</Link></td></tr>)}</tbody></table></div>}
      </div>
    </div>
  );
}
