
import { useState } from 'react';
import App from './App.jsx';
import Auth from './components/Auth.jsx';

export default function AuthWrapper() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('memlab_token'))
  );

  function handleLogin() {
    setIsLoggedIn(true);
  }

  if (!isLoggedIn) {
    return <Auth onLogin={handleLogin} />;
  }

  return <App />;
}
