import { useEffect, useState } from 'react';
import { getApiHealth } from '../services/healthService';

export function useAppReady() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    getApiHealth()
      .then(() => setStatus('ready'))
      .catch(() => setStatus('offline'));
  }, []);

  return status;
}
