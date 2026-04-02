import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Folder, Plus } from 'lucide-react';
import api from '../utils/api';
import Layout from '../components/Layout';

const Projects: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data } = await api.get('/projects');
        setProjects(data);
      } catch (err) {
        console.error('Failed to fetch projects', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading) return <Layout><p>Loading...</p></Layout>;

  return (
    <Layout>
      <header className="flex justify-between items-center mb-4">
        <div>
          <h1 className="font-bold" style={{ fontSize: '28px' }}>Projects</h1>
          <p className="text-muted">All projects you're currently working on.</p>
        </div>
        <Link to="/projects/new" className="btn-primary flex items-center gap-2" style={{ textDecoration: 'none' }}>
          <Plus size={18} />
          New Project
        </Link>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', marginTop: '32px' }}>
        {projects.map((project) => (
          <Link key={project.id} to={`/projects/${project.id}`} className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="flex items-start gap-4 mb-4">
              <div style={{ padding: '12px', backgroundColor: '#f3f4f6', borderRadius: '10px' }}>
                <Folder size={24} className="text-muted" />
              </div>
              <div>
                <h3 className="font-bold" style={{ fontSize: '18px' }}>{project.name}</h3>
                <p className="text-sm text-muted" style={{ 
                  display: '-webkit-box', 
                  WebkitLineClamp: 2, 
                  WebkitBoxOrient: 'vertical', 
                  overflow: 'hidden' 
                }}>
                  {project.description || 'No description provided.'}
                </p>
              </div>
            </div>
            <div className="flex justify-between items-center pt-4" style={{ borderTop: '1px solid var(--border)' }}>
              <span className="text-sm font-medium" style={{ color: 'var(--primary)' }}>View project →</span>
              <span className="text-muted" style={{ fontSize: '12px' }}>
                Created {new Date(project.created_at).toLocaleDateString()}
              </span>
            </div>
          </Link>
        ))}
        {projects.length === 0 && (
          <div style={{ gridColumn: '1 / -1', padding: '80px', textAlign: 'center' }}>
            <p className="text-muted">No projects found. Create your first one to get started!</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Projects;
