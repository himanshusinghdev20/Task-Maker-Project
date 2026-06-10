import React from 'react';

export default function LoadingSpinner({ fullscreen, size = 32 }) {
  const spinner = (
    <div style={{
      width: size, height: size,
      border: `3px solid #2a2a3d`,
      borderTopColor: '#6366f1',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite'
    }} />
  );

  if (fullscreen) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#0f0f13'
      }}>
        {spinner}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '32px' }}>
      {spinner}
    </div>
  );
}
