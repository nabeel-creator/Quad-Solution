import { useEffect } from 'react';
import { useAdminStore } from '../../store/adminStore';
import Button from '../../components/ui/Button';
import api from '../../services/api';

export default function AdminDashboard() {
  const { stats, fetchStats, isLoadingStats } = useAdminStore();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[20px] font-medium text-ink">Admin overview</h1>
          <p className="text-[13px] text-ink3 mt-1">Platform-wide application performance metrics.</p>
        </div>
        <Button 
          variant="outline" 
          className="border-danger text-danger hover:bg-danger/5"
          onClick={() => {
            api.downloadFile('/applications/export/csv/', 'dashboard_report.csv');
          }}
        >
           Generate report
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard 
          label="Total apps" 
          value={stats?.total_apps?.value} 
          trend={stats?.total_apps?.trend}
          isLoading={isLoadingStats}
        />
        <MetricCard 
          label="Pending review" 
          value={stats?.pending_review?.value} 
          trend={stats?.pending_review?.trend}
          variant="warning"
          isLoading={isLoadingStats}
        />
        <MetricCard 
          label="Approved (month)" 
          value={stats?.approved_month?.value} 
          trend={stats?.approved_month?.trend}
          variant="success"
          isLoading={isLoadingStats}
        />
        <MetricCard 
          label="Avg. process time" 
          value={stats?.avg_process_time?.value} 
          trend={stats?.avg_process_time?.trend}
          isLoading={isLoadingStats}
        />
      </div>

      <div className="bg-surface border-[0.5px] border-border2 rounded-lg p-6">
         <h2 className="text-[15px] font-medium text-ink mb-6">Submission Volume (Last 7 Days)</h2>
         <div className="h-[200px] flex items-end gap-3 md:gap-6 px-4">
            <Bar height="40%" label="Mon" />
            <Bar height="60%" label="Tue" />
            <Bar height="50%" label="Wed" />
            <Bar height="80%" label="Thu" />
            <Bar height="70%" label="Fri" active />
            <Bar height="55%" label="Sat" />
            <Bar height="90%" label="Sun" />
         </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, trend, variant = 'default', isLoading = false }) {
  const colorMap = {
    default: 'text-ink',
    warning: 'text-warn',
    success: 'text-accent2'
  };

  return (
    <div className="bg-surface border-[0.5px] border-border2 rounded-xl p-5 shadow-sm">
      <div className="text-[11px] text-ink3 uppercase tracking-widest font-medium mb-2">{label}</div>
      <div className={`text-[28px] font-medium ${colorMap[variant]}`}>
        {isLoading ? <div className="h-8 w-16 bg-surface-2 animate-pulse rounded" /> : value ?? 0}
      </div>
      <div className={`text-[11px] mt-1 ${colorMap[variant]} opacity-80`}>
        {isLoading ? <div className="h-3 w-24 bg-surface-2 animate-pulse rounded mt-1" /> : trend}
      </div>
    </div>
  );
}

function Bar({ height, label, active = false }) {
  return (
    <div className="flex-1 flex flex-col items-center gap-2 group">
      <div className="w-full relative flex items-end h-[160px]">
        <div 
          className={`w-full rounded-t-lg transition-all duration-500 cursor-pointer ${active ? 'bg-accent' : 'bg-accent-soft group-hover:bg-accent/40'}`}
          style={{ height }}
        />
      </div>
      <div className={`text-[10px] uppercase font-medium tracking-tight ${active ? 'text-accent' : 'text-ink3'}`}>
        {label}
      </div>
    </div>
  );
}
