
import { useEffect, useState } from 'react';
import { getSimulations } from '../utils/api';

export default function History() {
  const [simulations, setSimulations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await getSimulations();
        setSimulations(
          Array.isArray(data) ? data : data.simulations || []
        );
      } catch (err) {
        setError(err.message || 'Could not load simulation history.');
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, []);

  return (
    <section className="history-section">
      <h2>Simulation History</h2>
      <p>Your previously saved simulations.</p>

      {loading && <p>Loading history...</p>}

      {error && <p className="auth-error">{error}</p>}

      {!loading && !error && simulations.length === 0 && (
        <p>No saved simulations found.</p>
      )}

      <div className="history-list">
        {simulations.map((item, index) => (
          <article className="history-item" key={item.id || index}>
            <h3>{item.algorithm || item.type || 'Memory Simulation'}</h3>
            <p>
              {item.created_at
                ? new Date(item.created_at).toLocaleString()
                : 'Date not available'}
            </p>
            <pre>
              {JSON.stringify(item.results || item.data || {}, null, 2)}
            </pre>
          </article>
        ))}
      </div>
    </section>
  );
}
