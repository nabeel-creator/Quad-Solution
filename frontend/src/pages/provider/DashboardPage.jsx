import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import { useApplicationStore } from '../../store/applicationStore';
import StatusChip from '../../components/ui/StatusChip';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { stats, fetchStats, isLoadingStats } = useProfileStore();
  const { applications, fetchApplications, isLoading: isAppLoading } = useApplicationStore();
  const isClinicAdmin = user?.user_type === 'clinic_admin';

  useEffect(() => {
    fetchStats();
    fetchApplications();
  }, [fetchStats, fetchApplications]);

  const recentApplications = applications.slice(0, 5);

  return (
    <div className="max-w-[1200px] mx-auto">
      {/* Stat Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
        <StatCard
          label="Active apps"
          value={isLoadingStats ? '-' : stats?.active_apps?.value || 0}
          trend={stats?.active_apps?.trend || 'all time'}
          isLoading={isLoadingStats}
        />
        <StatCard
          label="Approved"
          value={isLoadingStats ? '-' : stats?.approved?.value || 0}
          trend={stats?.approved?.trend || 'all time'}
          isLoading={isLoadingStats}
        />
        <StatCard
          label="Docs expiring"
          value={isLoadingStats ? '-' : stats?.docs_expiring?.value || 0}
          trend={stats?.docs_expiring?.trend || 'within 30 days'}
          isWarning={(stats?.docs_expiring?.value || 0) > 0}
          isLoading={isLoadingStats}
        />
        <StatCard
          label="Messages"
          value={isLoadingStats ? '-' : stats?.unread_messages?.value || 0}
          trend={stats?.unread_messages?.trend || 'unread'}
          isLoading={isLoadingStats}
        />
      </div>

      {/* Expiry Alerts (mocking as requested in PRD if expiry > 0) */}
      {!isLoadingStats && stats?.docs_expiring?.value > 0 && (
        <div className="bg-warn-soft border-[0.5px] border-warn/20 rounded-lg p-3 md:p-4 text-warn mb-8 flex gap-3 text-[13px]">
          <span className="shrink-0 text-[14px]">⚠️</span>
          <span>You have {stats.docs_expiring.value} document(s) expiring within 30 days. <button className="text-warn font-medium hover:underline border-none bg-transparent cursor-pointer p-0">Review documents</button></span>
        </div>
      )}

      {/* Recent Applications Table */}
      <h2 className="text-[15px] font-medium text-ink mb-4">Recent Applications</h2>
      <div className="bg-surface border-[0.5px] border-border2 rounded-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center px-4 py-3 border-b-[0.5px] border-border2 bg-surface-3">
          <div className="flex-2 text-[10px] font-medium text-ink3 uppercase tracking-widest">Application ID</div>
          <div className="flex-1.5 text-[10px] font-medium text-ink3 uppercase tracking-widest hidden sm:block">Submitted</div>
          <div className="flex-1.5 text-[10px] font-medium text-ink3 uppercase tracking-widest">Type</div>
          <div className="flex-1 text-[10px] font-medium text-ink3 uppercase tracking-widest">Status</div>
        </div>

        {/* Body */}
        {isAppLoading ? (
           <div className="py-20 text-center animate-pulse italic text-ink3 text-[13px]">Loading workspace...</div>
        ) : recentApplications.length === 0 ? (
           <div className="py-20 text-center flex flex-col items-center">
              <div className="w-12 h-12 bg-surface-2 rounded-full flex items-center justify-center text-ink3 mb-3">
                <FileText size={20} />
              </div>
              <div className="text-[14px] font-medium text-ink">
                {isClinicAdmin ? 'No active clinic applications' : 'No active applications'}
              </div>
              <p className="text-[12px] text-ink3 mt-1 mb-4">
                {isClinicAdmin 
                  ? "Your clinic hasn't started any provider credentialing applications yet." 
                  : "You haven't started any credentialing applications yet."}
              </p>
              <button 
                onClick={() => navigate(isClinicAdmin ? '/applications' : '/applications/new')}
                className="bg-accent hover:bg-accent/90 text-white px-4 py-1.5 rounded-lg text-[12px] font-medium transition-colors"
              >
                {isClinicAdmin ? 'View All Applications' : 'Start First Application'}
              </button>
           </div>
        ) : (
          recentApplications.map((app) => (
            <div key={app.id} onClick={() => navigate('/applications')} className="flex items-center px-4 py-3 border-b-[0.5px] border-border hover:bg-surface-2 transition-colors cursor-pointer last:border-b-0">
              <div className="flex-2 text-[13px] text-ink font-mono">{app.tracking_id}</div>
              <div className="flex-[1.5] text-[13px] text-ink2 hidden sm:block">
                {app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : 'Draft'}
              </div>
              <div className="flex-[1.5] text-[13px] text-ink2">{app.application_type_display}</div>
              <div className="flex-1">
                <StatusChip status={app.status_display} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, trend, isWarning = false, isLoading = false }) {
  return (
    <div className={`bg-surface border-[0.5px] border-border rounded-lg p-3 md:p-4 ${isWarning ? 'border-warn/30 bg-warn-soft/10' : ''}`}>
      <div className="text-[10px] text-ink3 uppercase tracking-widest mb-1">{label}</div>
      <div className={`text-[20px] md:text-[24px] font-medium ${isWarning ? 'text-warn' : 'text-ink'}`}>
        {isLoading ? (
          <div className="h-[28px] w-12 bg-surface-3 animate-pulse rounded" />
        ) : (
          value
        )}
      </div>
      <div className={`text-[10px] md:text-[11px] mt-1 ${isWarning ? 'text-warn' : 'text-accent2'}`}>
        {isLoading ? (
          <div className="h-[12px] w-16 bg-surface-3 animate-pulse rounded mt-1" />
        ) : (
          trend
        )}
      </div>
    </div>
  );
}
