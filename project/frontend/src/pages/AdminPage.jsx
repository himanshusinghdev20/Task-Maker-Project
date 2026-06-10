import React, { useState, useEffect, useCallback } from 'react';
import { usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { user: currentUser } = useAuth();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      const res = await usersAPI.getAll(params);
      setUsers(res.data.data);
      setMeta(res.data.meta);
    } catch {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleRoleToggle = async (user) => {
    if (user.id === currentUser.id) { toast.error("You can't change your own role"); return; }
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await usersAPI.updateRole(user.id, newRole);
      toast.success(`Role updated to ${newRole}`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleToggleStatus = async (user) => {
    if (user.id === currentUser.id) { toast.error("You can't deactivate yourself"); return; }
    try {
      await usersAPI.toggleStatus(user.id);
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (user) => {
    if (user.id === currentUser.id) { toast.error("You can't delete yourself"); return; }
    if (!window.confirm(`Delete ${user.name}? This will also delete all their tasks.`)) return;
    try {
      await usersAPI.delete(user.id);
      toast.success('User deleted');
      fetchUsers();
    } catch {
      toast.error('Failed to delete user');
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', animation: 'fadeIn 0.25s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Admin Panel</h1>
          <span style={{ padding: '3px 10px', borderRadius: 20, background: '#f59e0b20', color: '#f59e0b', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>
            Admin Only
          </span>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Manage users, roles and permissions.</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, marginBottom: 20 }}>
        {[
          { label: 'Total Users', value: meta.total || 0, color: '#6366f1', icon: '👥' },
          { label: 'Current Page', value: `${meta.page || 1}/${meta.totalPages || 1}`, color: '#3b82f6', icon: '📄' }
        ].map(s => (
          <div key={s.label} style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '16px 18px',
            display: 'flex', alignItems: 'center', gap: 12
          }}>
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom: 14 }}>
        <input
          value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="🔍 Search users by name or email..."
          style={{
            width: '100%', padding: '10px 14px', borderRadius: 8,
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            color: 'var(--text)', fontSize: 13, outline: 'none'
          }}
        />
      </div>

      {/* Users table */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr auto auto auto auto',
          padding: '10px 16px', borderBottom: '1px solid var(--border)',
          fontSize: 11, fontWeight: 600, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em'
        }}>
          <span>User</span>
          <span>Email</span>
          <span style={{ textAlign: 'center' }}>Role</span>
          <span style={{ textAlign: 'center' }}>Status</span>
          <span style={{ textAlign: 'center' }}>Last Login</span>
          <span style={{ textAlign: 'center' }}>Actions</span>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div style={{ width: 28, height: 28, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto' }} />
          </div>
        ) : users.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            No users found
          </div>
        ) : users.map((user, i) => {
          const isSelf = user.id === currentUser.id;
          return (
            <div key={user.id} style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr auto auto auto auto',
              padding: '12px 16px', alignItems: 'center',
              borderBottom: i < users.length - 1 ? '1px solid var(--border)' : 'none',
              background: isSelf ? 'rgba(99,102,241,0.04)' : 'transparent',
              transition: 'background var(--transition)'
            }}>
              {/* Name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <div style={{
                  width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                  background: user.role === 'admin' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, color: '#fff'
                }}>{user.name?.[0]?.toUpperCase()}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{user.name}{isSelf && <span style={{ fontSize: 10, color: 'var(--primary)', marginLeft: 5 }}>(you)</span>}</div>
                </div>
              </div>

              {/* Email */}
              <div style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 10 }}>
                {user.email}
              </div>

              {/* Role */}
              <div style={{ textAlign: 'center' }}>
                <span style={{
                  padding: '3px 8px', borderRadius: 4, fontSize: 10, fontWeight: 600, textTransform: 'uppercase',
                  color: user.role === 'admin' ? '#f59e0b' : 'var(--primary)',
                  background: user.role === 'admin' ? '#f59e0b20' : 'var(--primary-light)'
                }}>{user.role}</span>
              </div>

              {/* Status */}
              <div style={{ textAlign: 'center' }}>
                <span style={{
                  padding: '3px 8px', borderRadius: 4, fontSize: 10, fontWeight: 600,
                  color: user.isActive ? '#22c55e' : '#ef4444',
                  background: user.isActive ? '#22c55e20' : '#ef444420'
                }}>{user.isActive ? 'Active' : 'Inactive'}</span>
              </div>

              {/* Last login */}
              <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-dim)' }}>
                {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                <button
                  onClick={() => handleRoleToggle(user)} disabled={isSelf}
                  title={`Make ${user.role === 'admin' ? 'user' : 'admin'}`}
                  style={{ ...aBtn, opacity: isSelf ? 0.3 : 1, cursor: isSelf ? 'not-allowed' : 'pointer' }}>
                  {user.role === 'admin' ? '👤' : '🛡️'}
                </button>
                <button
                  onClick={() => handleToggleStatus(user)} disabled={isSelf}
                  title={user.isActive ? 'Deactivate' : 'Activate'}
                  style={{ ...aBtn, opacity: isSelf ? 0.3 : 1, cursor: isSelf ? 'not-allowed' : 'pointer' }}>
                  {user.isActive ? '🔴' : '🟢'}
                </button>
                <button
                  onClick={() => handleDelete(user)} disabled={isSelf}
                  title="Delete user"
                  style={{ ...aBtn, opacity: isSelf ? 0.3 : 1, cursor: isSelf ? 'not-allowed' : 'pointer' }}>
                  🗑️
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          <button disabled={!meta.hasPrev} onClick={() => setPage(p => p - 1)} style={pageBtn(!meta.hasPrev)}>← Prev</button>
          <span style={{ padding: '6px 12px', fontSize: 13, color: 'var(--text-muted)' }}>
            Page {meta.page} of {meta.totalPages}
          </span>
          <button disabled={!meta.hasNext} onClick={() => setPage(p => p + 1)} style={pageBtn(!meta.hasNext)}>Next →</button>
        </div>
      )}
    </div>
  );
}

const aBtn = { width: 28, height: 28, border: 'none', borderRadius: 6, background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 };
const pageBtn = (disabled) => ({ padding: '6px 14px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg-card)', color: disabled ? 'var(--text-dim)' : 'var(--text)', fontSize: 13, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1 });
