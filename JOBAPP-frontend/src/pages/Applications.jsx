import { useState, useMemo } from 'react';
import { Search, Filter, Plus, Briefcase } from 'lucide-react';
import ApplicationTable from '../components/ApplicationTable';
import Button from '../components/Button';
import Modal from '../components/Modal';
import ApplicationForm from '../components/ApplicationForm';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { STATUSES } from '../data/mockData';

export default function Applications({ applications, onAdd, onUpdate, onDelete }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const searchLower = search.toLowerCase().trim();
      const matchesSearch =
        !searchLower ||
        app.company.toLowerCase().includes(searchLower) ||
        app.jobRole.toLowerCase().includes(searchLower) ||
        (app.location && app.location.toLowerCase().includes(searchLower));
      const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const handleAdd = (data) => {
    onAdd(data);
    setIsAddOpen(false);
  };

  const handleEdit = (data) => {
    if (!editingApp) return;
    onUpdate(editingApp.id, data);
    setEditingApp(null);
  };

  const handleDelete = () => {
    if (!deletingApp) return;
    onDelete(deletingApp.id);
    setDeletingApp(null);
  };

  const statusCounts = useMemo(() => {
    const counts = { all: applications.length };
    Object.values(STATUSES).forEach((s) => {
      counts[s] = applications.filter((a) => a.status === s).length;
    });
    return counts;
  }, [applications]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Applications
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track all your job applications in one place.
          </p>
        </div>
        <Button
          variant="purple"
          onClick={() => setIsAddOpen(true)}
          icon={
            <Plus className="w-4 h-4" />
          }
        >
          Add Application
        </Button>
      </div>

      <div className="card p-4">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by company, role, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10 bg-gray-50 border-gray-200"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <Filter className="w-4 h-4 text-gray-400 flex-shrink-0 hidden sm:block" />
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === 'all'
                  ? 'bg-navy-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All ({statusCounts.all})
            </button>
            {Object.values(STATUSES).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  statusFilter === status
                    ? 'bg-navy-700 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status} ({statusCounts[status]})
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-1">
        <span className="text-xs text-gray-500">Showing</span>
        <span className="text-xs font-semibold text-gray-700">
          {filteredApplications.length}
        </span>
        <span className="text-xs text-gray-500">of</span>
        <span className="text-xs font-semibold text-gray-700">
          {applications.length}
        </span>
        <span className="text-xs text-gray-500">applications</span>
        {statusFilter !== 'all' && (
          <>
            <span className="text-xs text-gray-400 mx-1">·</span>
            <span className="inline-flex items-center gap-1 text-xs text-gray-500">
              Filter: <StatusBadge status={statusFilter} />
            </span>
          </>
        )}
      </div>

      <div className="card overflow-hidden">
        {filteredApplications.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title={applications.length === 0 ? 'No applications yet' : 'No applications match'}
            description={
              applications.length === 0
                ? 'Start tracking your job search by adding your first application.'
                : 'Try adjusting your search query or clearing the status filter.'
            }
            actionLabel={applications.length === 0 ? 'Add Application' : 'Clear filters'}
            onAction={
              applications.length === 0
                ? () => setIsAddOpen(true)
                : () => {
                    setSearch('');
                    setStatusFilter('all');
                  }
            }
          />
        ) : (
          <ApplicationTable
            applications={filteredApplications}
            onEdit={(app) => setEditingApp(app)}
            onDelete={(app) => setDeletingApp(app)}
          />
        )}
      </div>

      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add New Application"
        size="lg"
      >
        <ApplicationForm
          onSubmit={handleAdd}
          onCancel={() => setIsAddOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={!!editingApp}
        onClose={() => setEditingApp(null)}
        title="Edit Application"
        size="lg"
      >
        <ApplicationForm
          initialApp={editingApp}
          onSubmit={handleEdit}
          onCancel={() => setEditingApp(null)}
        />
      </Modal>

      <Modal
        isOpen={!!deletingApp}
        onClose={() => setDeletingApp(null)}
        title="Delete Application"
        size="sm"
        footer={
          <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 w-full">
            <Button variant="secondary" onClick={() => setDeletingApp(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Yes, Delete
            </Button>
          </div>
        }
      >
        <div className="text-center py-2">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
            <svg className="w-7 h-7 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-gray-900 mb-2">
            Are you sure you want to delete this application?
          </h3>
          <p className="text-sm text-gray-600">
            You're removing <span className="font-semibold text-gray-900">{deletingApp?.company}</span> —{' '}
            <span className="text-gray-500">{deletingApp?.jobRole}</span>. This action cannot be undone.
          </p>
        </div>
      </Modal>
    </div>
  );
}
