
import { useEffect, useState } from 'react';

function BackendStatus() {
  const [status, setStatus] = useState('Checking connection...');

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/health')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Backend request failed');
        }
        return response.json();
      })
      .then((data) => {
        setStatus(data.status);
      })
      .catch((error) => {
        console.error('Backend connection error:', error);
        setStatus('Offline');
      });
  }, []);

  return (
    <div
      style={{
        padding: '15px 20px',
        marginBottom: '20px',
        background: status === 'Online' ? '#dcfce7' : '#fee2e2',
        color: status === 'Online' ? '#166534' : '#991b1b',
        borderRadius: '8px',
        fontWeight: '600',
      }}
    >
      Python Backend: {status}
    </div>
  );
}

export default BackendStatus;
