import { useNavigate } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import EmptyState from './EmptyState';
import { Briefcase } from 'lucide-react';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function ApplicationTable({ applications, onEdit, onDelete, limit }) {
  const navigate = useNavigate();
  const displayApps = limit ? applications.slice(0, limit) : applications;

  if (!displayApps || displayApps.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title="No applications yet"
        description="Start tracking your job search by adding your first application."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50/50">
          <tr>
            <th className="table-header">Company / Role</th>
            <th className="table-header hidden md:table-cell">Applied</th>
            <th className="table-header">Status</th>
            <th className="table-header hidden lg:table-cell">Type</th>
            <th className="table-header text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {displayApps.map((app) => (
            <tr
              key={app.id}
              className="hover:bg-gray-50/60 transition-colors cursor-pointer group"
              onClick={() => navigate(`/applications/${app.id}`)}
            >
              <td className="table-cell">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-navy-100 to-purple-100 flex items-center justify-center flex-shrink-0 border border-gray-100">
                    <span className="text-sm font-bold text-navy-700">
                      {app.company.charAt(0)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate max-w-[240px]">
                      {app.company}
                    </p>
                    <p className="text-xs text-gray-500 truncate max-w-[240px]">
                      {app.jobRole}
                    </p>
                  </div>
                </div>
              </td>
              <td className="table-cell hidden md:table-cell text-gray-600">
                {formatDate(app.applicationDate)}
              </td>
              <td className="table-cell">
                <StatusBadge status={app.status} />
              </td>
              <td className="table-cell hidden lg:table-cell">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                  {app.jobType}
                </span>
              </td>
              <td className="table-cell text-right">
                <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => navigate(`/applications/${app.id}`)}
                    className="p-2 rounded-lg text-gray-400 hover:text-navy-700 hover:bg-navy-50 transition-colors"
                    aria-label={`View ${app.company}`}
                    title="View details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  {onEdit && (
                    <button
                      onClick={() => onEdit(app)}
                      className="p-2 rounded-lg text-gray-400 hover:text-purple-700 hover:bg-purple-50 transition-colors"
                      aria-label={`Edit ${app.company}`}
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(app)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      aria-label={`Delete ${app.company}`}
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
