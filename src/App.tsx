import React, { useState, useEffect } from 'react';
import { UserProvider, useUser } from './context/UserContext';
import LoginScreen from './components/LoginScreen';
import UserBar from './components/UserBar';
import VerdiepingenAdmin from './components/VerdiepingenAdmin';
import KamersAdmin from './components/KamersAdmin';
import { type Verdieping } from './types/Verdieping';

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

  const selectedVerdieping = verdiepingen.find(v => v.id === selectedVerdiepingId) ?? null;

  if (!user) return <LoginScreen />;

  return (
    <div>
      <UserBar />
      <h1>Welkom bij de Domotica App</h1>
      {user.role === 'admin' ? (
        <div>
          <VerdiepingenAdmin onChange={handleVerdiepingenChanged} />
          <h2>Kies een verdieping:</h2>
          <select
            value={selectedVerdiepingId ?? ''}
            onChange={e => {
              const id = e.target.value;
              setSelectedVerdiepingId(id || null);
            }}
          >
            <option value="">-- Selecteer --</option>
            {verdiepingen.map(v => (
              <option key={v.id} value={v.id}>{v.naam}</option>
            ))}
          </select>
          {selectedVerdieping && (
            <KamersAdmin
              verdiepingId={selectedVerdieping.id}
              verdiepingWidth={selectedVerdieping.width}
              verdiepingHeight={selectedVerdieping.height}
            />
          )}
        </div>
      ) : (
        <div>Gebruiker functionaliteit hier...</div>
      )}
    </div>
  );
};

const App: React.FC = () => (
  <UserProvider>
    <MainApp />
  </UserProvider>
);

export default App;