import { useState, useEffect } from 'react';
import Input, { Select, Textarea } from './Input';
import Button from './Button';
import { STATUSES, JOB_TYPES } from '../data/mockData';

const emptyForm = {
  company: '',
  jobRole: '',
  applicationDate: new Date().toISOString().split('T')[0],
  status: STATUSES.APPLIED,
  jobType: JOB_TYPES.FULL_TIME,
  location: '',
  salaryRange: '',
  description: '',
  notes: '',
};

export default function ApplicationForm({ initialApp, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const isEdit = !!initialApp;

  useEffect(() => {
    if (initialApp) {
      setForm({
        company: initialApp.company || '',
        jobRole: initialApp.jobRole || '',
        applicationDate: initialApp.applicationDate || new Date().toISOString().split('T')[0],
        status: initialApp.status || STATUSES.APPLIED,
        jobType: initialApp.jobType || JOB_TYPES.FULL_TIME,
        location: initialApp.location || '',
        salaryRange: initialApp.salaryRange || '',
        description: initialApp.description || '',
        notes: initialApp.notes || '',
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [initialApp]);

  const validate = () => {
    const e = {};
    if (!form.company.trim()) e.company = 'Company name is required';
    if (!form.jobRole.trim()) e.jobRole = 'Job role is required';
    if (!form.applicationDate) e.applicationDate = 'Application date is required';
    if (form.company.trim() && form.company.trim().length < 2) {
      e.company = 'Company name must be at least 2 characters';
    }
    if (form.jobRole.trim() && form.jobRole.trim().length < 2) {
      e.jobRole = 'Job role must be at least 2 characters';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      company: form.company.trim(),
      jobRole: form.jobRole.trim(),
      location: form.location.trim(),
      salaryRange: form.salaryRange.trim(),
      description: form.description.trim(),
      notes: form.notes.trim(),
    });
  };

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((er) => ({ ...er, [field]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Input
          id="company"
          label="Company Name *"
          placeholder="e.g. Google, Stripe, Notion"
          value={form.company}
          onChange={update('company')}
          error={errors.company}
          autoFocus
        />
        <Input
          id="jobRole"
          label="Job Role *"
          placeholder="e.g. Senior Frontend Engineer"
          value={form.jobRole}
          onChange={update('jobRole')}
          error={errors.jobRole}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Input
          id="applicationDate"
          label="Application Date *"
          type="date"
          value={form.applicationDate}
          onChange={update('applicationDate')}
          error={errors.applicationDate}
        />
        <Select
          id="status"
          label="Status"
          value={form.status}
          onChange={update('status')}
        >
          {Object.values(STATUSES).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Select
          id="jobType"
          label="Job Type"
          value={form.jobType}
          onChange={update('jobType')}
        >
          {Object.values(JOB_TYPES).map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
        <Input
          id="location"
          label="Location"
          placeholder="e.g. Remote, San Francisco"
          value={form.location}
          onChange={update('location')}
        />
        <Input
          id="salaryRange"
          label="Salary Range"
          placeholder="e.g. $150k - $180k"
          value={form.salaryRange}
          onChange={update('salaryRange')}
        />
      </div>

      <Textarea
        id="description"
        label="Job Description"
        placeholder="Brief description of the role or team..."
        rows={3}
        value={form.description}
        onChange={update('description')}
      />

      <Textarea
        id="notes"
        label="Notes"
        placeholder="Recruiter name, referral contact, interview prep notes..."
        rows={3}
        value={form.notes}
        onChange={update('notes')}
      />

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-gray-100 -mx-6 px-6 -mb-5 pb-5">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {isEdit ? 'Save Changes' : 'Add Application'}
        </Button>
      </div>
    </form>
  );
}
