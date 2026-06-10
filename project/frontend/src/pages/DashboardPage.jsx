import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, tasksRes] = await Promise.all([
          tasksAPI.getStats(),
          tasksAPI.getAll({ limit: 5, sortBy: 'createdAt', order: 'DESC' })
        ]);
        setStats(statsRes.data.data);
        setRecentTasks(tasksRes.data.data);
      } catch {}
    };
    fetchData();
  }, []);

  const statCards = stats ? [
    { label: 'Total Tasks', value: stats.total, color: '#6366f1', bg: 'var(--primary-light)', icon: '📋' },
    { label: 'To Do', value: stats.todo, color: '#3b82f6', bg: '#3b82f620', icon: '📌' },
    { label: 'In Progress', value: stats.in_progress, color: '#f59e0b', bg: '#f59e0b20', icon: '⚡' },
    { label: 'Completed', value: stats.completed, color: '#22c55e', bg: '#22c55e20', icon: '✅' },
  ] : [];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', animation: 'fadeIn 0.25s ease' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
          Good day, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          Here's your task overview for today.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 28 }}>
        {stats ? statCards.map(s => (
          <div key={s.label} style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '18px 20px',
            display: 'flex', flexDirection: 'column', gap: 8
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{s.label}</span>
              <span style={{
                width: 30, height: 30, borderRadius: 8, background: s.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14
              }}>{s.icon}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
            {s.label === 'Completed' && stats.total > 0 && (
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                {stats.completionRate}% completion rate
              </div>
            )}
          </div>
        )) : Array(4).fill(0).map((_, i) => (
          <div key={i} style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '18px 20px', height: 100,
            animation: 'pulse 1.5s ease infinite'
          }} />
        ))}
      </div>

      {/* Progress bar */}
      {stats && stats.total > 0 && (
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', padding: '18px 20px', marginBottom: 28
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Overall Progress</span>
            <span style={{ fontSize: 13, color: '#22c55e', fontWeight: 600 }}>{stats.completionRate}%</span>
          </div>
          <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${stats.completionRate}%`,
              background: 'linear-gradient(90deg, #6366f1, #22c55e)',
              borderRadius: 3, transition: 'width 0.6s ease'
            }} />
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
            {[
              { label: 'Todo', val: stats.todo, color: '#3b82f6' },
              { label: 'In Progress', val: stats.in_progress, color: '#f59e0b' },
              { label: 'Completed', val: stats.completed, color: '#22c55e' },
              { label: 'Cancelled', val: stats.cancelled, color: '#ef4444' },
            ].map(s => (
              <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: s.color }} />
                {s.label}: {s.val}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent tasks */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', overflow: 'hidden'
      }}>
        <div style={{
          padding: '16px 20px', borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <h2 style={{ fontSize: 15, fontWeight: 600 }}>Recent Tasks</h2>
          <button onClick={() => navigate('/tasks')} style={{
            background: 'var(--primary-light)', color: 'var(--primary)',
            border: 'none', borderRadius: 6, padding: '5px 12px',
            fontSize: 12, fontWeight: 500, cursor: 'pointer'
          }}>View all →</button>
        </div>
        {recentTasks.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
            <p style={{ fontSize: 14 }}>No tasks yet. Create your first task!</p>
            <button onClick={() => navigate('/tasks')} style={{
              marginTop: 12, background: 'var(--primary)', color: '#fff',
              border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13
            }}>+ Create Task</button>
          </div>
        ) : (
          <div>
            {recentTasks.map((task, i) => (
              <div key={task.id} style={{
                padding: '12px 20px', borderBottom: i < recentTasks.length - 1 ? '1px solid var(--border)' : 'none',
                display: 'flex', alignItems: 'center', gap: 12
              }}>
                <StatusDot status={task.status} />
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {task.title}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
                    {task.status.replace('_', ' ')} · {task.priority} priority
                  </div>
                </div>
                <PriorityBadge priority={task.priority} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const statusColors = { todo: '#3b82f6', in_progress: '#f59e0b', completed: '#22c55e', cancelled: '#6b7280' };

function StatusDot({ status }) {
  return <div style={{ width: 8, height: 8, borderRadius: '50%', background: statusColors[status] || '#6b7280', flexShrink: 0 }} />;
}

const priorityStyles = {
  low: { color: '#6b7280', bg: '#6b728020' },
  medium: { color: '#3b82f6', bg: '#3b82f620' },
  high: { color: '#f59e0b', bg: '#f59e0b20' },
  urgent: { color: '#ef4444', bg: '#ef444420' }
};

function PriorityBadge({ priority }) {
  const s = priorityStyles[priority] || priorityStyles.medium;
  return (
    <span style={{
      padding: '2px 8px', borderRadius: 4, fontSize: 10,
      fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
      color: s.color, background: s.bg
    }}>{priority}</span>
  );
}
