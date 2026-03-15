import { useMemo, useState } from 'react';

function safeParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

async function apiCall(baseUrl, path, method = 'GET', body) {
  const target = `${baseUrl.replace(/\/$/, '')}${path}`;
  const response = await fetch(target, {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const raw = await response.text();
  const parsed = safeParse(raw);
  if (!response.ok) {
    const message = parsed?.detail || parsed?.message || raw || `HTTP ${response.status}`;
    throw new Error(message);
  }
  return parsed || { ok: true };
}

function isoNow() {
  return new Date().toISOString();
}

export default function App() {
  const [baseUrl, setBaseUrl] = useState(import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8081');
  const [result, setResult] = useState('No requests yet.');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState('');

  const [inbound, setInbound] = useState({
    event_id: `evt-${Date.now()}`,
    idempotency_key: `idem-${Date.now()}`,
    group_id: 'group-001',
    sender_id: '5511999999999',
    client: 'Acme',
    text: 'Precisamos de ajuda com o relatorio semanal',
  });

  const [dispatch, setDispatch] = useState({
    task_id: '',
    guild_id: '',
    channel_id: '',
  });

  const [sla, setSla] = useState({
    no_response_minutes: 30,
    stale_minutes: 120,
    max_followups: 2,
  });

  const [report, setReport] = useState({
    start: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
    end: new Date().toISOString(),
    client_name: 'Acme',
  });

  const canDispatch = useMemo(() => {
    return dispatch.task_id && dispatch.guild_id && dispatch.channel_id;
  }, [dispatch]);

  async function run(key, fn) {
    setLoading(key);
    setError('');
    try {
      const data = await fn();
      setResult(JSON.stringify(data, null, 2));
      if (key === 'inbound' && data.task_id) {
        setDispatch((prev) => ({ ...prev, task_id: String(data.task_id) }));
      }
    } catch (err) {
      setError(err.message || 'Unexpected error');
    } finally {
      setLoading('');
    }
  }

  return (
    <main className="page">
      <header className="header">
        <h1>Client Group Manager Portal</h1>
        <p>Production console for WhatsApp triage, Discord delegation, SLA jobs, and reporting.</p>
      </header>

      <section className="card full">
        <h2>Backend</h2>
        <label>API Base URL</label>
        <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="http://127.0.0.1:8081" />
      </section>

      <section className="grid">
        <article className="card">
          <h2>Inbound WhatsApp</h2>
          <p>POST /events/whatsapp</p>
          <label>Event ID</label>
          <input value={inbound.event_id} onChange={(e) => setInbound({ ...inbound, event_id: e.target.value })} />
          <label>Idempotency Key</label>
          <input
            value={inbound.idempotency_key}
            onChange={(e) => setInbound({ ...inbound, idempotency_key: e.target.value })}
          />
          <label>Group ID</label>
          <input value={inbound.group_id} onChange={(e) => setInbound({ ...inbound, group_id: e.target.value })} />
          <label>Sender ID</label>
          <input value={inbound.sender_id} onChange={(e) => setInbound({ ...inbound, sender_id: e.target.value })} />
          <label>Client</label>
          <input value={inbound.client} onChange={(e) => setInbound({ ...inbound, client: e.target.value })} />
          <label>Text</label>
          <textarea value={inbound.text} onChange={(e) => setInbound({ ...inbound, text: e.target.value })} />
          <button
            onClick={() =>
              run('inbound', () =>
                apiCall(baseUrl, '/events/whatsapp', 'POST', {
                  ...inbound,
                  sender_name: 'Portal User',
                  sender_role: 'client',
                  timestamp: isoNow(),
                  raw: { provider: 'portal' },
                })
              )
            }
            disabled={!!loading}
          >
            {loading === 'inbound' ? 'Sending...' : 'Send Inbound Event'}
          </button>
        </article>

        <article className="card">
          <h2>Discord Dispatch</h2>
          <p>POST /tasks/{'{task_id}'}/dispatch/discord</p>
          <label>Task ID</label>
          <input value={dispatch.task_id} onChange={(e) => setDispatch({ ...dispatch, task_id: e.target.value })} />
          <label>Guild ID</label>
          <input value={dispatch.guild_id} onChange={(e) => setDispatch({ ...dispatch, guild_id: e.target.value })} />
          <label>Channel ID</label>
          <input
            value={dispatch.channel_id}
            onChange={(e) => setDispatch({ ...dispatch, channel_id: e.target.value })}
          />
          <button
            onClick={() =>
              run('dispatch', () =>
                apiCall(baseUrl, `/tasks/${dispatch.task_id}/dispatch/discord`, 'POST', {
                  guild_id: dispatch.guild_id,
                  channel_id: dispatch.channel_id,
                })
              )
            }
            disabled={!canDispatch || !!loading}
          >
            {loading === 'dispatch' ? 'Dispatching...' : 'Dispatch to Discord'}
          </button>
        </article>

        <article className="card">
          <h2>SLA Check</h2>
          <p>POST /jobs/sla-check</p>
          <label>No response minutes</label>
          <input
            type="number"
            value={sla.no_response_minutes}
            onChange={(e) => setSla({ ...sla, no_response_minutes: Number(e.target.value) })}
          />
          <label>Stale minutes</label>
          <input
            type="number"
            value={sla.stale_minutes}
            onChange={(e) => setSla({ ...sla, stale_minutes: Number(e.target.value) })}
          />
          <label>Max followups</label>
          <input
            type="number"
            value={sla.max_followups}
            onChange={(e) => setSla({ ...sla, max_followups: Number(e.target.value) })}
          />
          <button onClick={() => run('sla', () => apiCall(baseUrl, '/jobs/sla-check', 'POST', sla))} disabled={!!loading}>
            {loading === 'sla' ? 'Running...' : 'Run SLA Job'}
          </button>
        </article>

        <article className="card">
          <h2>Health Metrics</h2>
          <p>GET /metrics/health</p>
          <button onClick={() => run('health', () => apiCall(baseUrl, '/metrics/health'))} disabled={!!loading}>
            {loading === 'health' ? 'Loading...' : 'Fetch Metrics'}
          </button>
        </article>

        <article className="card">
          <h2>Internal Report</h2>
          <p>GET /reports/internal</p>
          <label>Start (ISO)</label>
          <input value={report.start} onChange={(e) => setReport({ ...report, start: e.target.value })} />
          <label>End (ISO)</label>
          <input value={report.end} onChange={(e) => setReport({ ...report, end: e.target.value })} />
          <label>Client name</label>
          <input value={report.client_name} onChange={(e) => setReport({ ...report, client_name: e.target.value })} />
          <button
            onClick={() =>
              run('report', () => {
                const params = new URLSearchParams({
                  start: report.start,
                  end: report.end,
                  client_name: report.client_name,
                });
                return apiCall(baseUrl, `/reports/internal?${params.toString()}`);
              })
            }
            disabled={!!loading}
          >
            {loading === 'report' ? 'Loading...' : 'Fetch Report'}
          </button>
        </article>

        <article className="card result-card">
          <h2>Result</h2>
          {error ? <p className="error">{error}</p> : null}
          <pre>{result}</pre>
        </article>
      </section>
    </main>
  );
}
