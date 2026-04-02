import React, { useEffect, useState } from 'react';
import { X, CheckSquare, Users, FileText, Plus, Trash2, Clock, Hash } from 'lucide-react';
import api from '../utils/api';

interface TaskDetailModalProps {
  taskId: string;
  onClose: () => void;
  onUpdate: () => void;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ taskId, onClose, onUpdate }) => {
  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [description, setDescription] = useState('');

  const fetchTaskDetails = async () => {
    try {
      const { data } = await api.get(`/tasks/${taskId}`);
      setTask(data);
      setDescription(data.description || '');
    } catch (err) {
      console.error('Failed to fetch task details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskDetails();
  }, [taskId]);

  const handleUpdateDescription = async () => {
    try {
      await api.put(`/tasks/${taskId}`, { description });
      onUpdate();
    } catch (err) {
      console.error('Failed to update description', err);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;
    try {
      await api.post(`/tasks/${taskId}/items`, { title: newItemTitle });
      setNewItemTitle('');
      fetchTaskDetails();
    } catch (err) {
      console.error('Failed to add item', err);
    }
  };

  const toggleItem = async (itemId: string, isDone: boolean) => {
    try {
      await api.put(`/tasks/items/${itemId}`, { is_done: !isDone });
      fetchTaskDetails();
    } catch (err) {
      console.error('Failed to toggle item', err);
    }
  };

  if (loading) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', 
      zIndex: 1000, backdropFilter: 'blur(4px)', padding: '20px'
    }} onClick={onClose}>
      <div className="card animate-slide-up" style={{ 
        width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', 
        position: 'relative', padding: 'var(--space-10)', boxShadow: 'var(--shadow-lg)'
      }} onClick={e => e.stopPropagation()}>
        
        <button 
          onClick={onClose} 
          className="btn-outline"
          style={{ position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', padding: '8px', color: 'var(--neutral-400)' }}
        >
          <X size={24} />
        </button>

        <header className="mb-10">
          <div className="flex items-center gap-2 text-xs font-bold text-primary mb-4 uppercase tracking-widest">
            <Hash size={14} /> Task Overview
          </div>
          <h1 style={{ fontSize: 'var(--text-2xl)', marginBottom: '12px', lineHeight: 1.2 }}>{task.title}</h1>
          <div className="flex items-center gap-4">
             <span className={`badge ${task.status === 'done' ? 'badge-success' : 'badge-warning'}`} style={{ padding: '4px 12px' }}>{task.status}</span>
             <div className="flex items-center gap-1 text-sm text-muted font-bold uppercase">
                <Clock size={14} /> Priority: {task.priority}
             </div>
          </div>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 'var(--space-10)' }}>
          <div>
            <section className="mb-8">
              <h3 className="flex items-center gap-2 mb-4 text-sm font-bold text-muted uppercase tracking-wider"><FileText size={18} className="text-primary" /> Description</h3>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={handleUpdateDescription}
                placeholder="Write a detailed description for this task..."
                style={{ 
                  minHeight: '160px', resize: 'vertical', padding: 'var(--space-4)',
                  fontSize: 'var(--text-base)', lineHeight: 1.6
                }}
              />
            </section>

            <section className="mb-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-muted uppercase tracking-wider"><CheckSquare size={18} className="text-primary" /> Checklist</h3>
                <span className="text-xs font-bold text-muted">{task.items.filter((i:any) => i.is_done).length}/{task.items.length} COMPLETED</span>
              </div>
              
              <div className="flex flex-col gap-2 mb-6">
                {task.items.map((item: any) => (
                  <div 
                    key={item.id} 
                    className="flex items-center gap-3 p-3 transition-colors duration-200" 
                    style={{ 
                      backgroundColor: item.is_done ? 'var(--neutral-50)' : 'white', 
                      border: '1px solid var(--border)',
                      borderRadius: '12px' 
                    }}>
                    <input
                      type="checkbox"
                      checked={!!item.is_done}
                      onChange={() => toggleItem(item.id, !!item.is_done)}
                      style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                    />
                    <span style={{ 
                      textDecoration: item.is_done ? 'line-through' : 'none', 
                      flexGrow: 1,
                      color: item.is_done ? 'var(--neutral-400)' : 'var(--neutral-900)',
                      fontWeight: 500
                    }}>
                      {item.title}
                    </span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddItem} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add an actionable sub-task..."
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  style={{ padding: 'var(--space-3) var(--space-4)', borderRadius: '12px' }}
                />
                <button type="submit" className="btn-primary" style={{ padding: 'var(--space-3) var(--space-4)', borderRadius: '12px' }}>
                  <Plus size={20} />
                </button>
              </form>
            </section>
          </div>

          <aside>
            <div className="card" style={{ backgroundColor: 'var(--neutral-50)', border: 'none' }}>
              <h3 className="flex items-center gap-2 mb-6 text-xs font-bold text-muted uppercase tracking-widest"><Users size={16} /> Assignees</h3>
              <div className="flex flex-col gap-4">
                {task.members.map((m: any) => (
                  <div key={m.id} className="flex items-center gap-3">
                    <div style={{ 
                      width: '32px', height: '32px', borderRadius: '8px', 
                      backgroundColor: 'var(--primary-500)', display: 'flex', 
                      alignItems: 'center', justifyContent: 'center', 
                      fontSize: '12px', fontWeight: 'bold', color: 'white' 
                    }}>
                      {m.name.charAt(0)}
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                      <p className="text-sm font-bold" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</p>
                    </div>
                  </div>
                ))}
                {task.members.length === 0 && <p className="text-xs text-muted font-medium">No members assigned to this task.</p>}
              </div>
              
              <button className="btn-outline w-full mt-8 text-xs font-bold uppercase tracking-wider" style={{ borderRadius: '10px', padding: '10px' }}>
                <Plus size={14} /> Add Member
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;
