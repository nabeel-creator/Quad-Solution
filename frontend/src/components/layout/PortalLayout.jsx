import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, FileText, MessageSquare, User, 
  Bell, ShieldAlert, LogOut, ClipboardList, Users 
} from 'lucide-react';

export function PortalLayout() {
  const { user, logout } = useAuthStore();
  const { notifications, unreadCount, fetchNotifications, markAsRead } = useNotificationStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const isAdmin = user?.user_type === 'credentialing_specialist' || user?.user_type === 'system_admin' || user?.user_type === 'clinic_admin';
  const isClinicAdmin = user?.user_type === 'clinic_admin';
  const isProvider = user?.user_type === 'provider';

  const getPageTitle = (pathname) => {
    if (pathname.startsWith('/admin/review')) return 'Application Review';
    switch (pathname) {
      case '/dashboard': return `Good morning, ${user?.first_name ? (isProvider ? 'Dr. ' + user.first_name : user.first_name) : (isClinicAdmin ? 'Clinic Admin' : 'Provider')}`;
      case '/applications': return 'My Applications';
      case '/applications/new': return 'New Application Wizard';
      case '/profile': return isProvider ? 'Provider Profile' : 'Admin Profile';
      case '/admin': return 'Executive Overview';
      case '/admin/queue': return 'Application Queue';
      case '/admin/users': return 'User Management';
      case '/admin/audit': return 'Security Audit Trail';
      case '/documents': return 'Documents';
      case '/messages': return 'Messages';
      default: return 'Portal';
    }
  };

  const providerNavItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'My Applications', path: '/applications', icon: FileText },
    { label: 'Documents', path: '/documents', icon: FileText },
    { label: 'Messages', path: '/messages', icon: MessageSquare },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  const adminNavItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'App Queue', path: '/admin/queue', icon: ClipboardList },
    { label: 'Users', path: '/admin/users', icon: Users },
    { label: 'Audit Logs', path: '/admin/audit', icon: ShieldAlert },
    { label: 'Messages', path: '/messages', icon: MessageSquare },
  ];
  
  const navItems = isAdmin ? adminNavItems : providerNavItems;

  return (
    <div className="grid grid-cols-[80px_1fr] md:grid-cols-[200px_1fr] min-h-screen bg-surface-2">
      {/* Sidebar */}
      <div className="bg-ink border-r border-[rgba(255,255,255,0.08)] flex flex-col p-4">
        {/* Logo */}
        <div className={`w-8 h-8 md:w-9 md:h-9 rounded-md flex items-center justify-center mb-10 shrink-0 mx-auto md:mx-0 ${isAdmin ? 'bg-danger' : 'bg-accent'}`}>
          <span className="text-white font-mono text-[14px] md:text-[15px] font-medium">Q</span>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            const Icon = item.icon;
            
            return (
              <NavLink 
                key={item.path} 
                to={item.path}
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-[5px] text-[13px] 
                  transition-colors group
                  ${isActive 
                    ? 'bg-[rgba(255,255,255,0.1)] text-[rgba(255,255,255,0.95)]' 
                    : 'text-[rgba(255,255,255,0.5)] hover:bg-[rgba(255,255,255,0.05)] hover:text-[rgba(255,255,255,0.8)]'
                  }
                `}
              >
                <Icon size={16} className={`shrink-0 ${isActive ? 'text-accent-soft' : ''}`} />
                <span className="hidden md:block font-medium">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Mini-profile at bottom */}
        <div className="mt-auto border-t border-[rgba(255,255,255,0.08)] pt-4 md:flex items-center justify-between hidden">
          <div className="flex items-center gap-2 overflow-hidden">
             <div className="w-8 h-8 rounded-full bg-surface-3 flex items-center justify-center shrink-0">
               <User size={14} className="text-ink2" />
             </div>
             <div className="flex-1 min-w-0">
               <div className="text-[12px] text-white truncate font-medium">{user?.first_name} {user?.last_name}</div>
               <div className="text-[10px] text-[rgba(255,255,255,0.5)] truncate">
                 {isClinicAdmin ? 'Clinic Admin' : isAdmin ? 'Administrator' : 'Healthcare Provider'}
               </div>
             </div>
          </div>
        </div>
      </div>


      {/* Main Content Area */}
      <div className="flex flex-col min-h-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-[64px] border-b-[0.5px] border-border2 bg-surface flex items-center justify-between px-6 shrink-0 relative z-50">
          <h1 className="text-[17px] font-medium text-ink tracking-tight">
            {getPageTitle(location.pathname)}
          </h1>
          
          <div className="flex items-center gap-4">
            {!isAdmin && (
              <button onClick={() => navigate('/applications/new')} className="bg-accent hover:bg-accent/90 text-white border-none py-[8px] px-[16px] rounded-[8px] text-[13px] font-medium font-sans cursor-pointer transition-colors hidden sm:block">
                + New Application
              </button>
            )}

            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 rounded-full transition-colors ${showNotifications ? 'bg-surface-3 text-accent' : 'text-ink3 hover:bg-surface-3 hover:text-ink'}`}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full border-2 border-surface"></span>
                )}
              </button>

              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                  <div className="absolute right-0 mt-2 w-80 bg-surface border-[0.5px] border-border2 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-3 border-b-[0.5px] border-border2 flex items-center justify-between bg-surface-2 text-[12px] font-medium text-ink">
                      <span>Notifications</span>
                      <span className="text-ink3 font-normal">{unreadCount} unread</span>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-ink3 text-[12px] italic">No notifications yet.</div>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n.id} 
                            onClick={() => { markAsRead(n.id); setShowNotifications(false); }}
                            className={`px-4 py-3 border-b-[0.5px] border-border2 last:border-0 cursor-pointer hover:bg-surface-2 transition-colors ${!n.is_read ? 'bg-accent/5' : ''}`}
                          >
                            <div className="text-[13px] font-medium text-ink mb-1">{n.title}</div>
                            <div className="text-[12px] text-ink2 leading-relaxed line-clamp-2">{n.message}</div>
                            <div className="text-[10px] text-ink3 mt-2">{new Date(n.created_at).toLocaleString()}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="h-4 w-[0.5px] bg-border2 ml-1"></div>

            <button 
              onClick={() => { logout(); navigate('/login'); }}
              className="flex items-center gap-2 text-ink3 hover:text-danger px-3 py-1.5 rounded-lg transition-colors text-[13px] font-medium"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-surface-2">
          <Outlet />
        </main>
    </div>
    </div>
  );

}
