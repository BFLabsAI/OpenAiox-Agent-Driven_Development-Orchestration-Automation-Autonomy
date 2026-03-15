import { useState, useEffect, useCallback } from 'react';

/**
 * Loads orchestration data and provides UI-side orchestration actions.
 * If live files are unavailable, the hook switches to simulation mode.
 */
function useOrchestrationData(options = {}) {
  const { autoLoad = true } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [mode, setMode] = useState('initializing');
  const [notice, setNotice] = useState('');

  const appendEvent = useCallback((baseData, event) => {
    return {
      ...baseData,
      events: [event, ...(baseData.events || [])].slice(0, 300),
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [statusResponse, eventsResponse] = await Promise.all([
        fetch('/api/orchestration/status'),
        fetch('/api/orchestration/events'),
      ]);

      if (!statusResponse.ok || !eventsResponse.ok) {
        const statusCode = !statusResponse.ok ? statusResponse.status : eventsResponse.status;
        if (statusCode === 404) {
          setData((prev) => prev || getSampleOrchestrationData());
          setMode('simulation');
          setNotice('Simulation mode: live dashboard files not found.');
          setLastUpdated(new Date());
          setLoading(false);
          return;
        }
        throw new Error(`Live API request failed (${statusCode})`);
      }

      const statusData = await statusResponse.json();
      const eventsData = await eventsResponse.json();
      const events = Array.isArray(eventsData) ? eventsData : eventsData?.events || [];

      setData(normalizeOrchestrationData(statusData, events));
      setMode('live');
      setNotice('Live mode: data from .aiox/dashboard stream.');
      setLastUpdated(new Date());
    } catch (err) {
      setError(err);
      setData((prev) => prev || getSampleOrchestrationData());
      setMode('simulation');
      setNotice('Simulation mode: using local task model.');
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    loadData();
  }, [loadData]);

  const createTask = useCallback((input) => {
    const now = new Date().toISOString();
    const ide = input.ide || 'codex';
    const newTask = {
      id: input.id || `TASK-${Math.floor(100 + Math.random() * 900)}`,
      title: input.title,
      details: input.details || '',
      status: input.status || 'queued',
      owner: input.owner || 'unassigned',
      ide,
      priority: input.priority || 'medium',
      progress: 0,
      dependencies: input.dependencies || [],
      dependsOn: input.dependencies || [],
      collaborators: input.collaborators || [],
      parallelAgents: Number(input.parallelAgents) || 1,
      updatedAt: now,
    };

    setData((prev) => {
      if (!prev) return prev;
      const taskAdded = {
        ...prev,
        tasks: [newTask, ...(prev.tasks || [])],
        orchestration: {
          ...prev.orchestration,
          queueDepth: (prev.orchestration?.queueDepth || 0) + 1,
        },
      };
      return appendEvent(taskAdded, {
        id: `EVT-${Date.now()}`,
        timestamp: now,
        type: 'task.created',
        level: 'info',
        taskId: newTask.id,
        agentId: newTask.owner,
        message: `Task created in UI (${ide})`,
      });
    });
  }, [appendEvent]);

  const forcePauseTask = useCallback((taskId) => {
    const now = new Date().toISOString();
    setData((prev) => {
      if (!prev) return prev;
      const tasks = (prev.tasks || []).map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: 'blocked',
              blocker: 'Force-paused by operator',
              forcePaused: true,
              updatedAt: now,
            }
          : task
      );

      const artifact = {
        id: `ART-${Date.now()}`,
        type: 'control',
        title: `Force pause ${taskId}`,
        taskId,
        status: 'updated',
        updatedAt: now,
      };

      const updated = {
        ...prev,
        tasks,
        artifacts: [artifact, ...(prev.artifacts || [])],
      };

      return appendEvent(updated, {
        id: `EVT-${Date.now() + 1}`,
        timestamp: now,
        type: 'task.force_paused',
        level: 'warning',
        taskId,
        message: `Task ${taskId} force-paused`,
      });
    });
  }, [appendEvent]);

  const scaleAgents = useCallback((count) => {
    const target = Number(count);
    if (!Number.isFinite(target) || target < 1) return;

    const now = new Date().toISOString();
    setData((prev) => {
      if (!prev) return prev;
      const current = prev.agents || [];
      const nextAgents = [...current];
      if (target > current.length) {
        for (let i = current.length + 1; i <= target; i += 1) {
          nextAgents.push({
            id: `agent-worker-${i}`,
            name: `Worker ${i}`,
            status: 'idle',
            currentTask: null,
            lastHeartbeat: now,
            toolsUsed: 0,
            queueDepth: 0,
          });
        }
      } else {
        nextAgents.splice(target);
      }

      const updated = { ...prev, agents: nextAgents };
      return appendEvent(updated, {
        id: `EVT-${Date.now()}`,
        timestamp: now,
        type: 'agents.scaled',
        level: 'info',
        message: `Agent pool resized to ${nextAgents.length}`,
      });
    });
  }, [appendEvent]);

  const attachArtifact = useCallback((input) => {
    const now = new Date().toISOString();
    const artifact = {
      id: `ART-${Date.now()}`,
      title: input.title || 'Manual artifact',
      type: input.type || 'note',
      status: input.status || 'updated',
      taskId: input.taskId || null,
      agentId: input.agentId || null,
      path: input.path || '',
      content: input.content || '',
      updatedAt: now,
    };

    setData((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        artifacts: [artifact, ...(prev.artifacts || [])],
      };
      return appendEvent(updated, {
        id: `EVT-${Date.now()}`,
        timestamp: now,
        type: 'artifact.created',
        level: 'info',
        taskId: artifact.taskId,
        agentId: artifact.agentId,
        message: `Artifact added: ${artifact.title}`,
      });
    });
  }, [appendEvent]);

  useEffect(() => {
    if (autoLoad) {
      loadData();
    }
  }, [autoLoad, loadData]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
    mode,
    notice,
    createTask,
    forcePauseTask,
    scaleAgents,
    attachArtifact,
  };
}

function normalizeOrchestrationData(statusData, events) {
  const normalizedEvents = normalizeEvents(events);
  const statusTasks = normalizeTasks(statusData);
  const tasks = mergeTasksWithEventSnapshots(statusTasks, normalizedEvents);
  const agents = normalizeAgents(statusData, tasks);
  const artifacts = normalizeArtifacts(statusData, normalizedEvents);
  const terminals = normalizeActiveTerminals(statusData);

  return {
    timestamp: normalizeTimestamp(statusData?.timestamp),
    orchestration: {
      mode: statusData?.mode || statusData?.orchestration?.mode || 'coordinator',
      uptimeMs: statusData?.uptimeMs || 0,
      queueDepth:
        statusData?.queueDepth ??
        tasks.filter((task) => ['queued', 'in_progress', 'blocked'].includes(canonicalizeStatus(task.status))).length,
    },
    tasks,
    terminals,
    agents,
    events: normalizedEvents.slice(0, 300),
    artifacts,
  };
}

function normalizeTasks(statusData) {
  if (Array.isArray(statusData?.tasks)) {
    return statusData.tasks.map((task) => normalizeTaskRecord(task, statusData?.timestamp)).filter(Boolean);
  }
  if (statusData?.taskMap && typeof statusData.taskMap === 'object') {
    return Object.values(statusData.taskMap).map((task) => normalizeTaskRecord(task, statusData?.timestamp)).filter(Boolean);
  }

  // Compatibility with Bob legacy status schema
  if (statusData?.orchestration || statusData?.pipeline || statusData?.current_agent) {
    const synthetic = [];
    const currentStory = statusData?.orchestration?.current_story;
    const currentStage = statusData?.pipeline?.current_stage;
    const progressText = statusData?.pipeline?.story_progress || '0/0';
    const progressMatch = String(progressText).match(/^(\d+)\/(\d+)$/);
    const progress = progressMatch && Number(progressMatch[2]) > 0
      ? Math.round((Number(progressMatch[1]) / Number(progressMatch[2])) * 100)
      : 0;

    if (currentStory || currentStage) {
      synthetic.push({
        id: currentStory || 'STORY-ACTIVE',
        title: currentStage ? `Stage: ${currentStage}` : 'Story execution',
        details: `Pipeline progress ${progressText}`,
        status: statusData?.orchestration?.active ? 'in_progress' : 'queued',
        owner: statusData?.current_agent?.id || 'agent-bob',
        ide: 'claude_code',
        priority: 'medium',
        progress,
        dependsOn: [],
        updatedAt: statusData?.timestamp || new Date().toISOString(),
      });
    }

    return synthetic.map((task) => normalizeTaskRecord(task, statusData?.timestamp)).filter(Boolean);
  }

  return [];
}

function normalizeActiveTerminals(statusData) {
  const terminals = Array.isArray(statusData?.active_terminals) ? statusData.active_terminals : [];

  return terminals
    .map((terminal, index) => {
      if (!terminal || typeof terminal !== 'object') return null;

      const id = terminal.task_id || terminal.pid || `TERM-${index + 1}`;
      return {
        id: String(id),
        agent: terminal.agent || statusData?.current_agent?.id || 'agent-bob',
        task: terminal.task || 'Terminal task',
        reason: terminal.reason || '',
        status: terminal.status === 'completed' ? 'done' : 'in_progress',
        pid: terminal.pid || null,
        startedAt: normalizeTimestamp(terminal.started_at || statusData?.timestamp),
      };
    })
    .filter(Boolean);
}

function normalizeAgents(statusData, tasks) {
  const normalizedFromStatus = [];
  if (Array.isArray(statusData?.agents)) {
    normalizedFromStatus.push(...statusData.agents.map((agent) => normalizeAgentRecord(agent, tasks)));
  }
  if (statusData?.agentMap && typeof statusData.agentMap === 'object') {
    normalizedFromStatus.push(...Object.values(statusData.agentMap).map((agent) => normalizeAgentRecord(agent, tasks)));
  }

  const owners = Array.from(new Set(tasks.map((task) => task.owner).filter(Boolean)));
  const inferred = owners.map((owner) => ({
    id: owner,
    name: owner,
    status: 'active',
    currentTask: tasks.find((task) => task.owner === owner && task.status === 'in_progress')?.id || null,
    lastHeartbeat: statusData?.timestamp || new Date().toISOString(),
    toolsUsed: 0,
    queueDepth: tasks.filter((task) => task.owner === owner && task.status !== 'done').length,
  }));

  if (normalizedFromStatus.length > 0 || inferred.length > 0) {
    const merged = new Map();
    [...inferred, ...normalizedFromStatus].forEach((agent) => {
      if (!agent?.id) return;
      merged.set(agent.id, {
        ...merged.get(agent.id),
        ...agent,
      });
    });
    return Array.from(merged.values());
  }

  if (statusData?.current_agent?.id || statusData?.current_agent?.name) {
    return [
      {
        id: statusData.current_agent.id || 'agent-bob',
        name: statusData.current_agent.name || statusData.current_agent.id || 'Bob Agent',
        status: statusData?.orchestration?.active ? 'active' : 'idle',
        currentTask: statusData?.orchestration?.current_story || null,
        lastHeartbeat: statusData?.timestamp || new Date().toISOString(),
        toolsUsed: 0,
        queueDepth: 0,
      },
    ];
  }

  return [];
}

function normalizeEvents(events) {
  if (!Array.isArray(events)) return [];

  return events.map((event, index) => {
    // New Codex bridge event format
    if (event?.message && event?.type) {
      return {
        ...event,
        id: event?.id || `evt-${index}`,
        timestamp: normalizeTimestamp(event.timestamp),
        status: canonicalizeStatus(event.status, event.type),
        ide: canonicalizeIde(event.ide),
        progress: normalizeProgress(event.progress, event.status),
      };
    }

    // Legacy dashboard emitter format
    const type = event?.type || 'event';
    const data = event?.data || {};
    const timestamp = normalizeTimestamp(event?.timestamp);
    const level =
      data?.level ||
      (String(type).toLowerCase().includes('error')
        ? 'error'
        : String(type).toLowerCase().includes('complete')
          ? 'success'
          : 'info');

    return {
      id: event?.id || `evt-${index}`,
      timestamp,
      type,
      level,
      taskId: data?.taskId || data?.story || event?.aios_story_id || null,
      agentId: data?.agentId || data?.agent || event?.aios_agent || null,
      status: canonicalizeStatus(data?.status || data?.newStatus, type),
      ide: canonicalizeIde(data?.ide),
      progress: normalizeProgress(data?.progress, data?.status || data?.newStatus),
      message: data?.message || describeLegacyEvent(type, data),
    };
  });
}

function normalizeTimestamp(value) {
  if (!value) return new Date().toISOString();
  if (typeof value === 'number') return new Date(value).toISOString();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString();
  return parsed.toISOString();
}

function describeLegacyEvent(type, data) {
  if (type === 'BobAgentSpawned') {
    return `Agent ${data?.agent || 'unknown'} spawned for ${data?.task || 'task'}`;
  }
  if (type === 'BobPhaseChange') {
    return `Phase changed to ${data?.phase || 'unknown'}`;
  }
  if (type === 'BobError') {
    return data?.message || 'Bob error event';
  }
  if (type === 'StoryStatusChange') {
    return `Story ${data?.storyId || '-'} status: ${data?.newStatus || '-'}`;
  }
  return type || 'event';
}

function normalizeTaskRecord(task, fallbackTimestamp) {
  if (!task || typeof task !== 'object') return null;
  const id = task.id || task.taskId || task.storyId || task.story_id;
  if (!id) return null;

  const dependsOn = Array.isArray(task.dependsOn)
    ? task.dependsOn
    : Array.isArray(task.dependencies)
      ? task.dependencies
      : [];

  const status = canonicalizeStatus(task.status, task.type);
  const updatedAt = normalizeTimestamp(task.updatedAt || task.timestamp || fallbackTimestamp);

  return {
    ...task,
    id,
    title: task.title || task.name || task.summary || id,
    details: task.details || task.description || '',
    status,
    owner: task.owner || task.agentId || task.agent_id || 'unassigned',
    ide: canonicalizeIde(task.ide),
    priority: task.priority || 'medium',
    progress: normalizeProgress(task.progress, status),
    dependsOn,
    dependencies: dependsOn,
    updatedAt,
  };
}

function mergeTasksWithEventSnapshots(statusTasks, normalizedEvents) {
  const tasksById = new Map();

  (statusTasks || []).forEach((task) => {
    if (!task?.id) return;
    tasksById.set(task.id, task);
  });

  (normalizedEvents || []).forEach((event) => {
    const taskId = event?.taskId;
    if (!taskId) return;

    const existing = tasksById.get(taskId);
    const eventTask = normalizeTaskRecord(
      {
        id: taskId,
        title: existing?.title || taskId,
        details: existing?.details || '',
        status: event.status || existing?.status,
        owner: event.agentId || existing?.owner || 'unassigned',
        ide: event.ide || existing?.ide,
        priority: event.priority || existing?.priority || 'medium',
        progress: event.progress ?? existing?.progress,
        dependsOn: existing?.dependsOn || [],
        updatedAt: event.timestamp || existing?.updatedAt,
      },
      event.timestamp
    );

    if (!eventTask) return;

    if (!existing) {
      tasksById.set(taskId, eventTask);
      return;
    }

    const existingMs = new Date(existing.updatedAt || 0).getTime();
    const incomingMs = new Date(eventTask.updatedAt || 0).getTime();
    tasksById.set(taskId, incomingMs >= existingMs ? { ...existing, ...eventTask } : existing);
  });

  return Array.from(tasksById.values()).sort(
    (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
  );
}

function normalizeAgentRecord(agent, tasks) {
  if (!agent || typeof agent !== 'object') return null;
  const id = agent.id || agent.agentId || agent.name;
  if (!id) return null;
  const canonicalStatus = canonicalizeAgentStatus(agent.status);
  const queueDepth = agent.queueDepth ?? tasks.filter((task) => task.owner === id && task.status !== 'done').length;

  return {
    ...agent,
    id,
    name: agent.name || id,
    status: canonicalStatus,
    currentTask:
      agent.currentTask ||
      tasks.find((task) => task.owner === id && task.status === 'in_progress')?.id ||
      null,
    lastHeartbeat: normalizeTimestamp(agent.lastHeartbeat || agent.updatedAt || Date.now()),
    toolsUsed: Number(agent.toolsUsed) || 0,
    queueDepth,
  };
}

function normalizeArtifacts(statusData, events) {
  const statusArtifacts = Array.isArray(statusData?.artifacts) ? statusData.artifacts : [];
  const eventArtifacts = (events || [])
    .filter((event) => String(event.type || '').startsWith('artifact.'))
    .map((event, index) => ({
      id: event.id || `evt-art-${index}`,
      title: event.message || event.type,
      type: 'event',
      status: 'updated',
      taskId: event.taskId || null,
      agentId: event.agentId || null,
      path: '',
      content: '',
      updatedAt: event.timestamp,
    }));

  const merged = new Map();
  [...eventArtifacts, ...statusArtifacts].forEach((artifact) => {
    if (!artifact?.id) return;
    merged.set(artifact.id, artifact);
  });
  return Array.from(merged.values()).sort(
    (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
  );
}

function canonicalizeStatus(raw, eventType = '') {
  const type = String(eventType || '').toLowerCase();
  if (!raw && type.startsWith('task.')) {
    if (type.includes('done') || type.includes('completed')) return 'done';
    if (type.includes('block') || type.includes('pause') || type.includes('hold')) return 'blocked';
    if (type.includes('fail') || type.includes('error') || type.includes('cancel')) return 'failed';
    if (type.includes('progress') || type.includes('start') || type.includes('run')) return 'in_progress';
  }

  const normalized = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  const map = {
    todo: 'queued',
    pending: 'queued',
    queue: 'queued',
    queued: 'queued',
    ready: 'queued',
    created: 'queued',
    open: 'queued',
    backlog: 'queued',
    waiting: 'queued',
    inprogress: 'in_progress',
    in_progress: 'in_progress',
    running: 'in_progress',
    active: 'in_progress',
    started: 'in_progress',
    executing: 'in_progress',
    doing: 'in_progress',
    processing: 'in_progress',
    blocked: 'blocked',
    on_hold: 'blocked',
    paused: 'blocked',
    stalled: 'blocked',
    needs_input: 'blocked',
    done: 'done',
    completed: 'done',
    complete: 'done',
    success: 'done',
    succeeded: 'done',
    closed: 'done',
    resolved: 'done',
    failed: 'failed',
    failure: 'failed',
    error: 'failed',
    errored: 'failed',
    canceled: 'failed',
    cancelled: 'failed',
    aborted: 'failed',
  };
  return map[normalized] || (normalized || 'queued');
}

function canonicalizeIde(ide) {
  const normalized = String(ide || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (!normalized) return 'other';
  if (normalized === 'claude') return 'claude_code';
  if (normalized === 'codex') return 'codex';
  if (normalized.startsWith('claude')) return 'claude_code';
  return normalized;
}

function canonicalizeAgentStatus(status) {
  const normalized = String(status || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (!normalized) return 'idle';
  if (['running', 'busy', 'working', 'in_progress', 'active'].includes(normalized)) return 'active';
  if (['blocked', 'stalled', 'error', 'failed'].includes(normalized)) return 'blocked';
  return normalized;
}

function normalizeProgress(progress, status) {
  const numeric = Number(progress);
  if (Number.isFinite(numeric)) {
    if (numeric < 0) return 0;
    if (numeric > 100) return 100;
    return Math.round(numeric);
  }

  const canonicalStatus = canonicalizeStatus(status);
  if (canonicalStatus === 'done') return 100;
  if (canonicalStatus === 'queued') return 0;
  return 0;
}

function getSampleOrchestrationData() {
  const now = Date.now();
  return {
    timestamp: new Date(now).toISOString(),
    orchestration: {
      mode: 'pm/bob',
      uptimeMs: 1000 * 60 * 38,
      queueDepth: 2,
    },
    tasks: [
      {
        id: 'TASK-194',
        title: 'Build orchestration observability UI',
        details: 'Create tabbed PM views, control actions, and dependency map.',
        status: 'in_progress',
        owner: 'agent-coordinator',
        ide: 'codex',
        priority: 'high',
        progress: 62,
        dependsOn: [],
        collaborators: ['agent-worker-2'],
        parallelAgents: 2,
        updatedAt: new Date(now - 40000).toISOString(),
      },
      {
        id: 'TASK-195',
        title: 'Add event API adapter',
        details: 'Expose orchestration status and events endpoints.',
        status: 'done',
        owner: 'agent-worker-2',
        ide: 'claude_code',
        priority: 'medium',
        progress: 100,
        dependsOn: ['TASK-194'],
        collaborators: [],
        parallelAgents: 1,
        updatedAt: new Date(now - 110000).toISOString(),
      },
      {
        id: 'TASK-196',
        title: 'Wire pause/resume controls',
        details: 'Connect controls to runtime operations.',
        status: 'blocked',
        owner: 'agent-worker-3',
        ide: 'codex',
        priority: 'high',
        progress: 25,
        dependsOn: ['TASK-194'],
        blocker: 'Awaiting confirmation for control endpoint contract',
        collaborators: ['agent-worker-4'],
        parallelAgents: 2,
        updatedAt: new Date(now - 150000).toISOString(),
      },
      {
        id: 'TASK-197',
        title: 'Refactor old health widgets',
        details: 'Migrate to new modular cards.',
        status: 'queued',
        owner: 'agent-worker-4',
        ide: 'claude_code',
        priority: 'low',
        progress: 0,
        dependsOn: ['TASK-196'],
        collaborators: [],
        parallelAgents: 1,
        updatedAt: new Date(now - 30000).toISOString(),
      },
    ],
    agents: [
      {
        id: 'agent-coordinator',
        name: 'Coordinator',
        status: 'active',
        currentTask: 'TASK-194',
        lastHeartbeat: new Date(now - 5000).toISOString(),
        toolsUsed: 18,
        queueDepth: 1,
      },
      {
        id: 'agent-worker-2',
        name: 'Worker 2',
        status: 'idle',
        currentTask: null,
        lastHeartbeat: new Date(now - 22000).toISOString(),
        toolsUsed: 9,
        queueDepth: 0,
      },
      {
        id: 'agent-worker-3',
        name: 'Worker 3',
        status: 'blocked',
        currentTask: 'TASK-196',
        lastHeartbeat: new Date(now - 33000).toISOString(),
        toolsUsed: 11,
        queueDepth: 1,
        error: 'control endpoint unavailable',
      },
      {
        id: 'agent-worker-4',
        name: 'Worker 4',
        status: 'idle',
        currentTask: null,
        lastHeartbeat: new Date(now - 28000).toISOString(),
        toolsUsed: 4,
        queueDepth: 0,
      },
    ],
    events: [
      {
        id: 'EVT-1001',
        timestamp: new Date(now - 200000).toISOString(),
        type: 'task.started',
        level: 'info',
        taskId: 'TASK-194',
        agentId: 'agent-coordinator',
        message: 'Task TASK-194 started',
      },
      {
        id: 'EVT-1002',
        timestamp: new Date(now - 160000).toISOString(),
        type: 'agent.spawned',
        level: 'info',
        taskId: 'TASK-195',
        agentId: 'agent-worker-2',
        message: 'Worker 2 assigned for API adapter',
      },
      {
        id: 'EVT-1003',
        timestamp: new Date(now - 120000).toISOString(),
        type: 'task.completed',
        level: 'success',
        taskId: 'TASK-195',
        agentId: 'agent-worker-2',
        message: 'API adapter delivered',
      },
      {
        id: 'EVT-1004',
        timestamp: new Date(now - 90000).toISOString(),
        type: 'task.blocked',
        level: 'warning',
        taskId: 'TASK-196',
        agentId: 'agent-worker-3',
        message: 'Control endpoint contract missing',
      },
      {
        id: 'EVT-1005',
        timestamp: new Date(now - 45000).toISOString(),
        type: 'artifact.updated',
        level: 'info',
        taskId: 'TASK-194',
        agentId: 'agent-coordinator',
        message: 'Dashboard route and components updated',
      },
    ],
    artifacts: [
      {
        id: 'ART-1',
        type: 'diff',
        title: 'Orchestration page + styles',
        taskId: 'TASK-194',
        agentId: 'agent-coordinator',
        status: 'updated',
        updatedAt: new Date(now - 50000).toISOString(),
        path: 'src/pages/Orchestration.jsx',
      },
      {
        id: 'ART-2',
        type: 'command',
        title: 'npm run build',
        taskId: 'TASK-194',
        agentId: 'agent-coordinator',
        status: 'pending',
        updatedAt: new Date(now - 25000).toISOString(),
      },
    ],
  };
}

export default useOrchestrationData;
