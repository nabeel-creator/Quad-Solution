import { useState, useEffect } from 'react';
import SpecTable from '../../components/ui/SpecTable';
import api from '../../services/api';

export default function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      setIsLoading(true);
      try {
        const res = await api.get('/audit-logs/');
        setLogs(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const columns = [
    { 
      header: 'Timestamp', 
      accessor: (log) => new Date(log.created_at).toLocaleString(),
      isBold: true,
      width: '180px'
    },
    { header: 'Action', accessor: 'action_display', isMono: true },
    { header: 'User', accessor: 'user_name' },
    { header: 'Resource', accessor: (log) => `${log.resource_type} [${log.resource_id || '-'}]` },
    { 
      header: 'Changes', 
      accessor: (log) => (
        <div className="max-w-[300px] truncate text-[11px] font-mono text-ink3" title={JSON.stringify(log.changes)}>
          {log.changes ? JSON.stringify(log.changes) : '-'}
        </div>
      ) 
    },
    { header: 'IP Address', accessor: 'ip_address', isMono: true }
  ];

  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="mb-8">
        <h1 className="text-[20px] font-medium text-ink">System Audit Logs</h1>
        <p className="text-[13px] text-ink3 mt-1">A permanent record of all administrative and security actions.</p>
      </div>

      <div className="bg-surface border-[0.5px] border-border2 rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center animate-pulse italic text-ink3 text-[14px]">Fetching security logs...</div>
        ) : logs.length === 0 ? (
          <div className="py-20 text-center text-ink3 text-[14px]">No audit logs recorded yet.</div>
        ) : (
          <SpecTable columns={columns} data={logs} className="min-w-[1000px]" />
        )}
      </div>
    </div>
  );
}
