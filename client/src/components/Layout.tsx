import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  LogOut, 
  User, 
  Calendar, 
  Search,
  Bell,
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Home', path: '/' },
    { icon: CheckSquare, label: 'My Tasks', path: '/my-tasks' },
    { icon: Bell, label: 'Inbox', path: '/inbox' },
  ];

  const projectItems = [
    { label: 'All Projects', path: '/projects' },
    { label: 'Calendar', path: '/calendar' },
  ];

  return (
    <div className="flex" style={{ height: '100vh', width: '100vw', overflow: 'hidden', backgroundColor: 'white', color: '#111' }}>
      {/* Sidebar - Asana Style (Dark/Clean) */}
      <aside className="flex flex-col" style={{
        width: '240px',
        height: '100vh',
        backgroundColor: '#2e2e30',
        color: '#f5f4f3',
        flexShrink: 0,
        zIndex: 10
      }}>
        {/* Brand */}
        <div className="flex items-center gap-2" style={{ padding: '24px 20px', marginBottom: '8px' }}>
          <div style={{
            width: '28px',
            height: '28px',
            backgroundColor: '#f06a6a',
            borderRadius: '6px'
          }}></div>
          <h1 className="font-bold" style={{ fontSize: '18px', color: 'white', margin: 0 }}>TaskAssign</h1>
        </div>

        {/* Search / New */}
        <div style={{ padding: '0 16px 20px' }}>
           <button 
             onClick={() => navigate('/projects/new')}
             className="flex items-center gap-2 w-full" 
             style={{
               backgroundColor: '#454547',
               color: '#fff',
               padding: '8px 12px',
               borderRadius: '20px',
               border: 'none',
               fontSize: '13px',
               justifyContent: 'flex-start',
               cursor: 'pointer'
             }}
           >
             <Plus size={16} /> New Project
           </button>
        </div>

        {/* Navigation */}
        <nav className="flex-grow" style={{ overflowY: 'auto' }}>
          <div className="mb-6">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center gap-3 transition-colors"
                style={{
                  textDecoration: 'none',
                  color: location.pathname === item.path ? 'white' : '#a2a0a2',
                  padding: '10px 24px',
                  backgroundColor: location.pathname === item.path ? '#454547' : 'transparent',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ padding: '0 24px', color: '#6d6e6f' }}>Insights</p>
            {projectItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center gap-3"
                style={{
                  textDecoration: 'none',
                  color: location.pathname === item.path ? 'white' : '#a2a0a2',
                  padding: '8px 24px',
                  fontSize: '14px'
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* User / Profile Section */}
        <div style={{ padding: '20px', borderTop: '1px solid #454547' }}>
          <div className="flex items-center gap-3 mb-4">
            <div style={{
              width: '32px',
              height: '32px',
              backgroundColor: '#8b5cf6',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: 'bold',
              color: 'white'
            }}>
              {user?.name.charAt(0)}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ fontSize: '13px', fontWeight: '600', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'white' }}>{user?.name}</p>
              <p style={{ fontSize: '11px', color: '#a2a0a2', margin: 0 }}>{user?.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            style={{ 
              background: 'none', border: 'none', color: '#f06a6a', 
              fontSize: '12px', fontWeight: '700', padding: 0, cursor: 'pointer' 
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex flex-col flex-grow" style={{ height: '100vh', overflow: 'hidden', minWidth: 0 }}>
        {/* Top Header */}
        <header className="flex items-center justify-between" style={{
          height: '60px',
          borderBottom: '1px solid #e8ecee',
          padding: '0 32px',
          flexShrink: 0,
          backgroundColor: 'white'
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: '600', margin: 0, color: '#111' }}>
            {location.pathname === '/' ? 'Home' : location.pathname.split('/')[1].toUpperCase()}
          </h2>
          <div className="flex items-center gap-6">
            <Search size={18} color="#6d6e6f" cursor="pointer" />
            <div style={{ width: '1px', height: '24px', backgroundColor: '#e8ecee' }}></div>
            <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '6px' }} onClick={() => navigate('/projects/new')}>
              Create
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main style={{ flexGrow: 1, overflowY: 'auto', backgroundColor: '#fff', position: 'relative' }}>
          <div style={{ padding: '32px' }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
