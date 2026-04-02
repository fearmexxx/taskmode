import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  UserPlus, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Clock, 
  MoreVertical, 
  FileText, 
  CheckSquare, 
  ArrowRight, 
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Hash,
  X,
  Users
} from 'lucide-react';
import api from '../utils/api';
import Layout from '../components/Layout';

const ProjectView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedTask, setSelectedTaskIdDetails] = useState<any>(null);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const [activeTab, setActiveTab] = useState<'List' | 'Board' | 'Calendar' | 'Files'>('List');

  const fetchData = async () => {
    try {
      const [projRes, taskRes, docRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/tasks/project/${id}`),
        api.get(`/projects/${id}/documents`)
      ]);
      setProject(projRes.data);
      setTasks(taskRes.data);
      setDocuments(docRes.data);
    } catch (err) {
      console.error('Failed to fetch project data', err);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchTaskDetails = async (taskId: string) => {
    try {
      const { data } = await api.get(`/tasks/${taskId}`);
      setSelectedTaskIdDetails(data);
    } catch (err) {
      console.error('Failed to fetch task details', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  useEffect(() => {
    if (selectedTaskId) {
      fetchTaskDetails(selectedTaskId);
    } else {
      setSelectedTaskIdDetails(null);
    }
  }, [selectedTaskId]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${id}/members`, { email: memberEmail });
      setMemberEmail('');
      setShowMemberForm(false);
      fetchData();
    } catch (err) {
      alert('Failed to add member. Make sure the user exists.');
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tasks', { project_id: id, title: newTaskTitle });
      setNewTaskTitle('');
      setShowTaskForm(false);
      fetchData();
    } catch (err) {
      console.error('Failed to add task', err);
    }
  };

  const toggleTaskStatus = async (task: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      await api.put(`/tasks/${task.id}`, { status: newStatus });
      fetchData();
      if (selectedTaskId === task.id) fetchTaskDetails(task.id);
    } catch (err) {
      console.error('Failed to update task', err);
    }
  };

  const navigate = useNavigate();

  if (loading) return <Layout><div style={{ padding: '2rem' }}>Loading project...</div></Layout>;

  return (
    <Layout>
      <div className="flex flex-col" style={{ height: '100%' }}>
        {/* Project Header */}
        <header style={{ padding: '24px 32px 0', borderBottom: '1px solid #e8ecee' }}>
          <div className="flex items-center gap-4 mb-4">
            <div style={{ width: '40px', height: '40px', backgroundColor: '#f06a6a', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <FolderKanban size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: '600', margin: 0 }}>{project.name}</h1>
              <p className="text-muted text-sm">{project.description || 'No description'}</p>
            </div>
          </div>

          <nav className="flex gap-8">
            {['List', 'Board', 'Calendar', 'Files'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                style={{
                  background: 'none', border: 'none', padding: '8px 0 12px',
                  color: activeTab === tab ? '#111' : '#6d6e6f',
                  borderBottom: activeTab === tab ? '2px solid #111' : '2px solid transparent',
                  fontWeight: activeTab === tab ? '600' : '400',
                  fontSize: '14px', borderRadius: 0
                }}
              >
                {tab}
              </button>
            ))}
          </nav>
        </header>

        {/* Project Content + Detail Pane Container */}
        <div className="flex flex-grow" style={{ overflow: 'hidden' }}>
          
          {/* Main List Area */}
          <div className="flex-grow" style={{ overflowY: 'auto', padding: '24px 32px' }}>
            {activeTab === 'List' && (
              <div style={{ maxWidth: '1000px' }}>
                <div className="flex items-center gap-2 mb-4">
                  <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '13px' }} onClick={() => setShowTaskForm(true)}>
                    <Plus size={16} /> Add Task
                  </button>
                  <button className="btn-outline" style={{ padding: '6px 12px', fontSize: '13px' }} onClick={() => setShowMemberForm(true)}>
                    <UserPlus size={16} /> Invite
                  </button>
                </div>

                {showMemberForm && (
                  <div className="card mb-6" style={{ maxWidth: '400px' }}>
                    <form onSubmit={handleAddMember} className="flex gap-2">
                      <input placeholder="Email..." value={memberEmail} onChange={e => setMemberEmail(e.target.value)} required />
                      <button type="submit" className="btn-primary">Add</button>
                      <button type="button" className="btn-outline" onClick={() => setShowMemberForm(false)}>X</button>
                    </form>
                  </div>
                )}

                <div style={{ border: '1px solid #e8ecee', borderRadius: '8px', overflow: 'hidden' }}>
                  <div className="flex items-center text-xs font-bold text-muted uppercase" style={{ backgroundColor: '#f9f9f9', padding: '10px 16px', borderBottom: '1px solid #e8ecee' }}>
                    <div style={{ width: '40px' }}></div>
                    <div style={{ flex: 1 }}>Task Name</div>
                    <div style={{ width: '120px' }}>Assignee</div>
                    <div style={{ width: '100px' }}>Status</div>
                  </div>

                  {showTaskForm && (
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid #e8ecee' }}>
                      <form onSubmit={handleAddTask} className="flex gap-2">
                        <input autoFocus placeholder="Task name..." value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} required />
                        <button type="submit" className="btn-primary">Add</button>
                        <button type="button" className="btn-outline" onClick={() => setShowTaskForm(false)}>Cancel</button>
                      </form>
                    </div>
                  )}

                  {tasks.map((task) => (
                    <div 
                      key={task.id} 
                      onClick={() => setSelectedTaskId(task.id)}
                      className="flex items-center transition-colors"
                      style={{ 
                        padding: '12px 16px', borderBottom: '1px solid #e8ecee', cursor: 'pointer',
                        backgroundColor: selectedTaskId === task.id ? '#f5f3ff' : 'white'
                      }}
                    >
                      <div style={{ width: '40px' }}>
                        <button onClick={(e) => toggleTaskStatus(task, e)} style={{ background: 'none', padding: 0 }}>
                          {task.status === 'done' ? <CheckCircle2 size={20} color="#10b981" /> : <Circle size={20} color="#6d6e6f" />}
                        </button>
                      </div>
                      <div style={{ flex: 1, fontSize: '14px', fontWeight: '500', color: task.status === 'done' ? '#6d6e6f' : '#111', textDecoration: task.status === 'done' ? 'line-through' : 'none' }}>
                        {task.title}
                      </div>
                      <div style={{ width: '120px', fontSize: '12px', color: '#6d6e6f' }}>
                        {task.assignee_name || 'Unassigned'}
                      </div>
                      <div style={{ width: '100px' }}>
                        <span className={`badge ${task.status === 'done' ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '10px' }}>{task.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'Files' && (
              <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
                {documents.map((doc) => (
                  <a key={doc.id} href={doc.url} target="_blank" rel="noopener noreferrer" className="card card-hover" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
                    <FileText size={32} color="#8b5cf6" />
                    <p className="font-bold text-sm" style={{ color: '#111' }}>{doc.name}</p>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right Detail Pane - Asana Style */}
          {selectedTaskId && selectedTask && (
            <div style={{
              width: '500px',
              borderLeft: '1px solid #e8ecee',
              backgroundColor: 'white',
              display: 'flex',
              flexDirection: 'col',
              flexShrink: 0,
              zIndex: 5
            }}>
              <div className="flex flex-col w-full" style={{ height: '100%' }}>
                <header className="flex items-center justify-between" style={{ padding: '16px 24px', borderBottom: '1px solid #e8ecee' }}>
                  <button 
                    onClick={() => toggleTaskStatus(selectedTask, { stopPropagation: () => {} } as any)} 
                    className="btn-outline" 
                    style={{ color: selectedTask.status === 'done' ? '#10b981' : '#6d6e6f', borderColor: selectedTask.status === 'done' ? '#10b981' : '#e8ecee' }}
                  >
                    <CheckCircle2 size={16} /> {selectedTask.status === 'done' ? 'Completed' : 'Mark Complete'}
                  </button>
                  <div className="flex items-center gap-4">
                    <MoreVertical size={18} color="#6d6e6f" cursor="pointer" />
                    <X size={18} color="#6d6e6f" cursor="pointer" onClick={() => setSelectedTaskId(null)} />
                  </div>
                </header>

                <div style={{ padding: '24px', overflowY: 'auto', flexGrow: 1 }}>
                  <h2 style={{ fontSize: '28px', fontWeight: '600', marginBottom: '24px', lineHeight: 1.2 }}>{selectedTask.title}</h2>
                  
                  <div className="flex flex-col gap-6">
                    <div className="flex items-start">
                      <div style={{ width: '120px', fontSize: '13px', color: '#6d6e6f' }}>Assignee</div>
                      <div className="flex items-center gap-2">
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#8b5cf6', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                          {selectedTask.members?.[0]?.name.charAt(0) || '?'}
                        </div>
                        <span style={{ fontSize: '14px' }}>{selectedTask.members?.[0]?.name || 'No Assignee'}</span>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div style={{ width: '120px', fontSize: '13px', color: '#6d6e6f' }}>Due Date</div>
                      <div style={{ fontSize: '14px', color: selectedTask.due_date ? '#111' : '#a2a0a2' }}>
                        {selectedTask.due_date ? new Date(selectedTask.due_date).toLocaleDateString() : 'No due date'}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div style={{ fontSize: '13px', color: '#6d6e6f', marginBottom: '4px' }}>Description</div>
                      <textarea 
                        style={{ border: 'none', padding: 0, fontSize: '14px', lineHeight: 1.6, minHeight: '100px', backgroundColor: 'transparent' }}
                        placeholder="Add more detail to this task..."
                        defaultValue={selectedTask.description}
                      />
                    </div>

                    <div>
                      <div style={{ fontSize: '13px', color: '#6d6e6f', marginBottom: '12px' }}>Checklist</div>
                      <div className="flex flex-col gap-2">
                        {selectedTask.items?.map((item: any) => (
                          <div key={item.id} className="flex items-center gap-2">
                            <input type="checkbox" checked={!!item.is_done} readOnly />
                            <span style={{ fontSize: '14px', textDecoration: item.is_done ? 'line-through' : 'none' }}>{item.title}</span>
                          </div>
                        ))}
                        <button style={{ background: 'none', border: 'none', color: '#8b5cf6', fontSize: '13px', fontWeight: '600', padding: 0, textAlign: 'left' }}>
                          + Add subtask
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ProjectView;
