import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Users,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Calendar,
  Clock,
  Sparkles,
} from 'lucide-react';
import StatsCard from '../components/StatsCard';
import StatusBadge from '../components/StatusBadge';
import ApplicationTable from '../components/ApplicationTable';
import Button from '../components/Button';

export default function Dashboard({ applications, onQuickAdd }) {
  const stats = useMemo(() => {
    return {
      total: applications.length,
      interviews: applications.filter(
        (a) => a.status === 'Interview' || a.status === 'Screening'
      ).length,
      selected: applications.filter((a) => a.status === 'Accepted' || a.status === 'Offer').length,
      rejected: applications.filter((a) => a.status === 'Rejected').length,
    };
  }, [applications]);

  const statusBreakdown = useMemo(() => {
    const counts = {};
    ['Applied', 'Screening', 'Interview', 'Offer', 'Accepted', 'Rejected'].forEach((s) => {
      counts[s] = applications.filter((a) => a.status === s).length;
    });
    return counts;
  }, [applications]);

  const upcomingInterviews = useMemo(() => {
    return applications
      .filter((a) => a.timeline && a.timeline.some((t) => t.event.toLowerCase().includes('schedul')))
      .slice(0, 3);
  }, [applications]);

  const maxCount = Math.max(1, ...Object.values(statusBreakdown));
  const conversionRate = stats.total > 0 ? Math.round((stats.selected / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500 font-medium">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Welcome back, Alex 👋
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            You have {stats.interviews} active interview pipelines. Keep the momentum going!
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="purple" onClick={onQuickAdd} icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          }>
            Quick Add
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <StatsCard
          title="Total Applications"
          value={stats.total}
          icon={Briefcase}
          trend="up"
          trendValue="+3"
          color="navy"
        />
        <StatsCard
          title="Interviews"
          value={stats.interviews}
          icon={Users}
          trend="up"
          trendValue="+1"
          color="purple"
        />
        <StatsCard
          title="Offers / Accepted"
          value={stats.selected}
          icon={CheckCircle2}
          trend="up"
          trendValue="+1"
          color="green"
        />
        <StatsCard
          title="Rejected"
          value={stats.rejected}
          icon={XCircle}
          trend="down"
          trendValue="-2"
          color="red"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-gray-900">Status Overview</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Success rate: <span className="font-semibold text-green-600">{conversionRate}%</span>
              </p>
            </div>
            <Link
              to="/applications"
              className="text-sm font-semibold text-navy-700 hover:text-navy-800 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {Object.entries(statusBreakdown).map(([status, count]) => {
              const pct = (count / maxCount) * 100;
              const barColor = {
                Applied: 'bg-blue-500',
                Screening: 'bg-yellow-500',
                Interview: 'bg-purple-500',
                Offer: 'bg-indigo-500',
                Accepted: 'bg-green-500',
                Rejected: 'bg-red-500',
              }[status];
              return (
                <div key={status}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={status} />
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{count}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5">
            <Calendar className="w-5 h-5 text-purple-600" />
            <h2 className="text-base font-bold text-gray-900">Upcoming</h2>
          </div>
          {upcomingInterviews.length > 0 ? (
            <div className="space-y-3">
              {upcomingInterviews.map((app) => {
                const lastEvent = app.timeline[app.timeline.length - 1];
                return (
                  <Link
                    key={app.id}
                    to={`/applications/${app.id}`}
                    className="block p-3 rounded-xl border border-gray-100 hover:border-purple-200 hover:bg-purple-50/30 transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-navy-50 border border-navy-100 flex items-center justify-center flex-shrink-0">
                        <Clock className="w-4 h-4 text-navy-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-purple-700">
                          {app.company}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{app.jobRole}</p>
                        {lastEvent && (
                          <p className="text-xs text-gray-400 mt-1">{lastEvent.event}</p>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Sparkles className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No upcoming interviews</p>
            </div>
          )}

          <Link
            to="/ai-tools"
            className="mt-5 w-full block text-center p-3 rounded-xl bg-gradient-to-br from-navy-50 to-purple-50 border border-purple-100 hover:border-purple-200 transition-all"
          >
            <p className="text-sm font-semibold text-navy-800 flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-600" />
              Prepare with AI Coach
            </p>
            <p className="text-xs text-gray-500 mt-0.5">Generate tailored interview questions</p>
          </Link>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h2 className="text-base font-bold text-gray-900">Recent Applications</h2>
            <p className="text-sm text-gray-500 mt-0.5">Latest submissions from your job search</p>
          </div>
          <Link
            to="/applications"
            className="text-sm font-semibold text-navy-700 hover:text-navy-800 inline-flex items-center gap-1 flex-shrink-0"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <ApplicationTable applications={applications} limit={5} />
      </div>
    </div>
  );
}
