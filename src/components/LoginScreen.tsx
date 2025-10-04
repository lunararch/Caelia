import React from 'react';
import { useUser } from '../context/UserContext';

const LoginScreen: React.FC = () => {
  const { login } = useUser();

  return (
    <div>
      <h2>Kies een rol om in te loggen:</h2>
      <button onClick={() => login('admin')}>Login als Admin</button>
      <button onClick={() => login('gebruiker')}>Login als Gebruiker</button>
    </div>
  );
};

export default LoginScreen;