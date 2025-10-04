import React from 'react';
import { useUser } from '../context/UserContext';

const UserBar: React.FC = () => {
  const { user, logout } = useUser();

  if (!user) return null;

  return (
    <div style={{ background: '#eee', padding: '8px', marginBottom: '16px' }}>
      <span>
        Ingelogd als: <strong>{user.username}</strong> ({user.role})
      </span>
      <button style={{ marginLeft: '16px' }} onClick={logout}>
        Uitloggen
      </button>
    </div>
  );
};

export default UserBar;