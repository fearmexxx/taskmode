import React, { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../utils/api';
import Layout from '../components/Layout';

const CalendarView: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await api.get('/tasks/my');
        setTasks(data.filter((t: any) => t.due_date));
      } catch (err) {
        console.error('Failed to fetch tasks', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const days = [];
  const totalDays = daysInMonth(year, month);
  const offset = firstDayOfMonth(year, month);

  // Fill offset days
  for (let i = 0; i < offset; i++) {
    days.push(<div key={`offset-${i}`} className="calendar-day empty" style={{ height: '120px', border: '1px solid var(--border)', backgroundColor: 'var(--neutral-50)' }}></div>);
  }

  // Fill actual days
  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayTasks = tasks.filter(t => t.due_date.startsWith(dateStr));

    days.push(
      <div key={d} className="calendar-day" style={{ 
        height: '120px', border: '1px solid var(--border)', padding: '8px', 
        backgroundColor: 'white', overflowY: 'auto' 
      }}>
        <span className="text-xs font-bold text-muted">{d}</span>
        <div className="flex flex-col gap-1 mt-1">
          {dayTasks.map(t => (
            <div key={t.id} className="text-xs p-1" style={{ 
              backgroundColor: 'var(--primary-50)', color: 'var(--primary-700)', 
              borderRadius: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' 
            }}>
              {t.title}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (loading) return <Layout><p>Loading...</p></Layout>;

  return (
    <Layout>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-bold flex items-center gap-2" style={{ fontSize: '28px' }}>
            <CalendarIcon size={28} className="text-primary" /> Calendar
          </h1>
          <p className="text-muted">Track your deadlines across all projects.</p>
        </div>
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-bold" style={{ margin: 0 }}>{monthName} {year}</h2>
          <div className="flex gap-2">
            <button className="btn-outline" onClick={prevMonth}><ChevronLeft size={18} /></button>
            <button className="btn-outline" onClick={nextMonth}><ChevronRight size={18} /></button>
          </div>
        </div>
      </header>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', backgroundColor: 'var(--neutral-100)', borderBottom: '1px solid var(--border)' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-2 text-center text-xs font-bold uppercase text-muted">{day}</div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {days}
        </div>
      </div>
    </Layout>
  );
};

export default CalendarView;
