
import { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const algorithms = {
  firstFit(blocks, processes) {
    const memory = [...blocks];
    return processes.map((size, i) => {
      const index = memory.findIndex(b => b >= size);
      if (index !== -1) memory[index] -= size;
      return { process: i + 1, size, block: index < 0 ? null : index + 1 };
    });
  },

  bestFit(blocks, processes) {
    const memory = [...blocks];
    return processes.map((size, i) => {
      let index = -1;
      memory.forEach((b, j) => {
        if (b >= size && (index === -1 || b < memory[index])) index = j;
      });
      if (index !== -1) memory[index] -= size;
      return { process: i + 1, size, block: index < 0 ? null : index + 1 };
    });
  },

  worstFit(blocks, processes) {
    const memory = [...blocks];
    return processes.map((size, i) => {
      let index = -1;
      memory.forEach((b, j) => {
        if (b >= size && (index === -1 || b > memory[index])) index = j;
      });
      if (index !== -1) memory[index] -= size;
      return { process: i + 1, size, block: index < 0 ? null : index + 1 };
    });
  },

  nextFit(blocks, processes) {
    const memory = [...blocks];
    let pointer = 0;
    return processes.map((size, i) => {
      let index = -1;
      for (let j = 0; j < memory.length; j++) {
        const k = (pointer + j) % memory.length;
        if (memory[k] >= size) {
          index = k;
          break;
        }
      }
      if (index !== -1) {
        memory[index] -= size;
        pointer = index;
      }
      return { process: i + 1, size, block: index < 0 ? null : index + 1 };
    });
  }
};

function replacePages(pages, count, algorithm) {
  const frames = [];
  const bits = [];
  const lastUsed = new Map();
  const steps = [];
  let pointer = 0;
  let faults = 0;

  pages.forEach((page, index) => {
    const position = frames.indexOf(page);
    const hit = position !== -1;

    if (hit) {
      if (algorithm === 'lru') lastUsed.set(page, index);
      if (algorithm === 'clock') bits[position] = 1;
    } else {
      faults++;

      if (frames.length < count) {
        frames.push(page);
        bits.push(1);
      } else {
        let victim = 0;

        if (algorithm === 'fifo') {
          victim = pointer;
          pointer = (pointer + 1) % count;
        }

        if (algorithm === 'lru') {
          let oldest = Infinity;
          frames.forEach((value, i) => {
            if (lastUsed.get(value) < oldest) {
              oldest = lastUsed.get(value);
              victim = i;
            }
          });
        }

        if (algorithm === 'optimal') {
          let farthest = -1;
          frames.forEach((value, i) => {
            const next = pages.indexOf(value, index + 1);
            if (next === -1) {
              victim = i;
              farthest = Infinity;
            } else if (farthest !== Infinity && next > farthest) {
              farthest = next;
              victim = i;
            }
          });
        }

        if (algorithm === 'clock') {
          while (bits[pointer] === 1) {
            bits[pointer] = 0;
            pointer = (pointer + 1) % count;
          }
          victim = pointer;
          pointer = (pointer + 1) % count;
        }

        frames[victim] = page;
        if (algorithm === 'clock') bits[victim] = 1;
      }
    }

    if (algorithm === 'lru') lastUsed.set(page, index);

    steps.push({
      page,
      frames: [...frames],
      hit,
      fault: !hit
    });
  });

  return { steps, faults, hits: pages.length - faults };
}

function parseNumbers(value) {
  return value.split(',').map(v => Number(v.trim()));
}

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [algorithm, setAlgorithm] = useState('firstFit');
  const [blocks, setBlocks] = useState('100, 500, 200, 300, 600');
  const [processes, setProcesses] = useState('212, 417, 112, 426');
  const [allocationResults, setAllocationResults] = useState([]);

  const [references, setReferences] = useState('7, 0, 1, 2, 0, 3, 0, 4');
  const [frameCount, setFrameCount] = useState('3');
  const [replacement, setReplacement] = useState('fifo');
  const [pageResults, setPageResults] = useState(null);

  const [address, setAddress] = useState('2500');
  const [pageSize, setPageSize] = useState('1000');
  const [translation, setTranslation] = useState(null);

  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [apiStatus, setApiStatus] = useState('Checking...');

  const token = localStorage.getItem('memlab_token');

  async function request(endpoint, options = {}) {
    const response = await fetch(`${API}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || data.error || 'Request failed');
    }

    return data;
  }

  async function loadHistory() {
    try {
      const data = await request('/simulations');
      setHistory(Array.isArray(data) ? data : data.simulations || []);
    } catch (error) {
      setMessage(`History: ${error.message}`);
    }
  }

  useEffect(() => {
    request('/health')
      .then(() => setApiStatus('Connected'))
      .catch(() => setApiStatus('Offline'));

    loadHistory();
  }, []);

  async function saveSimulation(name, result) {
    try {
      await request('/simulations', {
        method: 'POST',
        body: JSON.stringify({
          algorithm: name,
          results: result
        })
      });
      setMessage('Simulation saved to database.');
      loadHistory();
    } catch (error) {
      setMessage(`Simulation ran, but saving failed: ${error.message}`);
    }
  }

  function runAllocation() {
    const b = parseNumbers(blocks);
    const p = parseNumbers(processes);

    if (
      !b.length || !p.length ||
      b.some(n => !Number.isFinite(n) || n <= 0) ||
      p.some(n => !Number.isFinite(n) || n <= 0)
    ) {
      setMessage('Please enter valid positive numbers.');
      return;
    }

    const result = algorithms[algorithm](b, p);
    setAllocationResults(result);
    setMessage('Allocation simulation completed.');
    saveSimulation(algorithm, result);
  }

  function runReplacement() {
    const p = parseNumbers(references);
    const count = Number(frameCount);

    if (
      !p.length ||
      p.some(n => !Number.isInteger(n) || n < 0) ||
      !Number.isInteger(count) || count < 1
    ) {
      setMessage('Enter valid page references and frame count.');
      return;
    }

    const result = replacePages(p, count, replacement);
    setPageResults(result);
    setMessage('Page replacement simulation completed.');
    saveSimulation(replacement, result);
  }

  function translate() {
    const a = Number(address);
    const size = Number(pageSize);

    if (
      !Number.isInteger(a) || a < 0 ||
      !Number.isInteger(size) || size <= 0
    ) {
      setMessage('Enter a valid address and page size.');
      return;
    }

    const result = {
      address: a,
      pageNumber: Math.floor(a / size),
      offset: a % size
    };

    setTranslation(result);
    setMessage('Address translated successfully.');
  }

  function logout() {
    localStorage.removeItem('memlab_token');
    window.location.reload();
  }

  const nav = [
    ['dashboard', 'Dashboard'],
    ['allocation', 'Memory Allocation'],
    ['paging', 'Paging'],
    ['replacement', 'Page Replacement'],
    ['history', 'Simulation History']
  ];

  return (
    <div className="memlab">
      <style>{`
        * { box-sizing: border-box; }
        .memlab {
          min-height: 100vh;
          display: flex;
          background: #0b1220;
          color: #e2e8f0;
          font-family: Inter, Arial, sans-serif;
        }
        .mem-sidebar {
          width: 245px;
          flex-shrink: 0;
          padding: 28px 18px;
          background: #111c2e;
          border-right: 1px solid #263449;
          display: flex;
          flex-direction: column;
        }
        .mem-brand {
          color: #38bdf8;
          font-size: 29px;
          margin: 0 0 4px;
        }
        .mem-muted { color: #94a3b8; }
        .mem-nav {
          display: grid;
          gap: 9px;
          margin-top: 35px;
        }
        .memlab button {
          cursor: pointer;
          border: 0;
          border-radius: 8px;
          padding: 12px 15px;
          font-weight: 600;
        }
        .mem-nav button {
          background: transparent;
          color: #cbd5e1;
          text-align: left;
        }
        .mem-nav button.active,
        .mem-nav button:hover {
          background: #173653;
          color: #38bdf8;
        }
        .mem-logout {
          margin-top: auto;
          background: #7f1d1d;
          color: white;
        }
        .mem-main {
          min-width: 0;
          flex: 1;
          padding: 32px;
        }
        .mem-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 28px;
        }
        .mem-header h1 { margin: 0 0 8px; }
        .mem-status {
          color: #4ade80;
          background: #123327;
          padding: 9px 13px;
          border-radius: 20px;
          font-size: 13px;
        }
        .mem-panel, .mem-card {
          background: #131e30;
          border: 1px solid #263449;
          border-radius: 14px;
          padding: 24px;
          margin-bottom: 20px;
        }
        .mem-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit,minmax(210px,1fr));
          gap: 16px;
          margin-top: 25px;
        }
        .mem-card {
          text-align: left;
          color: white;
          min-height: 125px;
        }
        .mem-card h3 { color: #38bdf8; }
        .memlab label {
          display: block;
          margin: 17px 0 8px;
          color: #cbd5e1;
          font-size: 14px;
        }
        .memlab input, .memlab select {
          width: 100%;
          padding: 13px;
          border: 1px solid #334155;
          border-radius: 8px;
          background: #0b1220;
          color: white;
          font-size: 15px;
        }
        .mem-primary {
          margin-top: 20px;
          background: #0284c7;
          color: white;
        }
        .mem-notice {
          padding: 13px 16px;
          margin-bottom: 18px;
          border-radius: 8px;
          background: #173653;
          color: #bae6fd;
        }
        .mem-table-wrap { overflow-x: auto; margin-top: 20px; }
        .memlab table { width: 100%; border-collapse: collapse; }
        .memlab th, .memlab td {
          padding: 12px;
          text-align: left;
          border-bottom: 1px solid #334155;
        }
        .memlab th { color: #38bdf8; }
        .mem-result {
          margin-top: 20px;
          padding: 17px;
          background: #0b1220;
          border-radius: 10px;
        }
        .mem-hit { color: #4ade80; }
        .mem-fault { color: #f87171; }
        .memlab pre { overflow-x: auto; white-space: pre-wrap; }
        @media(max-width: 760px) {
          .memlab { display: block; }
          .mem-sidebar { width: 100%; }
          .mem-nav { grid-template-columns: repeat(2,1fr); margin-top: 20px; }
          .mem-main { padding: 18px; }
        }
      `}</style>

      <aside className="mem-sidebar">
        <h2 className="mem-brand">MemLab</h2>
        <span className="mem-muted">Memory Management Lab</span>

        <nav className="mem-nav">
          {nav.map(([id, label]) => (
            <button
              key={id}
              className={page === id ? 'active' : ''}
              onClick={() => {
                setPage(id);
                setMessage('');
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        <button className="mem-logout" onClick={logout}>
          Logout
        </button>
      </aside>

      <main className="mem-main">
        <header className="mem-header">
          <div>
            <h1>MemLab Dashboard</h1>
            <span className="mem-muted">
              Operating Systems CC323L
            </span>
          </div>
          <span className="mem-status">Backend: {apiStatus}</span>
        </header>

        {message && <div className="mem-notice">{message}</div>}

        {page === 'dashboard' && (
          <section>
            <h2>Welcome to MemLab</h2>
            <p className="mem-muted">
              Explore memory management through interactive simulations.
            </p>
            <div className="mem-grid">
              {nav.slice(1).map(([id, label]) => (
                <button
                  className="mem-card"
                  key={id}
                  onClick={() => setPage(id)}
                >
                  <h3>{label}</h3>
                  <span>Open module →</span>
                </button>
              ))}
            </div>
            <div className="mem-panel">
              <h3>Project Overview</h3>
              <p>Memory Allocation: First Fit, Best Fit, Worst Fit, Next Fit</p>
              <p>Paging: Logical Address Translation</p>
              <p>Page Replacement: FIFO, LRU, Optimal and Clock</p>
            </div>
          </section>
        )}

        {page === 'allocation' && (
          <section className="mem-panel">
            <h2>Memory Allocation Simulator</h2>

            <label>Memory Blocks (comma separated)</label>
            <input value={blocks} onChange={e => setBlocks(e.target.value)} />

            <label>Processes (comma separated)</label>
            <input value={processes} onChange={e => setProcesses(e.target.value)} />

            <label>Algorithm</label>
            <select value={algorithm} onChange={e => setAlgorithm(e.target.value)}>
              <option value="firstFit">First Fit</option>
              <option value="bestFit">Best Fit</option>
              <option value="worstFit">Worst Fit</option>
              <option value="nextFit">Next Fit</option>
            </select>

            <button className="mem-primary" onClick={runAllocation}>
              Run Allocation
            </button>

            {allocationResults.length > 0 && (
              <div className="mem-table-wrap">
                <h3>Results</h3>
                <table>
                  <thead>
                    <tr><th>Process</th><th>Size</th><th>Block</th></tr>
                  </thead>
                  <tbody>
                    {allocationResults.map(r => (
                      <tr key={r.process}>
                        <td>P{r.process}</td>
                        <td>{r.size}</td>
                        <td>{r.block ? `Block ${r.block}` : 'Not Allocated'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {page === 'paging' && (
          <section className="mem-panel">
            <h2>Paging and Address Translation</h2>

            <label>Logical Address</label>
            <input type="number" min="0" value={address}
              onChange={e => setAddress(e.target.value)} />

            <label>Page Size</label>
            <input type="number" min="1" value={pageSize}
              onChange={e => setPageSize(e.target.value)} />

            <button className="mem-primary" onClick={translate}>
              Translate Address
            </button>

            {translation && (
              <div className="mem-result">
                <h3>Translation Result</h3>
                <p>Logical Address: {translation.address}</p>
                <p>Page Number: {translation.pageNumber}</p>
                <p>Offset: {translation.offset}</p>
              </div>
            )}
          </section>
        )}

        {page === 'replacement' && (
          <section className="mem-panel">
            <h2>Page Replacement Simulator</h2>

            <label>Page Reference String</label>
            <input value={references} onChange={e => setReferences(e.target.value)} />

            <label>Number of Frames</label>
            <input type="number" min="1" value={frameCount}
              onChange={e => setFrameCount(e.target.value)} />

            <label>Algorithm</label>
            <select value={replacement} onChange={e => setReplacement(e.target.value)}>
              <option value="fifo">FIFO</option>
              <option value="lru">LRU</option>
              <option value="optimal">Optimal</option>
              <option value="clock">Clock</option>
            </select>

            <button className="mem-primary" onClick={runReplacement}>
              Run Replacement
            </button>

            {pageResults && (
              <div className="mem-result">
                <h3>Results</h3>
                <p>Page Faults: {pageResults.faults}</p>
                <p>Page Hits: {pageResults.hits}</p>

                <div className="mem-table-wrap">
                  <table>
                    <thead>
                      <tr><th>Page</th><th>Frames</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {pageResults.steps.map((s, i) => (
                        <tr key={i}>
                          <td>{s.page}</td>
                          <td>{s.frames.join(', ')}</td>
                          <td className={s.hit ? 'mem-hit' : 'mem-fault'}>
                            {s.hit ? 'Hit' : 'Fault'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}

        {page === 'history' && (
          <section className="mem-panel">
            <h2>Simulation History</h2>
            <button className="mem-primary" onClick={loadHistory}>
              Refresh History
            </button>

            {history.length === 0 ? (
              <p className="mem-muted">No saved simulations found, or the backend is unavailable.</p>
            ) : history.map((item, i) => (
              <article className="mem-result" key={item.id || i}>
                <h3>{item.algorithm || item.type || 'Simulation'}</h3>
                <p className="mem-muted">
                  {item.created_at
                    ? new Date(item.created_at).toLocaleString()
                    : 'Date unavailable'}
                </p>
                <pre>
                  {JSON.stringify(item.results || item.data || {}, null, 2)}
                </pre>
              </article>
            ))}
          </section>
        )}

        <footer className="mem-muted" style={{ marginTop: 35 }}>
          MemLab | Operating Systems Lab Project | CC323L
        </footer>
      </main>
    </div>
  );
}
