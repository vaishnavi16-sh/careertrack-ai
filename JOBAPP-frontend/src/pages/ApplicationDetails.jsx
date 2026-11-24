import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Calendar,
  MapPin,
  DollarSign,
  Briefcase,
  Clock,
  StickyNote,
  CheckCircle2,
  Building,
  Trash2,
  Plus,
  Save,
  Sparkles,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import Button from '../components/Button';
import Modal from '../components/Modal';
import ApplicationForm from '../components/ApplicationForm';
import Input, { Textarea, Select } from '../components/Input';
import EmptyState from '../components/EmptyState';
import { STATUSES } from '../data/mockData';

function formatDateLong(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ApplicationDetails({ applications, onUpdate, onDelete }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [showTimelineForm, setShowTimelineForm] = useState(false);
  const [timelineForm, setTimelineForm] = useState({
    date: new Date().toISOString().split('T')[0],
    event: '',
    description: '',
  });
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');

  const app = applications.find((a) => a.id === id);

  const timelineSorted = useMemo(() => {
    if (!app?.timeline) return [];
    return [...app.timeline].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [app]);

  if (!app) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate('/applications')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Applications
        </button>
        <EmptyState
          title="Application not found"
          description="This application may have been deleted or doesn't exist."
          actionLabel="Go to Applications"
          onAction={() => navigate('/applications')}
        />
      </div>
    );
  }

  const handleEdit = (data) => {
    onUpdate(app.id, data);
    setIsEditOpen(false);
  };

  const handleDelete = () => {
    onDelete(app.id);
    setIsDeleteOpen(false);
    navigate('/applications');
  };

  const handleAddTimeline = () => {
    if (!timelineForm.event.trim() || !timelineForm.date) return;
    const newEntry = {
      date: timelineForm.date,
      event: timelineForm.event.trim(),
      description: timelineForm.description.trim(),
    };
    onUpdate(app.id, { timeline: [...(app.timeline || []), newEntry] });
    setTimelineForm({
      date: new Date().toISOString().split('T')[0],
      event: '',
      description: '',
    });
    setShowTimelineForm(false);
  };

  const handleSaveNote = () => {
    onUpdate(app.id, { notes: notesDraft });
    setIsEditingNotes(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 flex-wrap">
        <button
          onClick={() => navigate('/applications')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsEditOpen(true)}
            icon={<Pencil className="w-4 h-4" />}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsDeleteOpen(true)}
            icon={<Trash2 className="w-4 h-4 text-red-500" />}
            className="hover:text-red-600 hover:bg-red-50"
          >
            <span className="text-red-600">Delete</span>
          </Button>
        </div>
      </div>

      <div className="card p-6 sm:p-8 overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-navy-700 via-purple-600 to-navy-700" />
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5 pt-2">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-navy-100 to-purple-100 border border-gray-200 flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-extrabold text-navy-700">
                {app.company.charAt(0)}
              </span>
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                {app.jobRole}
              </h1>
              <p className="mt-1 text-lg text-gray-600 flex items-center gap-2 flex-wrap">
                <Building className="w-4 h-4 text-gray-400" />
                {app.company}
              </p>
              <div className="mt-3 flex items-center gap-2.5 flex-wrap">
                <StatusBadge status={app.status} />
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                  <Briefcase className="w-3 h-3 text-gray-400" /> {app.jobType}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-1 md:text-right md:min-w-[180px]">
            {app.location && (
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
                  Location
                </p>
                <p className="text-sm font-semibold text-gray-700 flex md:justify-end items-center md:gap-1 gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 md:order-last" />
                  {app.location}
                </p>
              </div>
            )}
            {app.salaryRange && (
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
                  Salary Range
                </p>
                <p className="text-sm font-semibold text-green-700 flex md:justify-end items-center md:gap-1 gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-green-500 md:order-last" />
                  {app.salaryRange}
                </p>
              </div>
            )}
            <div>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
                Applied
              </p>
              <p className="text-sm font-semibold text-gray-700 flex md:justify-end items-center md:gap-1 gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gray-400 md:order-last" />
                {formatDateLong(app.applicationDate)}
              </p>
            </div>
          </div>
        </div>

        {app.description && (
          <div className="mt-6 pt-6 border-t border-gray-100">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              About this role
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">{app.description}</p>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link
            to={`/ai-tools?role=${encodeURIComponent(app.jobRole)}&company=${encodeURIComponent(app.company)}`}
            className="btn btn-secondary w-full sm:w-auto"
          >
            <Sparkles className="w-4 h-4 text-purple-600" />
            Prep with AI Coach
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card overflow-hidden lg:col-span-2">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-navy-700" />
                Timeline
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Track every step of your application journey
              </p>
            </div>
            {!showTimelineForm && (
              <button
                onClick={() => setShowTimelineForm(true)}
                className="btn btn-primary"
                style={{ paddingLeft: '0.75rem', paddingRight: '0.75rem', paddingTop: '0.5rem', paddingBottom: '0.5rem', fontSize: '0.75rem' }}
              >
                <Plus className="w-4 h-4" /> Add Event
              </button>
            )}
          </div>

          <div className="p-6">
            {showTimelineForm && (
              <div className="mb-6 p-4 rounded-xl border border-purple-200 bg-purple-50/40 space-y-4">
                <p className="text-sm font-bold text-purple-900 flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add New Timeline Event
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="t-date"
                    label="Date"
                    type="date"
                    value={timelineForm.date}
                    onChange={(e) => setTimelineForm((t) => ({ ...t, date: e.target.value }))}
                  />
                  <Select
                    id="t-event"
                    label="Event"
                    value={timelineForm.event}
                    onChange={(e) => setTimelineForm((t) => ({ ...t, event: e.target.value }))}
                  >
                    <option value="">Select or type...</option>
                    <option value="Application submitted">Application submitted</option>
                    <option value="Recruiter screen">Recruiter screen</option>
                    <option value="Technical interview">Technical interview</option>
                    <option value="Take-home assignment">Take-home assignment</option>
                    <option value="Onsite interview">Onsite interview</option>
                    <option value="Offer received">Offer received</option>
                    <option value="Offer accepted">Offer accepted</option>
                    <option value="Rejection">Rejection</option>
                  </Select>
                </div>
                <Textarea
                  id="t-desc"
                  label="Details (optional)"
                  rows={2}
                  placeholder="Interviewer names, topics covered, next steps..."
                  value={timelineForm.description}
                  onChange={(e) => setTimelineForm((t) => ({ ...t, description: e.target.value }))}
                />
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setShowTimelineForm(false);
                      setTimelineForm({
                        date: new Date().toISOString().split('T')[0],
                        event: '',
                        description: '',
                      });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="purple"
                    size="sm"
                    onClick={handleAddTimeline}
                    disabled={!timelineForm.event.trim() || !timelineForm.date}
                    icon={<Save className="w-4 h-4" />}
                  >
                    Save Event
                  </Button>
                </div>
              </div>
            )}

            {timelineSorted.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No timeline events"
                description="Start tracking by adding your first event."
                actionLabel="Add Event"
                onAction={() => setShowTimelineForm(true)}
              />
            ) : (
              <ol className="relative border-l-2 border-gray-100 ml-3 space-y-6">
                {timelineSorted.map((entry, i) => {
                  const isFirst = i === 0;
                  return (
                    <li key={i} className="ml-6">
                      <span
                        className={`absolute -left-[9px] w-4 h-4 rounded-full border-2 border-white ${
                          isFirst
                            ? 'bg-gradient-to-br from-navy-600 to-purple-600 shadow-md shadow-navy-200'
                            : 'bg-gray-300'
                        }`}
                      />
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-bold text-gray-900">{entry.event}</h4>
                            {isFirst && (
                              <span className="text-[10px] font-semibold text-white bg-gradient-to-r from-navy-600 to-purple-600 px-2 py-0.5 rounded-full">
                                LATEST
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-gray-500 mt-0.5 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDateLong(entry.date)}
                          </p>
                          {entry.description && (
                            <p className="mt-2 text-sm text-gray-600 leading-relaxed p-3 rounded-lg bg-gray-50 border border-gray-100 max-w-2xl">
                              {entry.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>

        <div className="card overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-purple-600" />
                Notes
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Private thoughts and prep
              </p>
            </div>
            {isEditingNotes ? (
              <div className="flex items-center gap-1">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setIsEditingNotes(false);
                    setNotesDraft(app.notes || '');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSaveNote}
                  icon={<Save className="w-4 h-4" />}
                >
                  Save
                </Button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setNotesDraft(app.notes || '');
                  setIsEditingNotes(true);
                }}
                className="p-2 rounded-lg text-gray-400 hover:text-navy-700 hover:bg-navy-50 transition-colors"
                aria-label="Edit notes"
                title="Edit notes"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="p-6 flex-1 min-h-[200px]">
            {isEditingNotes ? (
              <Textarea
                id="notes-edit"
                rows={10}
                placeholder="Write your notes here... interviewer names, questions asked, follow-up items, salary expectations, etc."
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="text-sm leading-relaxed h-full"
              />
            ) : (
              <div className="h-full">
                {(app.notes && app.notes.trim()) ? (
                  <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {app.notes}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center py-8">
                    <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center mb-3">
                      <StickyNote className="w-6 h-6 text-purple-400" strokeWidth={1.5} />
                    </div>
                    <p className="text-sm font-semibold text-gray-700">No notes yet</p>
                    <p className="text-xs text-gray-500 mt-1 max-w-[180px]">
                      Jot down interviewer names, questions, and next steps.
                    </p>
                    <button
                      onClick={() => {
                        setNotesDraft('');
                        setIsEditingNotes(true);
                      }}
                      className="mt-3 text-xs font-semibold text-purple-700 hover:text-purple-800 inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add a note
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Application"
        size="lg"
      >
        <ApplicationForm
          initialApp={app}
          onSubmit={handleEdit}
          onCancel={() => setIsEditOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Application"
        size="sm"
        footer={
          <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 w-full">
            <Button variant="secondary" onClick={() => setIsDeleteOpen(false)}>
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
            <Trash2 className="w-7 h-7 text-red-600" />
          </div>
          <h3 className="text-base font-bold text-gray-900 mb-2">
            Permanently delete this application?
          </h3>
          <p className="text-sm text-gray-600">
            <span className="font-semibold text-gray-900">{app.company}</span> —{' '}
            <span className="text-gray-500">{app.jobRole}</span>
            <br />
            All timeline events and notes will be removed.
          </p>
        </div>
      </Modal>
    </div>
  );
}
