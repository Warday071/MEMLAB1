
import React, { useState } from 'react';

const algorithms = ['First Fit', 'Best Fit', 'Worst Fit', 'Next Fit'];
const replacementAlgorithms = ['FIFO', 'LRU', 'Optimal', 'Clock'];

function allocateMemory(blocks, processes, algorithm) {
  const remaining = [...blocks];
  let pointer = 0;

  const results = processes.map((size, index) => {
    let selected = -1;

    if (algorithm === 'First Fit') {
      selected = remaining.findIndex(b => b >= size);
    }

    if (algorithm === 'Best Fit') {
      remaining.forEach((b, i) => {
        if (b >= size && (selected === -1 || b < remaining[selected])) {
          selected = i;
        }
      });
    }

    if (algorithm === 'Worst Fit') {
      remaining.forEach((b, i) => {
        if (b >= size && (selected === -1 || b > remaining[selected])) {
          selected = i;
        }
      });
    }

    if (algorithm === 'Next Fit') {
      for (let step = 0; step < remaining.length; step++) {
        const i = (pointer + step) % remaining.length;
        if (remaining[i] >= size) {
          selected = i;
          pointer = i;
          break;
        }
      }
    }

    if (selected !== -1) remaining[selected] -= size;

    return {
      process: `P${index + 1}`,
      size,
      block: selected === -1 ? 'Not Allocated' : `B${selected + 1}`,
      success: selected !== -1
    };
  });

  return { results, remaining };
}

function replacePages(pages, capacity, algorithm) {
  const frames = [];
  const history = [];
  const lastUsed = {};
  const faults = [];
  let pointer = 0;

  pages.forEach((page, index) => {
    let fault = false;

    if (!frames.includes(page)) {
      fault = true;

      if (frames.length < capacity) {
        frames.push(page);
      } else {
        let victim = 0;

        if (algorithm === 'FIFO') {
          victim = 0;
        }

        if (algorithm === 'LRU') {
          victim = 0;
          frames.forEach((f, i) => {
            if (lastUsed[f] < lastUsed[frames[victim]]) victim = i;
          });
        }

        if (algorithm === 'Optimal') {
          let farthest = -1;
          frames.forEach((f, i) => {
            const next = pages.indexOf(f, index + 1);
            if (next === -1) {
              victim = i;
              farthest = Infinity;
            } else if (next > farthest) {
              farthest = next;
              if (farthest !== Infinity) victim = i;
            }
          });
        }

        if (algorithm === 'Clock') {
          victim = pointer % capacity;
          pointer = (pointer + 1) % capacity;
        }

        frames[victim] = page;
      }
    }

    lastUsed[page] = index;
    faults.push(fault);
    history.push({
      page,
      frames: [...frames],
      status: fault ? 'Page Fault' : 'Hit'
    });
  });

  return { history, faults: faults.filter(Boolean).length };
}

export default function App() {
  const [active, setActive] = useState('Dashboard');

  const [blocks, setBlocks] = useState('100, 500, 200, 300, 600');
  const [processes, setProcesses] = useState('212, 417, 112, 426');
  const [allocation, setAllocation] = useState('First Fit');
  const [allocationResult, setAllocationResult] = useState(null);
  const [allocationError, setAllocationError] = useState('');

  const [pageInput, setPageInput] = useState('7, 0, 1, 2, 0, 3, 0, 4, 2, 3');
  const [frameCount, setFrameCount] = useState('3');
  const [replacement, setReplacement] = useState('FIFO');
  const [pageResult, setPageResult] = useState(null);
  const [pageError, setPageError] = useState('');

  const [memorySize, setMemorySize] = useState('1024');
  const [pageSize, setPageSize] = useState('256');
  const [logicalAddress, setLogicalAddress] = useState('300');
  const [addressResult, setAddressResult] = useState(null);
  const [addressError, setAddressError] = useState('');

  const [apiStatus, setApiStatus] = useState('Not checked');

  function runAllocation() {
    setAllocationError('');
    setAllocationResult(null);

    const b = blocks.split(',').map(x => Number(x.trim()));
    const p = processes.split(',').map(x => Number(x.trim()));

    if (!b.length || !p.length ||
        b.some(x => !Number.isInteger(x) || x <= 0) ||
        p.some(x => !Number.isInteger(x) || x <= 0)) {
      setAllocationError('Please enter valid positive whole numbers.');
      return;
    }

    setAllocationResult(allocateMemory(b, p, allocation));
  }

  function runReplacement() {
    setPageError('');
    setPageResult(null);

    const pages = pageInput.split(',').map(x => Number(x.trim()));
    const capacity = Number(frameCount);

    if (!pages.length ||
        pages.some(x => !Number.isInteger(x) || x < 0) ||
        !Number.isInteger(capacity) || capacity < 1 || capacity > 20) {
      setPageError('Enter valid page numbers and a frame count between 1 and 20.');
      return;
    }

    setPageResult(replacePages(pages, capacity, replacement));
  }

  function translateAddress() {
    setAddressError('');
    setAddressResult(null);

    const memory = Number(memorySize);
    const page = Number(pageSize);
    const address = Number(logicalAddress);

    if (
      !Number.isInteger(memory) ||
      !Number.isInteger(page) ||
      !Number.isInteger(address) ||
      memory <= 0 ||
      page <= 0 ||
      address < 0 ||
      address >= memory ||
      memory % page !== 0
    ) {
      setAddressError('Check your inputs. Address must be within memory and page size must divide memory size.');
      return;
    }

    setAddressResult({
      pageNumber: Math.floor(address / page),
      offset: address % page,
      frameCount: memory / page
    });
  }

  async function checkBackend() {
    setApiStatus('Checking...');
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/health`
      );
      if (!response.ok) throw new Error('Unavailable');
      setApiStatus('Connected');
    } catch {
      setApiStatus('Unavailable');
    }
  }

  const navigation = [
    'Dashboard',
    'Memory Allocation',
    'Paging Simulator',
    'Page Replacement',
    'Backend Status'
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">M</div>
          <div>
            <h2>MemLab</h2>
            <small>MEMORY MANAGEMENT LAB</small>
          </div>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        {navigation.map(item => (
          <button
            key={item}
            className={`nav-button ${active === item ? 'active' : ''}`}
            onClick={() => setActive(item)}
          >
            <span>{{
              'Dashboard': '▦',
              'Memory Allocation': '▤',
              'Paging Simulator': '▥',
              'Page Replacement': '⟳',
              'Backend Status': '⚙'
            }[item]}</span>
            {item}
          </button>
        ))}

        <div className="sidebar-footer">
          <span className="online-dot"></span>
          Local simulation ready
          <small>CC323L · Operating Systems</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">OPERATING SYSTEMS PROJECT</p>
            <h1>{active}</h1>
          </div>
          <a
            href="https://github.com/Warday071/MEMLAB1"
            target="_blank"
            rel="noreferrer"
            className="repo-link"
          >
            GitHub Repository ↗
          </a>
        </header>

        {active === 'Dashboard' && (
          <>
            <section className="hero">
              <div>
                <span className="hero-tag">INTERACTIVE VISUALISER</span>
                <h2>Explore the world of<br />Memory Management.</h2>
                <p>
                  Learn how operating systems allocate memory,
                  translate addresses and manage virtual memory.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setActive('Memory Allocation')}
                >
                  Start Simulation →
                </button>
              </div>
              <div className="hero-graphic">
                <div>MEMORY</div>
                <div>BLOCK 01</div>
                <div>BLOCK 02</div>
                <div>BLOCK 03</div>
                <div>BLOCK 04</div>
              </div>
            </section>

            <h2 className="section-title">Project Modules</h2>

            <div className="module-grid">
              {[
                ['01', 'Memory Allocation', 'First Fit, Best Fit, Worst Fit and Next Fit.'],
                ['02', 'Paging Simulator', 'Logical address translation and page numbers.'],
                ['03', 'Page Replacement', 'FIFO, LRU, Optimal and Clock algorithms.'],
                ['04', 'Backend Services', 'Account access and server connection.']
              ].map(([number, title, description]) => (
                <button
                  className="module-card"
                  key={number}
                  onClick={() => setActive(
                    title === 'Backend Services' ? 'Backend Status' : title
                  )}
                >
                  <span className="module-number">{number}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <span className="module-link">Open module →</span>
                </button>
              ))}
            </div>

            <section className="info-panel">
              <h3>About MemLab</h3>
              <p>
                MemLab is a web-based educational memory management
                visualiser developed for the Operating Systems Lab.
                It demonstrates fundamental memory management techniques
                through interactive simulations.
              </p>
            </section>
          </>
        )}

        {active === 'Memory Allocation' && (
          <section className="workspace">
            <div className="panel">
              <h2>Memory Allocation Simulator</h2>
              <p className="muted">Configure blocks, processes and strategy.</p>

              <label>Allocation Algorithm</label>
              <select value={allocation} onChange={e => setAllocation(e.target.value)}>
                {algorithms.map(a => <option key={a}>{a}</option>)}
              </select>

              <label>Memory Blocks (KB)</label>
              <textarea value={blocks} onChange={e => setBlocks(e.target.value)} />

              <label>Processes (KB)</label>
              <textarea value={processes} onChange={e => setProcesses(e.target.value)} />

              {allocationError && <p className="error">{allocationError}</p>}

              <button className="primary-button" onClick={runAllocation}>
                Run Allocation
              </button>
            </div>

            <div className="panel">
              <h2>Allocation Results</h2>

              {!allocationResult ? (
                <div className="empty-state">
                  <div>▤</div>
                  <h3>Waiting for simulation</h3>
                  <p>Run the algorithm to view allocation results.</p>
                </div>
              ) : (
                <>
                  <div className="result-summary">
                    <div>
                      <small>Allocated</small>
                      <strong>
                        {allocationResult.results.filter(r => r.success).length}
                        /{allocationResult.results.length}
                      </strong>
                    </div>
                    <div>
                      <small>Unallocated</small>
                      <strong>
                        {allocationResult.results.filter(r => !r.success).length}
                      </strong>
                    </div>
                  </div>

                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Process</th>
                          <th>Size</th>
                          <th>Block</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allocationResult.results.map(row => (
                          <tr key={row.process}>
                            <td>{row.process}</td>
                            <td>{row.size} KB</td>
                            <td>{row.block}</td>
                            <td>
                              <span className={row.success ? 'success' : 'failed'}>
                                {row.success ? 'Allocated' : 'Failed'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <h3 className="sub-title">Remaining Memory</h3>
                  <div className="block-grid">
                    {allocationResult.remaining.map((value, i) => (
                      <div className="memory-block" key={i}>
                        <strong>B{i + 1}</strong>
                        <span>{value} KB</span>
                        <div className="memory-track">
                          <div
                            className="memory-fill"
                            style={{
                              width: `${Math.min(
                                100,
                                value / Math.max(...allocationResult.remaining, 1) * 100
                              )}%`
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {active === 'Paging Simulator' && (
          <section className="panel single-panel">
            <h2>Paging & Address Translation</h2>
            <p className="muted">
              Convert a logical address into a page number and offset.
            </p>

            <div className="form-grid">
              <div>
                <label>Total Memory Size (KB)</label>
                <input
                  type="number"
                  value={memorySize}
                  onChange={e => setMemorySize(e.target.value)}
                />
              </div>
              <div>
                <label>Page Size (KB)</label>
                <input
                  type="number"
                  value={pageSize}
                  onChange={e => setPageSize(e.target.value)}
                />
              </div>
              <div>
                <label>Logical Address (KB)</label>
                <input
                  type="number"
                  value={logicalAddress}
                  onChange={e => setLogicalAddress(e.target.value)}
                />
              </div>
            </div>

            {addressError && <p className="error">{addressError}</p>}

            <button className="primary-button" onClick={translateAddress}>
              Translate Address
            </button>

            {addressResult && (
              <div className="translation-result">
                <h3>Address Translation Result</h3>
                <div className="result-summary">
                  <div>
                    <small>Page Number</small>
                    <strong>{addressResult.pageNumber}</strong>
                  </div>
                  <div>
                    <small>Offset</small>
                    <strong>{addressResult.offset} KB</strong>
                  </div>
                  <div>
                    <small>Total Pages</small>
                    <strong>{addressResult.frameCount}</strong>
                  </div>
                </div>
                <p>
                  Logical Address = (Page Number × Page Size) + Offset
                </p>
              </div>
            )}
          </section>
        )}

        {active === 'Page Replacement' && (
          <section className="panel single-panel">
            <h2>Page Replacement Simulator</h2>
            <p className="muted">
              Compare page replacement algorithms and count page faults.
            </p>

            <label>Replacement Algorithm</label>
            <select value={replacement} onChange={e => setReplacement(e.target.value)}>
              {replacementAlgorithms.map(a => <option key={a}>{a}</option>)}
            </select>

            <label>Page Reference String</label>
            <textarea
              value={pageInput}
              onChange={e => setPageInput(e.target.value)}
            />

            <label>Number of Frames</label>
            <input
              type="number"
              min="1"
              max="20"
              value={frameCount}
              onChange={e => setFrameCount(e.target.value)}
            />

            {pageError && <p className="error">{pageError}</p>}

            <button className="primary-button" onClick={runReplacement}>
              Run Page Replacement
            </button>

            {pageResult && (
              <>
                <div className="result-summary">
                  <div>
                    <small>Total Page Faults</small>
                    <strong>{pageResult.faults}</strong>
                  </div>
                  <div>
                    <small>Page Hits</small>
                    <strong>{pageResult.history.length - pageResult.faults}</strong>
                  </div>
                  <div>
                    <small>Algorithm</small>
                    <strong>{replacement}</strong>
                  </div>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Page</th>
                        {Array.from({ length: Number(frameCount) }, (_, i) => (
                          <th key={i}>Frame {i + 1}</th>
                        ))}
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageResult.history.map((row, i) => (
                        <tr key={i}>
                          <td>{row.page}</td>
                          {Array.from({ length: Number(frameCount) }, (_, j) => (
                            <td key={j}>{row.frames[j] ?? '—'}</td>
                          ))}
                          <td>
                            <span className={row.status === 'Hit' ? 'success' : 'failed'}>
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}

        {active === 'Backend Status' && (
          <section className="panel single-panel">
            <h2>Backend Connection</h2>
            <p className="muted">
              Check whether the MemLab backend API is reachable.
            </p>

            <div className="api-card">
              <span className={apiStatus === 'Connected' ? 'online-dot' : 'offline-dot'} />
              <strong>{apiStatus}</strong>
            </div>

            <p className="api-url">
              Expected endpoint: http://localhost:5000/api/health
            </p>

            <button className="primary-button" onClick={checkBackend}>
              Check Backend Connection
            </button>

            <p className="muted">
              Local memory simulations work independently of the backend.
              Account and database features require the backend to be running.
            </p>
          </section>
        )}

        <footer className="footer">
          <span>MemLab · Memory Management Visualiser</span>
          <span>CC323L Operating Systems Lab</span>
        </footer>
      </main>
    </div>
  );
}
