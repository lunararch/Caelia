import React from 'react';
import { UserProvider, useUser } from './context/UserContext';
import LoginScreen from './components/LoginScreen';
import UserBar from './components/UserBar';
import VerdiepingenAdmin from './components/VerdiepingenAdmin';

const MainApp: React.FC = () => {
  const { user } = useUser();

  if (!user) return <LoginScreen />;

  return (
    <div>
      <UserBar />
      {/* Render your main app screens/components here */}
      <h1>Welkom bij de Domotica App</h1>
      {/* Example: role-based rendering */}
      {user.role === 'admin' ? (
        <div>
          <VerdiepingenAdmin />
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