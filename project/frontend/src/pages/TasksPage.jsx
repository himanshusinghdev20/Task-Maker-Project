import React, { useState, useEffect, useCallback } from 'react';
import { tasksAPI } from '../services/api';
import toast from 'react-hot-toast';

const priorityStyles = {
  low: { color: '#6b7280', bg: '#6b728020', label: 'Low' },
  medium: { color: '#3b82f6', bg: '#3b82f620', label: 'Medium' },
  high: { color: '#f59e0b', bg: '#f59e0b20', label: 'High' },
  urgent: { color: '#ef4444', bg: '#ef444420', label: 'Urgent' }
};

const statusStyles = {
  todo: { color: '#6b7280', bg: '#6b728020', label: 'To Do' },
  in_progress: { color: '#f59e0b', bg: '#f59e0b20', label: 'In Progress' },
  completed: { color: '#22c55e', bg: '#22c55e20', label: 'Completed' },
  cancelled: { color: '#6b7280', bg: '#6b728030', label: 'Cancelled' }
};

const emptyForm = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '', tags: '' };

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editTask, setEditTask] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', page: 1, limit: 10 });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.search) params.search = filters.search;
      params.page = filters.page;
      params.limit = filters.limit;

      const res = await tasksAPI.getAll(params);
      setTasks(res.data.data);
      setMeta(res.data.meta);
    } catch {
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const openCreate = () => { setEditTask(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (task) => {
    setEditTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.substring(0, 10) : '',
      tags: Array.isArray(task.tags) ? task.tags.join(', ') : ''
    });
    setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditTask(null); setForm(emptyForm); };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        status: form.status,
        priority: form.priority,
        dueDate: form.dueDate || undefined,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : []
      };
      if (editTask) {
        await tasksAPI.update(editTask.id, payload);
        toast.success('Task updated');
      } else {
        await tasksAPI.create(payload);
        toast.success('Task created');
      }
      closeModal();
      fetchTasks();
    } catch (err) {
      const errs = err.response?.data?.errors;
      toast.error(errs?.[0]?.message || err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await tasksAPI.delete(deleteId);
      toast.success('Task deleted');
      setDeleteId(null);
      fetchTasks();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleQuickStatus = async (task, status) => {
    try {
      await tasksAPI.update(task.id, { status });
      fetchTasks();
    } catch { toast.error('Update failed'); }
  };

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', animation: 'fadeIn 0.25s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Tasks</h1>
          {meta.total !== undefined && (
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>{meta.total} total tasks</p>
          )}
        </div>
        <button onClick={openCreate} style={{
          background: 'var(--primary)', color: '#fff', border: 'none',
          borderRadius: 8, padding: '9px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 6
        }}>+ New Task</button>
      </div>

      {/* Filters */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', padding: '14px 16px', marginBottom: 16,
        display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center'
      }}>
        <input
          placeholder="🔍 Search tasks..."
          value={filters.search}
          onChange={e => setFilter('search', e.target.value)}
          style={{ ...iS, flex: '1 1 180px', minWidth: 150 }}
        />
        <select value={filters.status} onChange={e => setFilter('status', e.target.value)} style={iS}>
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select value={filters.priority} onChange={e => setFilter('priority', e.target.value)} style={iS}>
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        {(filters.status || filters.priority || filters.search) && (
          <button onClick={() => setFilters({ status: '', priority: '', search: '', page: 1, limit: 10 })} style={{
            background: 'var(--danger-light)', color: 'var(--danger)', border: 'none',
            borderRadius: 6, padding: '7px 12px', fontSize: 12, cursor: 'pointer', fontWeight: 500
          }}>Clear filters</button>
        )}
      </div>

      {/* Task list */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', overflow: 'hidden'
      }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div style={{ width: 28, height: 28, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto' }} />
          </div>
        ) : tasks.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
            <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>No tasks found</p>
            <p style={{ fontSize: 13 }}>Create your first task to get started</p>
            <button onClick={openCreate} style={{
              marginTop: 14, background: 'var(--primary)', color: '#fff',
              border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13
            }}>+ Create Task</button>
          </div>
        ) : (
          tasks.map((task, i) => {
            const ss = statusStyles[task.status] || statusStyles.todo;
            const ps = priorityStyles[task.priority] || priorityStyles.medium;
            return (
              <div key={task.id} style={{
                padding: '14px 18px',
                borderBottom: i < tasks.length - 1 ? '1px solid var(--border)' : 'none',
                display: 'flex', alignItems: 'flex-start', gap: 12,
                transition: 'background var(--transition)',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                {/* Checkbox */}
                <button onClick={() => handleQuickStatus(task, task.status === 'completed' ? 'todo' : 'completed')} style={{
                  width: 18, height: 18, borderRadius: 5, flexShrink: 0, marginTop: 1,
                  border: `2px solid ${task.status === 'completed' ? '#22c55e' : 'var(--border-light)'}`,
                  background: task.status === 'completed' ? '#22c55e' : 'transparent',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 10
                }}>
                  {task.status === 'completed' ? '✓' : ''}
                </button>

                {/* Content */}
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{
                      fontSize: 14, fontWeight: 500,
                      textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                      color: task.status === 'completed' ? 'var(--text-dim)' : 'var(--text)'
                    }}>{task.title}</span>
                    <span style={{ padding: '2px 7px', borderRadius: 4, fontSize: 10, fontWeight: 600, color: ps.color, background: ps.bg }}>
                      {ps.label}
                    </span>
                  </div>
                  {task.description && (
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {task.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
                    <span style={{ padding: '2px 7px', borderRadius: 4, fontSize: 10, fontWeight: 600, color: ss.color, background: ss.bg }}>
                      {ss.label}
                    </span>
                    {task.dueDate && (
                      <span style={{ fontSize: 11, color: new Date(task.dueDate) < new Date() ? '#ef4444' : 'var(--text-dim)' }}>
                        📅 {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                    {Array.isArray(task.tags) && task.tags.map(tag => (
                      <span key={tag} style={{ fontSize: 10, padding: '1px 6px', borderRadius: 3, background: 'var(--primary-light)', color: 'var(--primary)' }}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button onClick={() => openEdit(task)} style={actionBtn('#3b82f6')}>✏️</button>
                  <button onClick={() => setDeleteId(task.id)} style={actionBtn('#ef4444')}>🗑️</button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          <button disabled={!meta.hasPrev} onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))} style={pageBtn(!meta.hasPrev)}>
            ← Prev
          </button>
          <span style={{ padding: '6px 12px', fontSize: 13, color: 'var(--text-muted)' }}>
            Page {meta.page} of {meta.totalPages}
          </span>
          <button disabled={!meta.hasNext} onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))} style={pageBtn(!meta.hasNext)}>
            Next →
          </button>
        </div>
      )}

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div style={overlay} onClick={e => e.target === e.currentTarget && closeModal()}>
          <div style={modal}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>{editTask ? 'Edit Task' : 'New Task'}</h2>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18 }}>✕</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={lS}>Title *</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="Task title" style={iSM} required />
              </div>
              <div>
                <label style={lS}>Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Optional details..." rows={3}
                  style={{ ...iSM, resize: 'vertical', lineHeight: 1.5 }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={lS}>Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} style={iSM}>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label style={lS}>Priority</label>
                  <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} style={iSM}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={lS}>Due Date</label>
                <input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                  style={iSM} />
              </div>
              <div>
                <label style={lS}>Tags (comma separated)</label>
                <input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                  placeholder="e.g. frontend, urgent, bug" style={iSM} />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="button" onClick={closeModal} style={{
                  flex: 1, padding: 10, borderRadius: 8, border: '1px solid var(--border)',
                  background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13
                }}>Cancel</button>
                <button type="submit" disabled={submitting} style={{
                  flex: 2, padding: 10, borderRadius: 8, border: 'none',
                  background: submitting ? 'var(--border)' : 'var(--primary)',
                  color: '#fff', fontWeight: 600, cursor: submitting ? 'not-allowed' : 'pointer', fontSize: 13
                }}>{submitting ? 'Saving...' : editTask ? 'Update Task' : 'Create Task'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div style={overlay} onClick={e => e.target === e.currentTarget && setDeleteId(null)}>
          <div style={{ ...modal, maxWidth: 360 }}>
            <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🗑️</div>
              <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>Delete Task?</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>This action cannot be undone.</p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setDeleteId(null)} style={{
                flex: 1, padding: 10, borderRadius: 8, border: '1px solid var(--border)',
                background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13
              }}>Cancel</button>
              <button onClick={handleDelete} style={{
                flex: 1, padding: 10, borderRadius: 8, border: 'none',
                background: 'var(--danger)', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 13
              }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const iS = { padding: '7px 12px', borderRadius: 7, background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: 13, outline: 'none' };
const iSM = { width: '100%', padding: '9px 12px', borderRadius: 8, background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: 13, outline: 'none' };
const lS = { display: 'block', fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 5 };
const overlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 1000, backdropFilter: 'blur(4px)' };
const modal = { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24, width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto', animation: 'fadeIn 0.2s ease' };
const actionBtn = (color) => ({ width: 30, height: 30, border: 'none', borderRadius: 6, background: 'transparent', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.7, transition: 'opacity 0.15s' });
const pageBtn = (disabled) => ({ padding: '6px 14px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg-card)', color: disabled ? 'var(--text-dim)' : 'var(--text)', fontSize: 13, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1 });
