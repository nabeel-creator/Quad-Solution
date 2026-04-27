import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/Forms';
import SpecTable from '../../components/ui/SpecTable';
import StatusChip from '../../components/ui/StatusChip';
import api from '../../services/api';

export default function UserManagement() {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all, provider, staff

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/admin/users/');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleActive = async (userId) => {
    try {
      await api.post(`/admin/users/${userId}/toggle-active/`);
      setUsers(users.map(u => u.id === userId ? { ...u, is_active: !u.is_active } : u));
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to toggle user status');
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || 
      (filter === 'provider' && u.user_type === 'provider') ||
      (filter === 'staff' && u.user_type !== 'provider');
    return matchesSearch && matchesFilter;
  });

  const columns = [
    { header: 'Full Name', accessor: 'full_name', isBold: true },
    { header: 'Email Address', accessor: 'email' },
    { 
      header: 'Role', 
      accessor: (u) => (
        <span className="capitalize">{u.user_type?.replace('_', ' ')}</span>
      ) 
    },
    { 
      header: 'Status', 
      accessor: (u) => (
        <div className="flex items-center gap-2">
           <StatusChip status={u.is_active ? 'Active' : 'Inactive'} />
           {u.id !== currentUser.id && (
             <button 
                onClick={() => handleToggleActive(u.id)}
                className={`text-[10px] font-medium px-2 py-0.5 rounded border-[0.5px] transition-colors
                  ${u.is_active ? 'border-danger text-danger hover:bg-danger/5' : 'border-accent text-accent hover:bg-accent/5'}
                `}
             >
                {u.is_active ? 'Disable' : 'Enable'}
             </button>
           )}
        </div>
      ) 
    },
    { header: 'Joined', accessor: (u) => new Date(u.created_at).toLocaleDateString() }
  ];

  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[20px] font-medium text-ink">User Management</h1>
          <p className="text-[13px] text-ink3 mt-1">Manage platform access for providers and specialists.</p>
        </div>
        <Button variant="primary">+ Invite Internal User</Button>
      </div>

      <div className="bg-surface border-[0.5px] border-border2 rounded-lg p-5">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
          <div className="flex-1 w-full">
            <Input 
              placeholder="Search by name or email..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-surface-2"
            />
          </div>
          <div className="flex gap-2 bg-surface-3 p-1 rounded-lg">
             {['all', 'provider', 'staff'].map(f => (
               <button 
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 text-[12px] font-medium rounded-md transition-all capitalize
                  ${filter === f ? 'bg-surface text-ink shadow-sm' : 'text-ink3 hover:text-ink'}
                `}
               >
                 {f}
               </button>
             ))}
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 text-center animate-pulse italic text-ink3">Loading user directory...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-20 text-center text-ink3 text-[14px]">No users found matching your criteria.</div>
        ) : (
          <SpecTable columns={columns} data={filteredUsers} />
        )}
      </div>
    </div>
  );
}
