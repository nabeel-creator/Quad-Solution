import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '../../store/adminStore';
import StatusChip from '../../components/ui/StatusChip';
import SpecTable from '../../components/ui/SpecTable';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Forms';

export default function ApplicationQueue() {
  const navigate = useNavigate();
  const { 
    queue, fetchQueue, isLoadingQueue, setFilters, filters,
    staff, fetchStaff, assignApplications
  } = useAdminStore();
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchQueue();
    fetchStaff();
  }, [fetchQueue, fetchStaff]);

  const handleBulkAssign = async (userId) => {
    if (!userId) return;
    const res = await assignApplications(selectedIds, userId);
    if (res.success) {
      setSelectedIds([]);
      alert('Applications assigned successfully');
    } else {
      alert(res.error || 'Failed to assign applications');
    }
  };

  const handleSearch = (e) => {
    setFilters({ search: e.target.value });
  };

  const handleStatusFilter = (e) => {
    setFilters({ status: e.target.value });
  };

  const handleTypeFilter = (e) => {
    setFilters({ application_type: e.target.value });
  };

  const getDaysPending = (dateStr) => {
    const diff = new Date() - new Date(dateStr);
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  const columns = [
    { 
      header: '', 
      accessor: (app) => (
        <input 
          type="checkbox" 
          checked={selectedIds.includes(app.id)}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
             if (e.target.checked) setSelectedIds([...selectedIds, app.id]);
             else setSelectedIds(selectedIds.filter(id => id !== app.id));
          }}
          className="w-4 h-4 rounded border-border cursor-pointer accent-accent"
        />
      ) 
    },
    { 
      header: 'Provider', 
      accessor: (app) => (
        <div className="font-medium text-ink">
          {app.provider_name || 'Dr. Unknown'}
        </div>
      )
    },
    { header: 'App ID', accessor: 'tracking_id', isBold: true, isMono: true },
    { header: 'Type', accessor: 'application_type_display' },
    { 
      header: 'Status', 
      accessor: (app) => <StatusChip status={app.status_display} /> 
    },
    { 
      header: 'Assigned', 
      accessor: (app) => (
        <div className="text-ink3 text-[12px]">
          {app.assigned_to_name || 'Unassigned'}
        </div>
      )
    },
    { 
      header: 'Days', 
      accessor: (app) => {
        const days = getDaysPending(app.submitted_at || app.created_at);
        const isUrgent = days > 7;
        return (
          <div className={`font-medium ${isUrgent ? 'text-danger flex items-center gap-1' : 'text-ink2'}`}>
            {days}d {isUrgent && <span>⚠</span>}
          </div>
        );
      }
    }
  ];

  return (
    <div>
    <div className="max-w-full">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-[20px] font-medium text-ink">Application Queue</h1>
          {selectedIds.length > 0 && (
            <div className="bg-accent-soft px-3 py-1.5 rounded-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
              <span className="text-[12px] text-accent font-medium">{selectedIds.length} selected</span>
              <select 
                className="bg-accent text-white text-[12px] font-medium px-2 py-1 rounded outline-none border-none cursor-pointer"
                onChange={(e) => handleBulkAssign(e.target.value)}
                value=""
              >
                <option value="" disabled>Assign to...</option>
                {staff.map(u => (
                  <option key={u.id} value={u.id}>{u.full_name}</option>
                ))}
              </select>
            </div>
          )}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              const url = `${import.meta.env.VITE_API_URL}/admin/applications/export/csv/`;
              window.open(url, '_blank');
            }}
          >
            Export to CSV
          </Button>
        </div>
      </div>

      <div className="bg-surface border-[0.5px] border-border2 rounded-lg p-5">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
          <div className="flex-1 w-full">
            <Input 
              placeholder="Search by name, NPI, or app ID..." 
              value={filters.search}
              onChange={handleSearch}
              className="bg-surface-2"
            />
          </div>
          <div className="w-full md:w-[180px]">
            <Select value={filters.status} onChange={handleStatusFilter}>
              <option value="">All Statuses</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="PENDING_INFO">Pending Info</option>
              <option value="APPROVED">Approved</option>
            </Select>
          </div>
          <div className="w-full md:w-[180px]">
             <Select value={filters.application_type} onChange={handleTypeFilter}>
              <option value="">All Types</option>
              <option value="initial">Initial</option>
              <option value="re_cred">Re-credentialing</option>
              <option value="privileging">Privileging</option>
            </Select>
          </div>
        </div>

        {isLoadingQueue ? (
          <div className="py-20 text-center text-ink3 text-[13px] animate-pulse italic">
            Fetching application pool...
          </div>
        ) : queue.length === 0 ? (
          <div className="py-20 text-center">
            <div className="text-[14px] text-ink3">No applications found matching your filters.</div>
          </div>
        ) : (
          <SpecTable 
            columns={columns} 
            data={queue} 
            onRowClick={(row) => navigate(`/admin/review/${row.id}`)}
          />
        )}
      </div>
    </div>
    
  );
}
