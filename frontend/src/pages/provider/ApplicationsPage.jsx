import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApplicationStore } from '../../store/applicationStore';
import StatusChip from '../../components/ui/StatusChip';
import SpecTable from '../../components/ui/SpecTable';
import Button from '../../components/ui/Button';

export default function ApplicationsPage() {
  const navigate = useNavigate();
  const { applications, fetchApplications, isLoading } = useApplicationStore();

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const columns = [
    { header: 'Application ID', accessor: 'tracking_id', isBold: true },
    { header: 'Date', accessor: (app) => new Date(app.created_at).toLocaleDateString() },
    { header: 'Type', accessor: 'application_type_display' },
    { 
      header: 'Status', 
      accessor: (app) => <StatusChip status={app.status} /> 
    }
  ];

  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[20px] font-medium text-ink">My Applications</h1>
        <Button variant="primary" onClick={() => navigate('/applications/new')}>
          + New Application
        </Button>
      </div>

      <div className="bg-surface border-[0.5px] border-border2 rounded-lg p-6">
        {isLoading ? (
          <div className="py-10 text-center text-ink3 text-[13px] animate-pulse">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="py-12 text-center">
            <div className="text-[14px] font-medium text-ink mb-2">No applications yet</div>
            <p className="text-[13px] text-ink3 mb-4">Start your first credentialing application today.</p>
            <Button variant="primary">Get Started</Button>
          </div>
        ) : (
          <SpecTable columns={columns} data={applications} />
        )}
      </div>
    </div>
  );
}
