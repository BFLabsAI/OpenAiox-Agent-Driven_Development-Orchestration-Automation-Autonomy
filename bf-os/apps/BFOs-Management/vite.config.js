import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { readFile, writeFile, appendFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';

function orchestrationApiPlugin() {
  const controlActions = [];
  const runtimeAgentPrefix = 'agent-runtime-';
  const scaledAgentPrefix = 'agent-scaled-';

  async function readJsonBody(req) {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    if (!raw) return {};
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function canonicalStatus(raw) {
    const value = String(raw || '')
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');
    if (['in_progress', 'running', 'active', 'started'].includes(value)) return 'in_progress';
    if (['done', 'completed', 'success'].includes(value)) return 'done';
    if (['blocked', 'paused', 'stalled'].includes(value)) return 'blocked';
    if (['failed', 'error', 'cancelled', 'canceled'].includes(value)) return 'failed';
    return 'queued';
  }

  function trimText(value, limit = 500) {
    return String(value || '').trim().slice(0, limit);
  }

  function makeEvent(type, message, extra = {}) {
    return {
      id: `ctl-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
      timestamp: nowIso(),
      type,
      level: extra.level || 'info',
      taskId: extra.taskId || null,
      agentId: extra.agentId || null,
      message,
      status: extra.status || null,
      ide: extra.ide || null,
      owner: extra.owner || null,
      priority: extra.priority || null,
      progress: Number.isFinite(extra.progress) ? extra.progress : null,
    };
  }

  async function readStatusFile(statusPath) {
    if (!existsSync(statusPath)) {
      return {
        timestamp: nowIso(),
        mode: 'hybrid',
        queueDepth: 0,
        tasks: [],
        agents: [],
        artifacts: [],
      };
    }
    try {
      const raw = await readFile(statusPath, 'utf8');
      const parsed = JSON.parse(raw);
      return {
        timestamp: parsed?.timestamp || nowIso(),
        mode: parsed?.mode || 'hybrid',
        queueDepth: Number(parsed?.queueDepth || 0),
        tasks: Array.isArray(parsed?.tasks) ? parsed.tasks : [],
        agents: Array.isArray(parsed?.agents) ? parsed.agents : [],
        artifacts: Array.isArray(parsed?.artifacts) ? parsed.artifacts : [],
      };
    } catch {
      return {
        timestamp: nowIso(),
        mode: 'hybrid',
        queueDepth: 0,
        tasks: [],
        agents: [],
        artifacts: [],
      };
    }
  }

  async function persistState(statusPath, eventsPath, status, eventsToAppend) {
    const nextStatus = {
      ...status,
      timestamp: nowIso(),
      queueDepth: (status.tasks || []).filter((task) => ['queued', 'in_progress', 'blocked'].includes(canonicalStatus(task.status))).length,
    };
    await writeFile(statusPath, JSON.stringify(nextStatus, null, 2), 'utf8');
    if (eventsToAppend.length > 0) {
      const payload = eventsToAppend.map((item) => JSON.stringify(item)).join('\n') + '\n';
      await appendFile(eventsPath, payload, 'utf8');
    }
    return nextStatus;
  }

  function selectTask(status, taskId) {
    if (taskId) return status.tasks.find((task) => task.id === taskId) || null;
    return status.tasks.find((task) => canonicalStatus(task.status) === 'in_progress') || status.tasks[0] || null;
  }

  function ensureAgent(status, agentId, fallbackIde = 'codex') {
    if (!agentId) return null;
    let agent = status.agents.find((item) => item.id === agentId);
    if (!agent) {
      agent = {
        id: agentId,
        name: agentId,
        status: 'active',
        currentTask: null,
        lastHeartbeat: nowIso(),
        toolsUsed: 0,
        queueDepth: 0,
        ide: fallbackIde,
      };
      status.agents.push(agent);
    }
    return agent;
  }

  function applyControlAction(status, action, payload = {}) {
    const updates = [];
    const tasks = status.tasks || [];
    const agents = status.agents || [];
    const artifacts = status.artifacts || [];
    const now = nowIso();

    if (action === 'pause_all_agents') {
      tasks.forEach((task) => {
        if (canonicalStatus(task.status) === 'in_progress') {
          task.status = 'blocked';
          task.blocker = 'Paused by operator action';
          task.updatedAt = now;
          updates.push(
            makeEvent('task.blocked', `Task ${task.id} paused`, {
              level: 'warning',
              taskId: task.id,
              agentId: task.owner,
              status: 'blocked',
              owner: task.owner,
              ide: task.ide,
              progress: task.progress,
            })
          );
        }
      });
      agents.forEach((agent) => {
        if (String(agent.id || '').startsWith(runtimeAgentPrefix)) return;
        agent.status = 'paused';
        agent.lastHeartbeat = now;
      });
      updates.push(makeEvent('control.pause_all_agents', 'Operator paused all controllable agents'));
      return updates;
    }

    if (action === 'resume_agents') {
      agents.forEach((agent) => {
        if (String(agent.id || '').startsWith(runtimeAgentPrefix)) return;
        agent.status = 'active';
        agent.lastHeartbeat = now;
      });
      tasks.forEach((task) => {
        if (canonicalStatus(task.status) === 'blocked' && task.blocker === 'Paused by operator action') {
          task.status = 'queued';
          task.blocker = '';
          task.updatedAt = now;
          updates.push(
            makeEvent('task.queued', `Task ${task.id} resumed`, {
              taskId: task.id,
              agentId: task.owner,
              status: 'queued',
              owner: task.owner,
              ide: task.ide,
              progress: task.progress,
            })
          );
        }
      });
      updates.push(makeEvent('control.resume_agents', 'Operator resumed controllable agents'));
      return updates;
    }

    if (action === 'retry_blocked_tasks') {
      let retried = 0;
      tasks.forEach((task) => {
        if (canonicalStatus(task.status) === 'blocked') {
          task.status = 'queued';
          task.blocker = '';
          task.updatedAt = now;
          retried += 1;
          updates.push(
            makeEvent('task.queued', `Task ${task.id} moved to queued`, {
              taskId: task.id,
              agentId: task.owner,
              status: 'queued',
              owner: task.owner,
              ide: task.ide,
              progress: task.progress,
            })
          );
        }
      });
      updates.push(makeEvent('control.retry_blocked_tasks', `Retried ${retried} blocked task(s)`));
      return updates;
    }

    if (action === 'cancel_task') {
      const target = selectTask(status, payload.taskId);
      if (!target) {
        updates.push(makeEvent('control.cancel_task', 'No task available to cancel', { level: 'warning' }));
        return updates;
      }
      target.status = 'failed';
      target.blocker = 'Cancelled by operator';
      target.updatedAt = now;
      target.progress = Number.isFinite(target.progress) ? target.progress : 0;
      updates.push(
        makeEvent('task.failed', `Task ${target.id} cancelled`, {
          level: 'warning',
          taskId: target.id,
          agentId: target.owner,
          status: 'failed',
          owner: target.owner,
          ide: target.ide,
          progress: target.progress,
        })
      );
      return updates;
    }

    if (action === 'reassign_task') {
      const target = selectTask(status, payload.taskId);
      if (!target) {
        updates.push(makeEvent('control.reassign_task', 'No task available to reassign', { level: 'warning' }));
        return updates;
      }
      const candidates = agents.filter((agent) => agent.id && agent.id !== target.owner);
      const nextOwner = payload.newOwner || candidates[0]?.id || target.owner;
      ensureAgent(status, nextOwner, target.ide || 'codex');
      target.owner = nextOwner;
      target.status = canonicalStatus(target.status) === 'done' ? 'queued' : target.status;
      target.updatedAt = now;
      updates.push(
        makeEvent('task.updated', `Task ${target.id} reassigned to ${nextOwner}`, {
          taskId: target.id,
          agentId: nextOwner,
          status: target.status,
          owner: nextOwner,
          ide: target.ide,
          progress: target.progress,
        })
      );
      return updates;
    }

    if (action === 'trigger_snapshot') {
      const artifact = {
        id: `ART-SNAPSHOT-${Date.now()}`,
        title: 'Manual orchestration snapshot',
        type: 'snapshot',
        status: 'updated',
        taskId: null,
        agentId: null,
        path: '.aiox/dashboard/bob-status.json',
        content: `Snapshot captured at ${now}`,
        updatedAt: now,
      };
      artifacts.unshift(artifact);
      status.artifacts = artifacts.slice(0, 500);
      updates.push(makeEvent('artifact.created', 'Manual snapshot artifact created'));
      return updates;
    }

    if (action === 'scale_agents') {
      const targetCount = Math.max(1, Number(payload.count) || 1);
      const fixedAgents = agents.filter((agent) => !String(agent.id || '').startsWith(scaledAgentPrefix));
      const scaled = [];
      for (let i = 1; i <= targetCount; i += 1) {
        scaled.push({
          id: `${scaledAgentPrefix}${i}`,
          name: `scaled-${i}`,
          status: 'active',
          currentTask: null,
          lastHeartbeat: now,
          toolsUsed: 0,
          queueDepth: 0,
          ide: i % 2 === 0 ? 'claude_code' : 'codex',
        });
      }
      status.agents = [...fixedAgents, ...scaled];
      updates.push(makeEvent('agents.scaled', `Agent pool scaled to ${status.agents.length}`));
      return updates;
    }

    if (action === 'force_pause_task') {
      const target = selectTask(status, payload.taskId);
      if (!target) {
        updates.push(makeEvent('control.force_pause_task', 'No task available to force pause', { level: 'warning' }));
        return updates;
      }
      target.status = 'blocked';
      target.blocker = 'Force-paused by operator';
      target.updatedAt = now;
      updates.push(
        makeEvent('task.blocked', `Task ${target.id} force-paused`, {
          level: 'warning',
          taskId: target.id,
          agentId: target.owner,
          status: 'blocked',
          owner: target.owner,
          ide: target.ide,
          progress: target.progress,
        })
      );
      return updates;
    }

    if (action === 'create_task') {
      const taskId = trimText(payload.id, 120) || `TASK-${Math.floor(100 + Math.random() * 900)}`;
      const owner = trimText(payload.owner, 120) || agents[0]?.id || 'unassigned';
      const ide = trimText(payload.ide, 40) || 'codex';
      ensureAgent(status, owner, ide);
      const task = {
        id: taskId,
        title: trimText(payload.title, 140) || taskId,
        details: trimText(payload.details, 800),
        status: canonicalStatus(payload.status || 'queued'),
        owner,
        ide,
        priority: trimText(payload.priority, 40) || 'medium',
        progress: 0,
        dependsOn: Array.isArray(payload.dependencies) ? payload.dependencies.slice(0, 20) : [],
        updatedAt: now,
      };
      status.tasks.unshift(task);
      status.tasks = status.tasks.slice(0, 800);
      updates.push(
        makeEvent('task.created', `Task ${task.id} created`, {
          taskId: task.id,
          agentId: owner,
          status: task.status,
          owner,
          ide,
          priority: task.priority,
          progress: 0,
        })
      );
      return updates;
    }

    if (action === 'attach_artifact') {
      const artifact = {
        id: `ART-${Date.now()}`,
        title: trimText(payload.title, 160) || 'Manual artifact',
        type: trimText(payload.type, 40) || 'note',
        status: trimText(payload.status, 40) || 'updated',
        taskId: trimText(payload.taskId, 160) || null,
        agentId: trimText(payload.agentId, 160) || null,
        path: trimText(payload.path, 260),
        content: trimText(payload.content, 4000),
        updatedAt: now,
      };
      artifacts.unshift(artifact);
      status.artifacts = artifacts.slice(0, 500);
      updates.push(
        makeEvent('artifact.created', `Artifact added: ${artifact.title}`, {
          taskId: artifact.taskId,
          agentId: artifact.agentId,
        })
      );
      return updates;
    }

    updates.push(makeEvent('control.unknown', `Unknown action: ${action}`, { level: 'warning' }));
    return updates;
  }

  return {
    name: 'orchestration-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0];
        if (!pathname.startsWith('/api/orchestration/')) {
          return next();
        }

        // apps/BFOs-Management -> repo root is two levels up.
        const projectRoot = path.resolve(__dirname, '../../');
        const dashboardDir = path.join(projectRoot, '.aiox', 'dashboard');
        const statusPath = path.join(dashboardDir, 'bob-status.json');
        const eventsPath = path.join(dashboardDir, 'events.jsonl');

        res.setHeader('Content-Type', 'application/json');

        try {
          await mkdir(dashboardDir, { recursive: true });

          if (pathname === '/api/orchestration/control' && req.method === 'POST') {
            const body = await readJsonBody(req);
            const status = await readStatusFile(statusPath);
            const item = {
              id: `ctl-${Date.now()}`,
              timestamp: nowIso(),
              action: body.action || 'unknown',
              payload: body.payload || {},
            };
            const actionEvents = applyControlAction(status, item.action, item.payload);
            const nextStatus = await persistState(statusPath, eventsPath, status, actionEvents);
            controlActions.unshift(item);
            controlActions.splice(20);
            res.end(
              JSON.stringify({
                ok: true,
                message: 'action applied',
                action: item,
                effects: actionEvents.length,
                queueDepth: nextStatus.queueDepth,
                recent: controlActions,
              })
            );
            return;
          }

          if (pathname === '/api/orchestration/status') {
            if (!existsSync(statusPath)) {
              res.statusCode = 404;
              res.end(JSON.stringify({ error: 'status file not found' }));
              return;
            }

            const statusRaw = await readFile(statusPath, 'utf8');
            res.end(statusRaw);
            return;
          }

          if (pathname === '/api/orchestration/events') {
            if (!existsSync(eventsPath)) {
              res.statusCode = 404;
              res.end(JSON.stringify({ error: 'events file not found' }));
              return;
            }

            const raw = await readFile(eventsPath, 'utf8');
            const events = raw
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line) => {
                try {
                  return JSON.parse(line);
                } catch {
                  return null;
                }
              })
              .filter(Boolean);

            res.end(JSON.stringify(events));
            return;
          }

          res.statusCode = 404;
          res.end(JSON.stringify({ error: 'unknown orchestration endpoint' }));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), orchestrationApiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@pages': path.resolve(__dirname, './src/pages'),
    },
  },
  server: {
    port: 5179,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
