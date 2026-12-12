import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MessageSquarePlus, Save, Trash2, User } from 'lucide-react';
import { incidentAPI } from '../services/api';
import { Navbar } from '../components/Navbar';
import { SeverityBadge, StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../components/Toast';

const STATUS_FLOW = ['Open', 'Investigating', 'Mitigated', 'Resolved'];

export const IncidentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [noteMessage, setNoteMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const loadIncident = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await incidentAPI.getById(id);
      setIncident(res.data);
      setRootCause(res.data.rootCause || '');
    } catch (err) {
      setError(err.message || 'Incident not found');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIncident();
  }, [loadIncident]);

  const handleStatusChange = async (nextStatus) => {
    try {
      const res = await incidentAPI.update(id, { status: nextStatus });
      setIncident(res.data);
      showToast(`Incident marked ${nextStatus}`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleSaveRootCause = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await incidentAPI.update(id, { rootCause });
      setIncident(res.data);
      showToast('Root cause saved', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save root cause', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteMessage.trim()) return;
    setSaving(true);
    try {
      const res = await incidentAPI.addNote(id, noteMessage.trim());
      setIncident(res.data);
      setNoteMessage('');
      showToast('Timeline note added', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to add note', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this incident permanently?')) return;
    try {
      await incidentAPI.remove(id);
      showToast('Incident deleted', 'info');
      navigate('/');
    } catch (err) {
      showToast(err.message || 'Failed to delete incident', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Incident Console
          </Link>

          {incident && (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Incident
            </button>
          )}
        </div>

        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60" />
        ) : error || !incident ? (
          <EmptyState
            isError
            title="Incident Unavailable"
            description={error || 'Could not locate this incident.'}
            actionLabel="Return to Dashboard"
            onAction={() => navigate('/')}
          />
        ) : (
          <>
            {/* Header Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <SeverityBadge severity={incident.severity} />
                <StatusBadge status={incident.status} />
                <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                  {incident.serviceName}
                </span>
              </div>

              <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                {incident.title}
              </h1>

              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {incident.description}
              </p>

              <div className="flex flex-wrap gap-6 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  <span>Assignee: {incident.assignee || 'Unassigned'}</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Opened: {new Date(incident.createdAt).toLocaleString()}</span>
                </div>
                {incident.resolvedAt && (
                  <div className="flex items-center gap-1.5 font-mono text-emerald-600 dark:text-emerald-400">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Resolved: {new Date(incident.resolvedAt).toLocaleString()}</span>
                  </div>
                )}
              </div>

              {/* Status Workflow Stepper */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Workflow Progression
                </span>
                <div className="flex flex-wrap gap-2">
                  {STATUS_FLOW.map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => handleStatusChange(step)}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        incident.status === step
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {step}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Root Cause Analysis */}
              <form
                onSubmit={handleSaveRootCause}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 space-y-3"
              >
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Root Cause Summary
                </h2>
                <textarea
                  rows={5}
                  value={rootCause}
                  onChange={(e) => setRootCause(e.target.value)}
                  placeholder="Document underlying trigger, contributing factors, and permanent fix..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:opacity-90 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Root Cause
                </button>
              </form>

              {/* Activity & Timeline Notes */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 space-y-4">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Activity Timeline ({incident.notes?.length || 0})
                </h2>

                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteMessage}
                    onChange={(e) => setNoteMessage(e.target.value)}
                    placeholder="Add investigation update or handoff note..."
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={saving || !noteMessage.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
                  >
                    <MessageSquarePlus className="h-4 w-4" />
                    Post
                  </button>
                </form>

                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  {(!incident.notes || incident.notes.length === 0) && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No timeline notes recorded yet.
                    </p>
                  )}
                  {[...(incident.notes || [])].reverse().map((note, idx) => (
                    <div
                      key={note._id || idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {note.authorName}
                        </span>
                        <span className="font-mono">
                          {new Date(note.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                        {note.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
