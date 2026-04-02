import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Folder, CheckCircle2, Clock, Calendar, ArrowRight } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

const Dashboard: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projRes, taskRes] = await Promise.all([
          api.get('/projects'),
          api.get('/tasks/my')
        ]);
        setProjects(projRes.data);
        setTasks(taskRes.data);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Layout><div style={{ padding: '2rem' }}>Loading dashboard...</div></Layout>;

  return (
    <Layout>
      <div style={{ maxWidth: '1200px' }}>
        <header className="mb-10">
          <h1 className="font-bold" style={{ fontSize: '28px', marginBottom: '8px', color: '#111' }}>Home</h1>
          <p className="text-muted">Welcome back, {user?.name}!</p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '32px' }}>
          {/* Projects Section */}
          <section style={{ gridColumn: 'span 8' }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xs font-bold text-muted uppercase tracking-wider">Your Active Projects</h2>
              <Link to="/projects" className="text-sm font-bold text-primary flex items-center gap-1" style={{ textDecoration: 'none' }}>
                View all <ArrowRight size={14} />
              </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {projects.slice(0, 4).map((project) => (
                <Link key={project.id} to={`/projects/${project.id}`} className="card card-hover" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '160px', border: '1px solid #e8ecee' }}>
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div style={{ padding: '10px', backgroundColor: '#f5f3ff', borderRadius: '12px', color: '#8b5cf6' }}>
                        <Folder size={20} />
                      </div>
                      {project.deadline && (
                        <div className="flex items-center gap-1 text-xs font-bold" style={{ color: '#f06a6a', backgroundColor: '#fff5f5', padding: '4px 8px', borderRadius: '20px' }}>
                          <Clock size={12} /> {new Date(project.deadline).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    <h3 className="font-bold mb-2" style={{ color: '#111' }}>{project.name}</h3>
                    <p className="text-sm text-muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {project.description || 'No description provided.'}
                    </p>
                  </div>
                </Link>
              ))}
              {projects.length === 0 && (
                <div className="card" style={{ gridColumn: 'span 2', padding: '48px', textAlign: 'center', border: '1px solid #e8ecee' }}>
                  <p className="text-muted">No projects found. Create one to get started!</p>
                </div>
              )}
            </div>
          </section>

          {/* Tasks Sidebar */}
          <aside style={{ gridColumn: 'span 4' }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xs font-bold text-muted uppercase tracking-wider">Recent Tasks</h2>
            </div>

            <div className="flex flex-col gap-3">
              {tasks.slice(0, 6).map((task) => (
                <div key={task.id} className="card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid #e8ecee' }}>
                  <div style={{ color: task.status === 'done' ? '#10b981' : '#d1d5db' }}>
                    {task.status === 'done' ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <h3 className="text-sm font-bold" style={{ marginBottom: '2px', color: '#111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{task.title}</h3>
                    <p className="text-xs text-muted">{task.project_name}</p>
                  </div>
                </div>
              ))}
              {tasks.length === 0 && <p className="text-muted text-sm text-center py-8">No tasks found.</p>}
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
