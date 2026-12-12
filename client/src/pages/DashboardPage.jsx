import { useCallback, useEffect, useState } from 'react';
import { analyticsAPI, incidentAPI } from '../services/api';
import { Navbar } from '../components/Navbar';
import { KPICards } from '../components/KPICards';
import { AnalyticsPanel } from '../components/AnalyticsPanel';
import { FilterBar } from '../components/FilterBar';
import { IncidentTable } from '../components/IncidentTable';
import { IncidentModal } from '../components/IncidentModal';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../components/Toast';

const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  severity: 'All',
  serviceName: 'All',
  sort: 'newest',
  page: 1,
  limit: 8,
};

export const DashboardPage = () => {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [incidents, setIncidents] = useState([]);
  const [meta, setMeta] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();

  // Debounce search input to avoid excessive API calls while typing
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const res = await analyticsAPI.summary();
      setAnalytics(res.data);
    } catch {
      // Analytics errors are non-blocking; list error state handles offline banner
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  const loadIncidents = useCallback(async () => {
    setLoadingList(true);
    setFetchError('');
    try {
      const res = await incidentAPI.list({
        status: filters.status,
        severity: filters.severity,
        serviceName: filters.serviceName,
        sort: filters.sort,
        page: filters.page,
        limit: filters.limit,
        search: debouncedSearch || undefined,
      });
      setIncidents(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      setFetchError(err.message || 'Failed to load incidents.');
    } finally {
      setLoadingList(false);
    }
  }, [
    filters.status,
    filters.severity,
    filters.serviceName,
    filters.sort,
    filters.page,
    filters.limit,
    debouncedSearch,
  ]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const refreshAll = () => {
    loadIncidents();
    loadAnalytics();
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleSaveIncident = async (payload) => {
    setSubmitting(true);
    try {
      if (editingIncident?._id) {
        await incidentAPI.update(editingIncident._id, payload);
        showToast('Incident updated successfully', 'success');
      } else {
        await incidentAPI.create(payload);
        showToast('New incident logged', 'success');
      }
      setModalOpen(false);
      setEditingIncident(null);
      refreshAll();
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (id, nextStatus) => {
    try {
      await incidentAPI.update(id, { status: nextStatus });
      showToast(`Status updated to ${nextStatus}`, 'success');
      refreshAll();
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDeleteIncident = async (inc) => {
    if (!window.confirm(`Delete incident "${inc.title}"? This action cannot be undone.`)) {
      return;
    }
    try {
      await incidentAPI.remove(inc._id);
      showToast('Incident deleted', 'info');
      refreshAll();
    } catch (err) {
      showToast(err.message || 'Failed to delete incident', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Service Health & Incident Command
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Monitor active infrastructure incidents, SLA impact, and resolution velocity.
          </p>
        </div>

        <KPICards analytics={analytics} loading={loadingAnalytics} />

        <AnalyticsPanel analytics={analytics} loading={loadingAnalytics} />

        <FilterBar
          filters={filters}
          services={meta?.services || []}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
          onCreateClick={() => {
            setEditingIncident(null);
            setModalOpen(true);
          }}
        />

        {fetchError ? (
          <EmptyState
            isError
            title="Unable to load incidents"
            description={fetchError}
            actionLabel="Retry Connection"
            onAction={refreshAll}
          />
        ) : !loadingList && incidents.length === 0 ? (
          <EmptyState
            title="No matching incidents"
            description="No incidents match your current filters, or none have been logged yet."
            actionLabel="Reset Filters"
            onAction={handleResetFilters}
          />
        ) : (
          <IncidentTable
            incidents={incidents}
            loading={loadingList}
            meta={meta}
            onStatusChange={handleQuickStatusChange}
            onEdit={(inc) => {
              setEditingIncident(inc);
              setModalOpen(true);
            }}
            onDelete={handleDeleteIncident}
            onPageChange={(nextPage) => handleFilterChange('page', nextPage)}
          />
        )}
      </main>

      <IncidentModal
        isOpen={modalOpen}
        initialData={editingIncident}
        onClose={() => {
          setModalOpen(false);
          setEditingIncident(null);
        }}
        onSubmit={handleSaveIncident}
        submitting={submitting}
      />
    </div>
  );
};
