import React, { useMemo, useState } from 'react';
import { Card } from '../components';
import { useAutoRefresh, useOrchestrationData } from '../hooks';
import { Layers, RefreshCw, Clock } from 'lucide-react';
import './Orchestration.css';

const TASK_COLUMNS = ['queued', 'in_progress', 'blocked', 'done', 'failed'];
const TABS = ['overview', 'board', 'timeline', 'agents', 'dependencies', 'artifacts', 'controls'];

function Orchestration() {
  const {
    data,
    loading,
    error,
    refresh,
    lastUpdated,
    mode,
    notice,
  } = useOrchestrationData();

  const autoRefresh = useAutoRefresh({ interval: 5000, onRefresh: refresh });

  const [activeTab, setActiveTab] = useState('overview');
  const [taskSearch, setTaskSearch] = useState('');
  const [timelineSearch, setTimelineSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [eventTypeFilter, setEventTypeFilter] = useState('all');
  const [agentFilter, setAgentFilter] = useState('all');
  const [taskFilter, setTaskFilter] = useState('all');
  const [controlLog, setControlLog] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [selectedArtifactId, setSelectedArtifactId] = useState(null);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [desiredAgents, setDesiredAgents] = useState(4);
  const [newTask, setNewTask] = useState({
    title: '',
    details: '',
    owner: '',
    ide: 'codex',
    priority: 'medium',
    parallelAgents: 1,
    dependencies: '',
  });
  const [artifactForm, setArtifactForm] = useState({
    title: '',
    type: 'note',
    path: '',
    content: '',
  });

  const tasks = data?.tasks || [];
  const terminals = data?.terminals || [];
  const agents = data?.agents || [];
  const artifacts = data?.artifacts || [];
  const events = data?.events || [];

  const metrics = useMemo(() => {
    const totalTasks = tasks.length || 1;
    const doneTasks = tasks.filter((task) => task.status === 'done').length;
    const blockedTasks = tasks.filter((task) => task.status === 'blocked').length;
    const runningTasks = tasks.filter((task) => task.status === 'in_progress').length;
    const activeAgents = agents.filter((agent) => agent.status === 'active').length;
    const averageProgress = Math.round(tasks.reduce((sum, task) => sum + (task.progress || 0), 0) / totalTasks);
    const completionRate = Math.round((doneTasks / totalTasks) * 100);
    const warningEvents = events.filter((event) => event.level === 'warning' || event.level === 'error').length;
    const queueDepth = data?.orchestration?.queueDepth || 0;

    return {
      totalTasks: tasks.length,
      runningTasks,
      blockedTasks,
      doneTasks,
      activeAgents,
      averageProgress,
      completionRate,
      warningEvents,
      queueDepth,
    };
  }, [tasks, agents, events, data]);

  const ideBreakdown = useMemo(() => {
    const counts = { codex: 0, claude_code: 0, other: 0 };
    tasks.forEach((task) => {
      if (task.ide === 'codex') counts.codex += 1;
      else if (task.ide === 'claude_code') counts.claude_code += 1;
      else counts.other += 1;
    });
    return counts;
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = taskSearch.trim().toLowerCase();
    if (!query) return tasks;
    return tasks.filter((task) =>
      [task.id, task.title, task.owner, task.status, task.blocker, task.ide].join(' ').toLowerCase().includes(query)
    );
  }, [tasks, taskSearch]);

  const tasksByStatus = useMemo(() => {
    const grouped = { queued: [], in_progress: [], blocked: [], done: [], failed: [] };
    filteredTasks.forEach((task) => {
      const status = grouped[task.status] ? task.status : 'queued';
      grouped[status].push(task);
    });
    return grouped;
  }, [filteredTasks]);

  const selectedTask = useMemo(() => tasks.find((task) => task.id === selectedTaskId) || null, [tasks, selectedTaskId]);
  const selectedArtifact = useMemo(
    () => artifacts.find((artifact) => artifact.id === selectedArtifactId) || null,
    [artifacts, selectedArtifactId]
  );

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 120);
  }, [events]);

  const eventFilterOptions = useMemo(() => {
    return {
      levels: Array.from(new Set(events.map((event) => event.level).filter(Boolean))),
      types: Array.from(new Set(events.map((event) => event.type).filter(Boolean))),
      agents: Array.from(new Set(events.map((event) => event.agentId).filter(Boolean))),
      tasks: Array.from(new Set(events.map((event) => event.taskId).filter(Boolean))),
    };
  }, [events]);

  const filteredEvents = useMemo(() => {
    const query = timelineSearch.trim().toLowerCase();
    return sortedEvents.filter((event) => {
      if (levelFilter !== 'all' && (event.level || '') !== levelFilter) return false;
      if (eventTypeFilter !== 'all' && (event.type || '') !== eventTypeFilter) return false;
      if (agentFilter !== 'all' && (event.agentId || '') !== agentFilter) return false;
      if (taskFilter !== 'all' && (event.taskId || '') !== taskFilter) return false;
      if (!query) return true;
      return [event.type, event.message, event.level, event.taskId, event.agentId].join(' ').toLowerCase().includes(query);
    });
  }, [sortedEvents, timelineSearch, levelFilter, eventTypeFilter, agentFilter, taskFilter]);

  const dependencyEdges = useMemo(() => {
    const edges = [];
    tasks.forEach((task) => {
      (task.dependsOn || []).forEach((source) => edges.push({ from: source, to: task.id }));
    });
    return edges;
  }, [tasks]);

  const dependencyGraph = useMemo(() => {
    const statusRows = { queued: 0, in_progress: 1, blocked: 2, done: 3, failed: 4 };
    const xStep = 180;
    const yStep = 92;
    const nodes = tasks.map((task, index) => {
      const row = statusRows[task.status] ?? 0;
      return { id: task.id, x: 90 + index * xStep, y: 55 + row * yStep, status: task.status };
    });
    const nodesById = new Map(nodes.map((node) => [node.id, node]));
    const edges = [];
    tasks.forEach((task) => {
      (task.dependsOn || []).forEach((sourceId) => {
        const source = nodesById.get(sourceId);
        const target = nodesById.get(task.id);
        if (!source || !target) return;
        edges.push({
          id: `${sourceId}-${task.id}`,
          x1: source.x + 16,
          y1: source.y + 20,
          x2: target.x + 16,
          y2: target.y + 20,
        });
      });
    });
    return { width: Math.max(720, 120 + nodes.length * xStep), height: 540, nodes, edges };
  }, [tasks]);

  const onControlAction = async (action, payload = {}) => {
    const stamp = new Date().toLocaleTimeString();
    try {
      const response = await fetch('/api/orchestration/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
      });
      const result = await response.json();
      const entry = `${stamp} - ${action} -> ${result.ok ? 'applied' : 'rejected'}`;
      setControlLog((prev) => [entry, ...prev].slice(0, 12));
      if (result.ok) {
        await refresh();
      }
      return Boolean(result.ok);
    } catch {
      const entry = `${stamp} - ${action} -> endpoint unavailable`;
      setControlLog((prev) => [entry, ...prev].slice(0, 12));
      return false;
    }
  };

  const handleTaskCreate = async (event) => {
    event.preventDefault();
    if (!newTask.title.trim()) return;
    const dependencies = newTask.dependencies
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const ok = await onControlAction('create_task', {
      title: newTask.title.trim(),
      details: newTask.details.trim(),
      owner: newTask.owner || agents[0]?.id || 'unassigned',
      ide: newTask.ide,
      priority: newTask.priority,
      parallelAgents: Number(newTask.parallelAgents) || 1,
      dependencies,
    });
    if (!ok) return;
    setNewTask({
      title: '',
      details: '',
      owner: newTask.owner || '',
      ide: newTask.ide,
      priority: newTask.priority,
      parallelAgents: newTask.parallelAgents,
      dependencies: '',
    });
    setShowCreateTaskModal(false);
  };

  const handleAddTaskArtifact = async (event) => {
    event.preventDefault();
    if (!selectedTask || !artifactForm.title.trim()) return;
    const ok = await onControlAction('attach_artifact', {
      title: artifactForm.title.trim(),
      type: artifactForm.type,
      path: artifactForm.path.trim(),
      content: artifactForm.content.trim(),
      taskId: selectedTask.id,
      agentId: selectedTask.owner,
    });
    if (!ok) return;
    setArtifactForm({ title: '', type: 'note', path: '', content: '' });
    setActiveTab('artifacts');
  };

  if (loading && !data) {
    return (
      <div className="orchestration-pm">
        <div className="orchestration-loading">
          <div className="loading-spinner"></div>
          <p>Carregando dados de orquestração...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="orchestration-pm">
      <section className="pm-hero">
        <div className="pm-hero-content">
          <p className="pm-label">
            <Layers size={14} />
            Task Orchestration
          </p>
          <h1>Project Orchestration</h1>
          <p className="pm-subtitle">Task flow, ownership, dependencies, execution timeline, and control actions.</p>
          <p className="runtime-mode">
            Mode: <strong>{mode}</strong> | {notice}
          </p>
          {error && <p className="orchestration-warning">API warning: {error.message}</p>}
        </div>
        <div className="pm-hero-actions">
          {lastUpdated && (
            <span className="pm-last-updated">
              <Clock size={14} />
              {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button className="pm-refresh-btn" onClick={refresh} disabled={autoRefresh.isRefreshing}>
            <RefreshCw size={14} className={autoRefresh.isRefreshing ? 'spinning' : ''} />
            {autoRefresh.isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <label className="pm-toggle">
            <input type="checkbox" checked={autoRefresh.isEnabled} onChange={autoRefresh.toggle} />
            <span>Auto-refresh</span>
            {autoRefresh.isEnabled && (
              <span className="pm-countdown">{autoRefresh.countdown}s</span>
            )}
          </label>
        </div>
      </section>

      <section className="pm-metrics">
        <MetricPill label="Total Tasks" value={metrics.totalTasks} />
        <MetricPill label="In Progress" value={metrics.runningTasks} />
        <MetricPill label="Blocked" value={metrics.blockedTasks} />
        <MetricPill label="Done" value={metrics.doneTasks} />
        <MetricPill label="Completion %" value={metrics.completionRate} />
        <MetricPill label="Avg Progress %" value={metrics.averageProgress} />
        <MetricPill label="Active Agents" value={metrics.activeAgents} />
        <MetricPill label="Warnings" value={metrics.warningEvents} />
        <MetricPill label="Queue Depth" value={metrics.queueDepth} />
      </section>

      <section className="pm-tabs">
        {TABS.map((tab) => (
          <button key={tab} type="button" className={`pm-tab ${activeTab === tab ? 'pm-tab--active' : ''}`} onClick={() => setActiveTab(tab)}>
            {formatTabLabel(tab)}
          </button>
        ))}
      </section>

      <section className="pm-tab-panel">
        {activeTab === 'overview' && (
          <div className="overview-grid">
            <Card title="Execution Snapshot">
              <div className="overview-stats">
                <div><strong>{metrics.runningTasks}</strong><span> running</span></div>
                <div><strong>{metrics.blockedTasks}</strong><span> blocked</span></div>
                <div><strong>{metrics.doneTasks}</strong><span> completed</span></div>
                <div><strong>{metrics.activeAgents}</strong><span> active agents</span></div>
              </div>
            </Card>
            <Card title="IDE Distribution">
              <div className="distribution-bars">
                <DistributionBar label="Codex" value={ideBreakdown.codex} />
                <DistributionBar label="Claude Code" value={ideBreakdown.claude_code} />
                <DistributionBar label="Other" value={ideBreakdown.other} />
              </div>
            </Card>
            <Card title="Recent Timeline">
              <div className="timeline-list short-list">
                {filteredEvents.slice(0, 8).map((eventItem) => (
                  <article key={eventItem.id || `${eventItem.type}-${eventItem.timestamp}`} className="timeline-item">
                    <div className="timeline-top">
                      <span className={`event-level event-level--${eventItem.level || 'info'}`}>{eventItem.level || 'info'}</span>
                      <time>{new Date(eventItem.timestamp).toLocaleTimeString()}</time>
                    </div>
                    <p className="timeline-type">{eventItem.type}</p>
                    <p className="timeline-meta">Task {eventItem.taskId || '-'} | Agent {eventItem.agentId || '-'}</p>
                  </article>
                ))}
              </div>
            </Card>
            <Card title="Recent Artifacts">
              <div className="artifact-list short-list">
                {artifacts.slice(0, 8).map((artifact) => (
                  <article key={artifact.id} className="artifact-item">
                    <div className="artifact-title-row">
                      <strong>{artifact.title || artifact.id}</strong>
                      <span className={`artifact-status artifact-status--${artifact.status || 'updated'}`}>{artifact.status || 'updated'}</span>
                    </div>
                    <p className="artifact-meta">{artifact.type || 'artifact'} | task {artifact.taskId || 'n/a'}</p>
                  </article>
                ))}
              </div>
            </Card>
            <Card title="Active Terminals" subtitle="Operational sessions tracked separately from task orchestration">
              <div className="terminal-list short-list">
                {terminals.length === 0 && <p className="empty-label">No active terminals.</p>}
                {terminals.map((terminal) => (
                  <article key={terminal.id} className="terminal-item">
                    <div className="terminal-item__head">
                      <strong>{terminal.task}</strong>
                      <span className={`agent-status agent-status--${terminal.status}`}>{terminal.status}</span>
                    </div>
                    <p className="terminal-item__meta">Agent: {terminal.agent || '-'}</p>
                    <p className="terminal-item__meta">PID: {terminal.pid || '-'}</p>
                    {terminal.reason && <p className="terminal-item__meta">Reason: {terminal.reason}</p>}
                  </article>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'board' && (
          <Card title="Kanban Board" subtitle="Create tasks, assign owners/IDE, and inspect details">
            <div className="board-toolbar">
              <input className="pm-input" type="text" value={taskSearch} onChange={(event) => setTaskSearch(event.target.value)} placeholder="Filter tasks by id, title, owner, or IDE" />
              <button className="open-modal-btn" onClick={() => setShowCreateTaskModal(true)}>
                Add Task
              </button>
            </div>
            <div className="kanban-board">
              {TASK_COLUMNS.map((column) => (
                <section key={column} className={`kanban-column kanban-column--${column}`}>
                  <header className="kanban-column-head">
                    <h3>{formatTabLabel(column)}</h3>
                    <span>{tasksByStatus[column]?.length || 0}</span>
                  </header>
                  <div className="kanban-list">
                    {(tasksByStatus[column] || []).map((task) => (
                      <article key={task.id} className={`kanban-card kanban-card--${task.status}`} onClick={() => setSelectedTaskId(task.id)}>
                        <div className="kanban-card-head">
                          <strong>{task.id}</strong>
                          <span>{task.progress || 0}%</span>
                        </div>
                        <p className="kanban-title">{task.title}</p>
                        <p className="kanban-meta">Owner: {task.owner || 'unassigned'}</p>
                        <p className="kanban-meta">IDE: {task.ide || '-'}</p>
                        <div className="kanban-progress"><span style={{ width: `${task.progress || 0}%` }}></span></div>
                        {task.blocker && <p className="task-blocker">Blocker: {task.blocker}</p>}
                      </article>
                    ))}
                    {(tasksByStatus[column] || []).length === 0 && <p className="empty-label">No tasks in this lane.</p>}
                  </div>
                </section>
              ))}
            </div>
          </Card>
        )}

        {activeTab === 'timeline' && (
          <Card title="Timeline" subtitle="Search and filter execution events">
            <div className="timeline-filters">
              <input className="timeline-search" type="text" placeholder="Search timeline..." value={timelineSearch} onChange={(event) => setTimelineSearch(event.target.value)} />
              <select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)}>
                <option value="all">All Levels</option>
                {eventFilterOptions.levels.map((level) => <option key={level} value={level}>{level}</option>)}
              </select>
              <select value={eventTypeFilter} onChange={(event) => setEventTypeFilter(event.target.value)}>
                <option value="all">All Types</option>
                {eventFilterOptions.types.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
              <select value={agentFilter} onChange={(event) => setAgentFilter(event.target.value)}>
                <option value="all">All Agents</option>
                {eventFilterOptions.agents.map((agentId) => <option key={agentId} value={agentId}>{agentId}</option>)}
              </select>
              <select value={taskFilter} onChange={(event) => setTaskFilter(event.target.value)}>
                <option value="all">All Tasks</option>
                {eventFilterOptions.tasks.map((taskId) => <option key={taskId} value={taskId}>{taskId}</option>)}
              </select>
            </div>
            <div className="timeline-list">
              {filteredEvents.map((eventItem) => (
                <article key={eventItem.id || `${eventItem.type}-${eventItem.timestamp}`} className="timeline-item">
                  <div className="timeline-top">
                    <span className={`event-level event-level--${eventItem.level || 'info'}`}>{eventItem.level || 'info'}</span>
                    <time>{new Date(eventItem.timestamp).toLocaleTimeString()}</time>
                  </div>
                  <p className="timeline-type">{eventItem.type}</p>
                  <p className="timeline-message">{eventItem.message}</p>
                  <p className="timeline-meta">Task {eventItem.taskId || '-'} | Agent {eventItem.agentId || '-'}</p>
                </article>
              ))}
              {filteredEvents.length === 0 && <p className="empty-label">No timeline events match the current filters.</p>}
            </div>
          </Card>
        )}

        {activeTab === 'agents' && (
          <Card title="Agents" subtitle="Operational status and assignment">
            <div className="agent-grid">
              {agents.map((agent) => (
                <article key={agent.id} className="agent-item">
                  <div className="agent-head">
                    <strong>{agent.name || agent.id}</strong>
                    <span className={`agent-status agent-status--${agent.status || 'idle'}`}>{agent.status || 'idle'}</span>
                  </div>
                  <p className="agent-meta">Current task: {agent.currentTask || 'none'}</p>
                  <p className="agent-meta">Heartbeat: {formatRelativeTime(agent.lastHeartbeat)}</p>
                  <p className="agent-meta">Tools used: {agent.toolsUsed || 0}</p>
                  <p className="agent-meta">Queue depth: {agent.queueDepth || 0}</p>
                  {agent.error && <p className="agent-error">{agent.error}</p>}
                </article>
              ))}
            </div>
            <div className="agent-terminals">
              <h3 className="agent-terminals__title">Active terminals</h3>
              {terminals.length === 0 && <p className="empty-label">No active terminals.</p>}
              {terminals.map((terminal) => (
                <article key={terminal.id} className="terminal-item">
                  <div className="terminal-item__head">
                    <strong>{terminal.task}</strong>
                    <span className={`agent-status agent-status--${terminal.status}`}>{terminal.status}</span>
                  </div>
                  <p className="terminal-item__meta">Agent: {terminal.agent || '-'}</p>
                  <p className="terminal-item__meta">PID: {terminal.pid || '-'}</p>
                  <p className="terminal-item__meta">Started: {formatRelativeTime(terminal.startedAt)}</p>
                </article>
              ))}
            </div>
          </Card>
        )}

        {activeTab === 'dependencies' && (
          <Card title="Dependencies" subtitle="Task dependency DAG and edge list">
            <div className="dependency-graph-wrap">
              <svg className="dependency-graph" viewBox={`0 0 ${dependencyGraph.width} ${dependencyGraph.height}`} preserveAspectRatio="xMinYMin meet">
                <defs>
                  <marker id="arrow-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b" />
                  </marker>
                </defs>
                {dependencyGraph.edges.map((edge) => (
                  <line key={edge.id} x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2} className="dependency-line" markerEnd="url(#arrow-head)" />
                ))}
                {dependencyGraph.nodes.map((node) => (
                  <g key={node.id}>
                    <rect x={node.x - 52} y={node.y - 14} rx="8" ry="8" width="116" height="36" className={`dependency-node dependency-node--${node.status || 'queued'}`} />
                    <text x={node.x + 5} y={node.y + 8} textAnchor="middle" className="dependency-label">{node.id}</text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="dependency-list">
              {dependencyEdges.length === 0 ? (
                <p className="empty-label">No dependencies found.</p>
              ) : (
                dependencyEdges.map((edge) => (
                  <p key={`${edge.from}-${edge.to}`} className="dependency-edge">
                    <code>{edge.from}</code> {' -> '} <code>{edge.to}</code>
                  </p>
                ))
              )}
            </div>
          </Card>
        )}

        {activeTab === 'artifacts' && (
          <Card title="Artifacts" subtitle="Open artifact details from the list">
            <div className="artifacts-layout">
              <div className="artifact-grid">
                {artifacts.map((artifact) => (
                  <article key={artifact.id} className="artifact-item artifact-item--clickable" onClick={() => setSelectedArtifactId(artifact.id)}>
                    <div className="artifact-title-row">
                      <strong>{artifact.title || artifact.id}</strong>
                      <span className={`artifact-status artifact-status--${artifact.status || 'updated'}`}>{artifact.status || 'updated'}</span>
                    </div>
                    <p className="artifact-meta">{artifact.type || 'artifact'} | task {artifact.taskId || 'n/a'} | agent {artifact.agentId || 'n/a'}</p>
                    {artifact.path && <p className="artifact-meta artifact-path">{artifact.path}</p>}
                  </article>
                ))}
              </div>
              <div className="artifact-detail-pane">
                {!selectedArtifact && <p className="empty-label">Select an artifact to view details.</p>}
                {selectedArtifact && (
                  <Card title={selectedArtifact.title || selectedArtifact.id}>
                    <p className="artifact-meta">Type: {selectedArtifact.type || '-'}</p>
                    <p className="artifact-meta">Task: {selectedArtifact.taskId || '-'}</p>
                    <p className="artifact-meta">Agent: {selectedArtifact.agentId || '-'}</p>
                    <p className="artifact-meta">Status: {selectedArtifact.status || '-'}</p>
                    <p className="artifact-meta">Updated: {selectedArtifact.updatedAt ? new Date(selectedArtifact.updatedAt).toLocaleString() : '-'}</p>
                    {selectedArtifact.path && <p className="artifact-meta artifact-path">Path: {selectedArtifact.path}</p>}
                    {selectedArtifact.content && <pre className="artifact-content">{selectedArtifact.content}</pre>}
                  </Card>
                )}
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'controls' && (
          <Card title="Controls" subtitle="Runtime actions and agent scaling">
            <div className="scale-agents">
              <input className="pm-input" type="number" min="1" value={desiredAgents} onChange={(event) => setDesiredAgents(event.target.value)} />
              <button onClick={() => onControlAction('scale_agents', { count: Number(desiredAgents) || 1 })}>Run Multiple Agents</button>
            </div>
            <div className="controls-grid">
              <button onClick={() => onControlAction('pause_all_agents')}>Pause All Agents</button>
              <button onClick={() => onControlAction('resume_agents')}>Resume Agents</button>
              <button onClick={() => onControlAction('retry_blocked_tasks')}>Retry Blocked</button>
              <button onClick={() => onControlAction('cancel_task', { taskId: taskFilter !== 'all' ? taskFilter : null })}>Cancel Task</button>
              <button onClick={() => onControlAction('reassign_task', { taskId: taskFilter !== 'all' ? taskFilter : null })}>Reassign Task</button>
              <button onClick={() => onControlAction('trigger_snapshot')}>Trigger Snapshot</button>
            </div>
            <div className="control-log">
              {controlLog.length === 0 && <p className="empty-label">No control actions yet.</p>}
              {controlLog.map((entry) => <p key={entry}>{entry}</p>)}
            </div>
          </Card>
        )}
      </section>

      {showCreateTaskModal && (
        <div className="pm-modal-backdrop" onClick={() => setShowCreateTaskModal(false)}>
          <div className="pm-modal" onClick={(event) => event.stopPropagation()}>
            <div className="pm-modal-head">
              <h3>Create Task</h3>
              <button className="pm-modal-close" onClick={() => setShowCreateTaskModal(false)}>x</button>
            </div>
            <form className="task-form" onSubmit={handleTaskCreate}>
              <input className="pm-input" value={newTask.title} onChange={(event) => setNewTask((prev) => ({ ...prev, title: event.target.value }))} placeholder="Task title" />
              <textarea className="pm-input" value={newTask.details} onChange={(event) => setNewTask((prev) => ({ ...prev, details: event.target.value }))} placeholder="Task details" rows={4}></textarea>
              <select className="pm-input" value={newTask.owner} onChange={(event) => setNewTask((prev) => ({ ...prev, owner: event.target.value }))}>
                <option value="">Select primary agent</option>
                {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name || agent.id}</option>)}
              </select>
              <select className="pm-input" value={newTask.ide} onChange={(event) => setNewTask((prev) => ({ ...prev, ide: event.target.value }))}>
                <option value="codex">Codex</option>
                <option value="claude_code">Claude Code</option>
              </select>
              <select className="pm-input" value={newTask.priority} onChange={(event) => setNewTask((prev) => ({ ...prev, priority: event.target.value }))}>
                <option value="low">Low priority</option>
                <option value="medium">Medium priority</option>
                <option value="high">High priority</option>
              </select>
              <input className="pm-input" type="number" min="1" value={newTask.parallelAgents} onChange={(event) => setNewTask((prev) => ({ ...prev, parallelAgents: event.target.value }))} placeholder="Parallel agents" />
              <input className="pm-input" value={newTask.dependencies} onChange={(event) => setNewTask((prev) => ({ ...prev, dependencies: event.target.value }))} placeholder="Dependencies (TASK-1,TASK-2)" />
              <button type="submit">Add Task</button>
            </form>
          </div>
        </div>
      )}

      {selectedTask && (
        <div className="pm-modal-backdrop" onClick={() => setSelectedTaskId(null)}>
          <div className="pm-modal" onClick={(event) => event.stopPropagation()}>
            <div className="pm-modal-head">
              <h3>Task Detail</h3>
              <button className="pm-modal-close" onClick={() => setSelectedTaskId(null)}>x</button>
            </div>
            <div className="task-detail">
              <p><strong>{selectedTask.id}</strong> | {selectedTask.status}</p>
              <p>{selectedTask.title}</p>
              <p className="artifact-meta">{selectedTask.details || 'No details provided.'}</p>
              <p className="artifact-meta">Owner: {selectedTask.owner || '-'}</p>
              <p className="artifact-meta">IDE: {selectedTask.ide || '-'}</p>
              <p className="artifact-meta">Priority: {selectedTask.priority || '-'}</p>
              <p className="artifact-meta">Parallel agents: {selectedTask.parallelAgents || 1}</p>
              <button onClick={() => onControlAction('force_pause_task', { taskId: selectedTask.id })}>Force Pause Task</button>
              <button onClick={() => { setActiveTab('artifacts'); setSelectedTaskId(null); }}>Open Artifacts</button>
              <form className="artifact-form" onSubmit={handleAddTaskArtifact}>
                <input className="pm-input" value={artifactForm.title} onChange={(event) => setArtifactForm((prev) => ({ ...prev, title: event.target.value }))} placeholder="Artifact title" />
                <select className="pm-input" value={artifactForm.type} onChange={(event) => setArtifactForm((prev) => ({ ...prev, type: event.target.value }))}>
                  <option value="note">Note</option>
                  <option value="diff">Diff</option>
                  <option value="command">Command</option>
                  <option value="log">Log</option>
                </select>
                <input className="pm-input" value={artifactForm.path} onChange={(event) => setArtifactForm((prev) => ({ ...prev, path: event.target.value }))} placeholder="Path or ref" />
                <textarea className="pm-input" rows={3} value={artifactForm.content} onChange={(event) => setArtifactForm((prev) => ({ ...prev, content: event.target.value }))} placeholder="Artifact details"></textarea>
                <button type="submit">Attach Artifact</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricPill({ label, value }) {
  return (
    <Card className="metric-pill" variant="bordered">
      <p className="metric-label">{label}</p>
      <p className="metric-value">{value}</p>
    </Card>
  );
}

function DistributionBar({ label, value }) {
  return (
    <div className="distribution-row">
      <span>{label}</span>
      <div className="distribution-track"><i style={{ width: `${Math.max(8, value * 18)}px` }}></i></div>
      <strong>{value}</strong>
    </div>
  );
}

function formatRelativeTime(iso) {
  if (!iso) return 'unknown';
  const diffSeconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diffSeconds < 5) return 'just now';
  if (diffSeconds < 60) return `${diffSeconds}s ago`;
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  return `${Math.floor(diffMinutes / 60)}h ago`;
}

function formatTabLabel(label) {
  return label.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
}

export default Orchestration;
