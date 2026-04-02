import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Briefcase, FileText, ArrowLeft } from 'lucide-react';
import api from '../utils/api';
import Layout from '../components/Layout';

const NewProject: React.FC = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/projects', { name, description, deadline });
      navigate('/');
    } catch (err) {
      console.error('Failed to create project', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <header className="mb-8">
          <h1 className="font-bold" style={{ fontSize: '28px', marginBottom: '8px', color: '#111' }}>Create New Project</h1>
          <p className="text-muted">Fill in the details below to start your new workspace.</p>
        </header>

        <div className="card" style={{ padding: '32px', border: '1px solid #e8ecee' }}>
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="text-sm font-bold mb-2 block" style={{ color: '#6d6e6f' }}>Project Name</label>
              <input
                type="text"
                placeholder="e.g. Website Redesign"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{ color: '#111' }}
              />
            </div>

            <div className="mb-6">
              <label className="text-sm font-bold mb-2 block" style={{ color: '#6d6e6f' }}>Description</label>
              <textarea
                placeholder="Briefly describe the project goals..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                style={{ color: '#111', resize: 'vertical' }}
              />
            </div>

            <div className="mb-8">
              <label className="text-sm font-bold mb-2 block" style={{ color: '#6d6e6f' }}>Project Deadline</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                required
                style={{ color: '#111' }}
              />
            </div>

            <div className="flex gap-4">
              <button type="submit" className="btn-primary" style={{ flex: 1, padding: '12px' }} disabled={loading}>
                {loading ? 'Creating...' : 'Create Project'}
              </button>
              <button type="button" className="btn-outline" style={{ padding: '12px 24px' }} onClick={() => navigate(-1)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default NewProject;
