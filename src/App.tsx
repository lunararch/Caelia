import React, { useState, useEffect } from 'react';
import { UserProvider, useUser } from './context/UserContext';
import LoginScreen from './components/LoginScreen';
import UserBar from './components/UserBar';
import VerdiepingenAdmin from './components/VerdiepingenAdmin';
import KamersAdmin from './components/KamersAdmin';
import { type Verdieping } from './types/Verdieping';
import { Layout, Typography, Card, Space } from 'antd';

const { Header, Content } = Layout;
const { Title } = Typography;

const API_URL = 'http://localhost:3001/verdiepingen';

const fetchVerdiepingen = async (): Promise<Verdieping[]> => {
  const res = await fetch(API_URL);
  return res.json();
};

const MainApp: React.FC = () => {
  const { user } = useUser();
  const [selectedVerdiepingId, setSelectedVerdiepingId] = useState<string | null>(null);
  const [verdiepingen, setVerdiepingen] = useState<Verdieping[]>([]);


  const refreshVerdiepingen = () => {
    fetchVerdiepingen().then(data => {
      setVerdiepingen(data);
      if (selectedVerdiepingId && !data.some(v => v.id === selectedVerdiepingId)) {
        setSelectedVerdiepingId(null);
      }
    });
  };

  useEffect(() => {
    refreshVerdiepingen();
  }, []);

  const handleVerdiepingenChanged = () => {
    refreshVerdiepingen();
  };

  const handleSelectVerdieping = (verdieping: Verdieping) => {
    setSelectedVerdiepingId(verdieping.id);
  };

  const selectedVerdieping = verdiepingen.find(v => v.id === selectedVerdiepingId) ?? null;

  if (!user) return <LoginScreen />;

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ background: '#fff', padding: '0 24px' }}>
        <UserBar />
        <Title level={2} style={{ margin: 0 }}>Domotica App</Title>
      </Header>
      <Content style={{ padding: '24px' }}>
        {user.role === 'admin' ? (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Card>
              <VerdiepingenAdmin onChange={handleVerdiepingenChanged} onSelect={handleSelectVerdieping} />
            </Card>
            {/* <Card>
              <Title level={4}>Kies een verdieping:</Title>
              <Select
                style={{ width: 300 }}
                placeholder="Selecteer een verdieping"
                value={selectedVerdiepingId ?? undefined}
                onChange={id => setSelectedVerdiepingId(id || null)}
                allowClear
              >
                {verdiepingen.map(v => (
                  <Select.Option key={v.id} value={v.id}>{v.naam}</Select.Option>
                ))}
              </Select>
            </Card> */}
            {selectedVerdieping && (
              <Card title={`Kamers op ${selectedVerdieping.naam}`}>
                <KamersAdmin
                  verdiepingId={selectedVerdieping.id}
                  verdiepingWidth={selectedVerdieping.width}
                  verdiepingHeight={selectedVerdieping.height}
                />
              </Card>
            )}
          </Space>
        ) : (
          <Card>
            <div>Gebruiker functionaliteit hier...</div>
          </Card>
        )}
      </Content>
    </Layout>
  );
};

const App: React.FC = () => (
  <UserProvider>
    <MainApp />
  </UserProvider>
);

export default App;