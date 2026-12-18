import { useCallback, useEffect, useState } from 'react';
import { candidatesApi } from '../api/client.js';
import CandidateModal from '../components/CandidateModal.jsx';
import CandidateTable from '../components/CandidateTable.jsx';
import DeleteConfirmModal from '../components/DeleteConfirmModal.jsx';
import FilterBar from '../components/FilterBar.jsx';
import Navbar from '../components/Navbar.jsx';
import StatsCards from '../components/StatsCards.jsx';
import Toast from '../components/Toast.jsx';

const INITIAL_COUNTS = {
  total: 0,
  Applied: 0,
  Interview: 0,
  Selected: 0,
  Rejected: 0,
};

export default function Dashboard() {
  const [candidates, setCandidates] = useState([]);
  const [counts, setCounts] = useState(INITIAL_COUNTS);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [candidateToDelete, setCandidateToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchCandidates = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await candidatesApi.list({
        search: debouncedSearch,
        status: statusFilter,
      });
      setCandidates(res.data || []);
      if (res.counts) setCounts(res.counts);
    } catch (err) {
      setError(err.message || 'Failed to fetch candidates.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const handleOpenAdd = () => {
    setEditingCandidate(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (candidate) => {
    setEditingCandidate(candidate);
    setModalOpen(true);
  };

  const handleSaveCandidate = async (payload, id) => {
    if (id) {
      await candidatesApi.update(id, payload);
      showToast('Candidate updated successfully.');
    } else {
      await candidatesApi.create(payload);
      showToast('Candidate added successfully.');
    }
    await fetchCandidates();
  };

  const handleQuickStatusUpdate = async (id, nextStatus) => {
    setUpdatingId(id);
    try {
      await candidatesApi.update(id, { applicationStatus: nextStatus });
      showToast(`Status updated to ${nextStatus}.`);
      await fetchCandidates();
    } catch (err) {
      showToast(err.message || 'Could not update status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!candidateToDelete) return;
    setDeleting(true);
    try {
      await candidatesApi.remove(candidateToDelete._id);
      showToast(`Removed ${candidateToDelete.name}.`);
      setCandidateToDelete(null);
      await fetchCandidates();
    } catch (err) {
      showToast(err.message || 'Failed to delete candidate.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setStatusFilter('All');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar onAddClick={handleOpenAdd} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <StatsCards
          counts={counts}
          activeStatus={statusFilter}
          onSelectStatus={setStatusFilter}
        />

        <FilterBar
          search={search}
          onSearchChange={setSearch}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          resultCount={candidates.length}
          loading={loading}
          onRefresh={fetchCandidates}
        />

        <CandidateTable
          candidates={candidates}
          loading={loading}
          error={error}
          updatingId={updatingId}
          onRetry={fetchCandidates}
          onStatusUpdate={handleQuickStatusUpdate}
          onEdit={handleOpenEdit}
          onDelete={setCandidateToDelete}
          onAddNew={handleOpenAdd}
          hasActiveFilters={Boolean(search.trim()) || statusFilter !== 'All'}
          onResetFilters={handleResetFilters}
        />
      </main>

      <CandidateModal
        isOpen={modalOpen}
        candidate={editingCandidate}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCandidate}
      />

      <DeleteConfirmModal
        candidate={candidateToDelete}
        deleting={deleting}
        onCancel={() => setCandidateToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
