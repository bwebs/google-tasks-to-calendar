import React from 'react';

export default function Login() {
  const handleLogin = () => {
    window.location.href = '/auth/google';
  };

  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <p>Please login with Google to continue.</p>
      <button onClick={handleLogin} style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}>
        Login with Google
      </button>
    </div>
  );
}
