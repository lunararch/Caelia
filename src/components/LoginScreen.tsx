import React from 'react';
import { useUser } from '../context/UserContext';
import { Card, Typography, Space, Button } from 'antd';

const LoginScreen: React.FC = () => {
  const { login } = useUser();

  return (
    <Card style={{ maxWidth: 400, margin: '40px auto', textAlign: 'center' }}>
      <Typography.Title level={3}>Kies een rol om in te loggen:</Typography.Title>
      <Space direction="vertical" size="large">
        <Button type="primary" block onClick={() => login('admin')}>Login als Admin</Button>
        <Button block onClick={() => login('gebruiker')}>Login als Gebruiker</Button>
      </Space>
    </Card>
  );
};

export default LoginScreen;