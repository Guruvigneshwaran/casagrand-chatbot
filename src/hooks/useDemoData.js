import { useEffect, useState } from 'react';

export default function useDemoData() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    fetch(`${import.meta.env.BASE_URL}backend/demo-data.json`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
        return response.json();
      })
      .then(setData)
      .catch(fetchError => {
        if (fetchError.name !== 'AbortError') setError('Property data could not be loaded.');
      });
    return () => controller.abort();
  }, [reload]);

  return { data, error, retry: () => setReload(value => value + 1) };
}
