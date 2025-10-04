import React from 'react';
import { useUser } from '../context/UserContext';
import { Space, Typography, Button } from 'antd';

const UserBar: React.FC = () => {
  const { user, logout } = useUser();

  if (!user) return null;

  return (
    <Space style={{ float: 'right', marginTop: 16 }}>
      <Typography.Text>
        Ingelogd als: <strong>{user.username}</strong> ({user.role})
      </Typography.Text>
      <Button type="default" onClick={logout}>
        Uitloggen
      </Button>
    </Space>
  );
};

export default UserBar;