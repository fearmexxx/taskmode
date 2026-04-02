import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import api from '../utils/api';
import Layout from '../components/Layout';

const MyTasks: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const { data } = await api.get('/tasks/my');
      setTasks(data);
    } catch (err) {
      console.error('Failed to fetch tasks', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleTaskStatus = async (task: any) => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      await api.put(`/tasks/${task.id}`, { status: newStatus });
      fetchData();
    } catch (err) {
      console.error('Failed to update task', err);
    }
  };

  if (loading) return <Layout><p>Loading...</p></Layout>;

  return (
    <Layout>
      <h1 className="font-bold mb-4" style={{ fontSize: '28px' }}>My Tasks</h1>
      <p className="text-muted mb-4">Focus on what's assigned to you across all projects.</p>

      <div className="card" style={{ padding: '0' }}>
        {tasks.map((task, index) => (
          <div key={task.id} className="flex items-center gap-4" style={{
            padding: '16px 20px',
            borderBottom: index === tasks.length - 1 ? 'none' : '1px solid var(--border)'
          }}>
            <button onClick={() => toggleTaskStatus(task)} style={{ background: 'none', padding: '0' }}>
              {task.status === 'done' ? (
                <CheckCircle2 size={22} style={{ color: '#10b981' }} />
              ) : (
                <Circle size={22} className="text-muted" />
              )}
            </button>
            <div style={{ flexGrow: 1 }}>
              <p className="font-medium" style={{
                textDecoration: task.status === 'done' ? 'line-through' : 'none',
                color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text-main)'
              }}>
                {task.title}
              </p>
              <p className="text-muted" style={{ fontSize: '12px' }}>{task.project_name}</p>
            </div>
            <div className={`text-sm font-medium`} style={{
              padding: '4px 10px',
              borderRadius: '12px',
              backgroundColor: task.status === 'done' ? '#d1fae5' : '#f3f4f6',
              color: task.status === 'done' ? '#065f46' : 'var(--text-muted)'
            }}>
              {task.status}
            </div>
          </div>
        ))}
        {tasks.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <p className="text-muted text-sm">You have no tasks assigned to you. Relax!</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MyTasks;
