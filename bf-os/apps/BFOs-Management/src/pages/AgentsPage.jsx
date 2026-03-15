import React, { useState, useMemo } from 'react';
import { ChevronDown, Search, Users, Workflow, Command, Crown, Code, Package, Megaphone, Settings, List, Network } from 'lucide-react';
import { ReactFlow, Background, Controls, BackgroundVariant, MarkerType, Handle, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { agentCatalog, teamCatalog, commonFunctions } from '../data/agentCatalog';
import './AgentsPage.css';

// Agent groupings
const AGENT_GROUPS = [
  {
    id: 'executive',
    name: 'Executive & Strategy',
    icon: Crown,
    color: '#f59e0b',
    agents: ['falcon', 'aiox-master', 'dg-cmo']
  },
  {
    id: 'development',
    name: 'Development & Engineering',
    icon: Code,
    color: '#22c55e',
    agents: ['dev', 'devops', 'architect', 'data-engineer', 'qa']
  },
  {
    id: 'product',
    name: 'Product & Design',
    icon: Package,
    color: '#8b5cf6',
    agents: ['pm', 'po', 'sm', 'analyst', 'ux-design-expert']
  },
  {
    id: 'marketing',
    name: 'Marketing & Growth',
    icon: Megaphone,
    color: '#3b82f6',
    agents: [
      'revops-strategist',
      'paid-media-lead',
      'crm-lifecycle-lead',
      'sales-qualification-lead',
      'founder-growth-lead',
      'copy-chief',
      'ux-conversion-lead',
      'marketing-ops-planner',
      'analytics-dashboard-lead'
    ]
  },
  {
    id: 'specialized',
    name: 'Specialized Tools',
    icon: Settings,
    color: '#64748b',
    agents: ['squad-creator']
  }
];

function AgentAccordion({ id, title, subtitle, children, defaultOpen = false }) {
  return (
    <details className="agent-accordion" open={defaultOpen}>
      <summary className="agent-accordion__header">
        <div>
          <h3 className="agent-accordion__title">{title}</h3>
          {subtitle && <p className="agent-accordion__subtitle">{subtitle}</p>}
        </div>
        <ChevronDown size={20} className="agent-accordion__icon" />
      </summary>
      <div className="agent-accordion__content">
        {children}
      </div>
    </details>
  );
}

function GroupHeader({ group, agentCount }) {
  const Icon = group.icon;
  return (
    <div className="agent-group-header" style={{ '--group-color': group.color }}>
      <div className="agent-group-header__icon">
        <Icon size={18} />
      </div>
      <h2 className="agent-group-header__title">{group.name}</h2>
      <span className="agent-group-header__count">{agentCount} agents</span>
    </div>
  );
}

function OrgNode({ data }) {
  return (
    <div
      className={`org-flow-node org-flow-node--${data.kind}`}
      style={{
        '--node-color': data.color || '#8b5cf6',
        '--node-bg': data.bg || 'rgba(17, 24, 39, 1)',
      }}
    >
      {(data.kind === 'executive' || data.kind === 'team' || data.kind === 'team-consult' || data.kind === 'member') && (
        <Handle
          type="target"
          position={Position.Top}
          id="t"
          className="org-flow-node__handle"
        />
      )}
      {data.kind === 'team-consult' && (
        <Handle
          type="target"
          position={Position.Left}
          id="l"
          className="org-flow-node__handle"
        />
      )}
      <p className="org-flow-node__title">{data.title}</p>
      {data.subtitle && <p className="org-flow-node__subtitle">{data.subtitle}</p>}
      {Array.isArray(data.lines) && data.lines.length > 0 && (
        <ul className="org-flow-node__lines">
          {data.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {(data.kind === 'ceo' || data.kind === 'executive' || data.kind === 'team' || data.kind === 'member') && (
        <Handle
          type="source"
          position={Position.Bottom}
          id="b"
          className="org-flow-node__handle"
        />
      )}
      {data.kind === 'ceo' && (
        <Handle
          type="source"
          position={Position.Right}
          id="r"
          className="org-flow-node__handle"
        />
      )}
    </div>
  );
}

const nodeTypes = { orgNode: OrgNode };

function buildOrgChartData(query) {
  const q = query.trim().toLowerCase();
  const centerX = 760;
  const yTop = 20;
  const yMid = 170;
  const yBottom = 330;
  const yMembers = 420;
  const teamGap = 360;
  const execGap = 320;

  const executiveGroup = AGENT_GROUPS.find((group) => group.id === 'executive');
  const ceoAgent =
    agentCatalog.find((agent) => agent.id === 'falcon') ||
    (executiveGroup?.agents || []).map((id) => agentCatalog.find((agent) => agent.id === id)).filter(Boolean)[0];

  const executiveAgents = (executiveGroup?.agents || [])
    .filter((id) => id !== ceoAgent?.id)
    .map((id) => agentCatalog.find((agent) => agent.id === id))
    .filter(Boolean);

  const teamGroups = AGENT_GROUPS
    .filter((group) => group.id !== 'executive')
    .filter((group) => {
      if (!q) return true;
      const hitTeam = group.name.toLowerCase().includes(q);
      const hitAgent = group.agents.some((id) => {
        const agent = agentCatalog.find((item) => item.id === id);
        if (!agent) return false;
        return (
          agent.id.toLowerCase().includes(q) ||
          agent.name.toLowerCase().includes(q) ||
          agent.title.toLowerCase().includes(q) ||
          agent.aliases.some((alias) => alias.toLowerCase().includes(q))
        );
      });
      return hitTeam || hitAgent;
    });

  const nodes = [];
  const edges = [];

  nodes.push({
    id: 'ceo',
    type: 'orgNode',
    position: { x: centerX - 120, y: yTop },
    data: {
      kind: 'ceo',
      title: ceoAgent ? `${ceoAgent.name} (@${ceoAgent.id})` : 'CEO',
      subtitle: ceoAgent?.title || 'Chief Executive Officer',
      color: '#47a39c',
      bg: '#4ea39a',
    },
    draggable: false,
    selectable: false,
  });

  const visibleExecutives = executiveAgents.length > 0
    ? executiveAgents
    : [{ id: 'exec-placeholder', name: 'Executive', title: 'Leadership' }];
  const execStartX = centerX - ((visibleExecutives.length - 1) * execGap) / 2;

  visibleExecutives.forEach((executive, index) => {
    const execNodeId = `exec-${executive.id}`;
    nodes.push({
      id: execNodeId,
      type: 'orgNode',
      position: { x: execStartX + index * execGap - 130, y: yMid },
      data: {
        kind: 'executive',
        title: `${executive.name} (@${executive.id})`,
        subtitle: executive.title,
        color: '#6563c7',
        bg: '#6867cb',
      },
      draggable: false,
      selectable: false,
    });

    edges.push({
      id: `e-ceo-${execNodeId}`,
      source: 'ceo',
      target: execNodeId,
      sourceHandle: 'b',
      targetHandle: 't',
      type: 'smoothstep',
      markerEnd: { type: MarkerType.ArrowClosed, color: '#b8c0cc' },
      style: { stroke: '#b8c0cc', strokeWidth: 2 },
    });
  });

  const visibleTeams = teamGroups.length > 0
    ? teamGroups
    : [{ id: 'none', name: 'No Teams Match Search', color: '#64748b', agents: [] }];
  const specializedTeam = visibleTeams.find((team) => team.id === 'specialized') || null;
  const coreTeams = visibleTeams.filter((team) => team.id !== 'specialized');
  const laidOutCoreTeams = coreTeams.length > 0 ? coreTeams : visibleTeams;
  const startX = centerX - ((laidOutCoreTeams.length - 1) * teamGap) / 2;

  const managerByTeam = {
    development: 'exec-aiox-master',
    product: 'exec-aiox-master',
    marketing: 'exec-dg-cmo',
    specialized: 'ceo',
  };

  laidOutCoreTeams.forEach((team, index) => {
    const agentCount = team.agents.length;
    const leadId = team.agents[0];
    const lead = leadId ? agentCatalog.find((agent) => agent.id === leadId) : null;
    const teamNodeId = `team-${team.id}`;
    const teamCenterX = startX + index * teamGap;
    const members = team.agents
      .map((id) => agentCatalog.find((agent) => agent.id === id))
      .filter(Boolean)
      .slice(0, 50);
    const teamColor = team.color || '#58657a';

    nodes.push({
      id: teamNodeId,
      type: 'orgNode',
      position: { x: teamCenterX - 140, y: yBottom },
      data: {
        kind: 'team',
        title: team.name,
        subtitle: lead ? `${agentCount} agents · lead @${lead.id}` : `${agentCount} agents`,
        color: teamColor,
        bg: '#4f5a6b',
      },
      draggable: false,
      selectable: false,
    });

    const sourceExecutiveNodeId = managerByTeam[team.id] || (
      visibleExecutives.length === 1
        ? `exec-${visibleExecutives[0].id}`
        : `exec-${visibleExecutives[index % visibleExecutives.length].id}`
    );

    edges.push({
      id: `e-${sourceExecutiveNodeId}-${teamNodeId}`,
      source: sourceExecutiveNodeId,
      target: teamNodeId,
      sourceHandle: 'b',
      targetHandle: 't',
      type: 'step',
      markerEnd: { type: MarkerType.ArrowClosed, color: '#b8c0cc' },
      style: { stroke: '#b8c0cc', strokeWidth: 2 },
    });

    const memberRowGap = 76;
    const memberX = teamCenterX - 80;

    members.forEach((member, memberIndex) => {
      const memberNodeId = `member-${team.id}-${member.id}`;
      nodes.push({
        id: memberNodeId,
        type: 'orgNode',
        position: {
          x: memberX,
          y: yMembers + memberIndex * memberRowGap,
        },
        data: {
          kind: 'member',
          title: member.name,
          subtitle: `@${member.id}`,
          color: '#9aa3b2',
          bg: '#a3adbc',
        },
        draggable: false,
        selectable: false,
      });

      const previousNodeId = memberIndex === 0 ? teamNodeId : `member-${team.id}-${members[memberIndex - 1].id}`;
      const previousNodeHandle = memberIndex === 0 ? 'b' : 'b';

      edges.push({
        id: `e-${previousNodeId}-${memberNodeId}`,
        source: previousNodeId,
        target: memberNodeId,
        sourceHandle: previousNodeHandle,
        targetHandle: 't',
        type: 'step',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#c5ccd6' },
        style: { stroke: '#c5ccd6', strokeWidth: 1.8 },
      });
    });
  });

  if (specializedTeam) {
    const teamNodeId = `team-${specializedTeam.id}`;
    const agentCount = specializedTeam.agents.length;
    const leadId = specializedTeam.agents[0];
    const lead = leadId ? agentCatalog.find((agent) => agent.id === leadId) : null;
    const memberLabels = specializedTeam.agents
      .map((id) => agentCatalog.find((agent) => agent.id === id))
      .filter(Boolean)
      .slice(0, 6)
      .map((agent) => `@${agent.id} · ${agent.name}`);
    const hiddenMembers = Math.max(0, specializedTeam.agents.length - memberLabels.length);
    if (hiddenMembers > 0) memberLabels.push(`+${hiddenMembers} more`);

    const specialistX = centerX + 360;
    const specialistY = yTop + 6;
    nodes.push({
      id: teamNodeId,
      type: 'orgNode',
      position: { x: specialistX - 140, y: specialistY },
      data: {
        kind: 'team-consult',
        title: specializedTeam.name,
        subtitle: lead ? `${agentCount} agents · lead @${lead.id}` : `${agentCount} agents`,
        lines: memberLabels,
        color: specializedTeam.color || '#7f8a9a',
        bg: '#7f8a9a',
      },
      draggable: false,
      selectable: false,
    });

    edges.push({
      id: `e-consult-ceo-${teamNodeId}`,
      source: 'ceo',
      target: teamNodeId,
      sourceHandle: 'r',
      targetHandle: 'l',
      type: 'step',
      markerEnd: { type: MarkerType.ArrowClosed, color: '#b8c0cc' },
      style: {
        stroke: '#b8c0cc',
        strokeWidth: 2,
        strokeDasharray: '7 6',
        opacity: 0.9,
      },
    });

    const consultSources = ['exec-aiox-master', 'exec-dg-cmo'];
    consultSources.forEach((sourceId) => {
      if (!nodes.find((node) => node.id === sourceId)) return;
      edges.push({
        id: `e-consult-${sourceId}-${teamNodeId}`,
        source: sourceId,
        target: teamNodeId,
        sourceHandle: 'b',
        targetHandle: 'l',
        type: 'step',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#b8c0cc' },
        style: {
          stroke: '#b8c0cc',
          strokeWidth: 1.8,
          strokeDasharray: '6 6',
          opacity: 0.85,
        },
      });
    });
  }

  return { nodes, edges };
}

function hexToRgba(hex, alpha) {
  const value = String(hex || '').replace('#', '');
  const normalized = value.length === 3
    ? value.split('').map((ch) => `${ch}${ch}`).join('')
    : value;
  const num = Number.parseInt(normalized, 16);
  if (!Number.isFinite(num)) return `rgba(37, 99, 235, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Vertical org chart: CEO -> Executive -> Teams -> Members
function HierarchyView({ query }) {
  const { nodes, edges } = useMemo(() => buildOrgChartData(query), [query]);

  return (
    <div className="organogram">
      <div className="organogram__header">
        <Network size={20} />
        <h2>Company Hierarchy Diagram</h2>
        <span className="organogram__hint">Vertical org chart: CEO / Executive / Teams / Members</span>
      </div>
      <div className="organogram__diagram">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.03 }}
          minZoom={0.2}
          maxZoom={1}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnDrag={true}
          zoomOnScroll={true}
          zoomOnPinch={true}
          zoomOnDoubleClick={false}
          preventScrolling={false}
          proOptions={{ hideAttribution: true }}
          attributionPosition="bottom-left"
        >
          <Background variant={BackgroundVariant.Lines} gap={28} size={1} color="#e5e7eb" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}

// ListView Component
function ListView({ query }) {
  const filteredAgents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return agentCatalog;
    return agentCatalog.filter((agent) => {
      const hitAgent = agent.id.toLowerCase().includes(q) ||
        agent.name.toLowerCase().includes(q) ||
        agent.title.toLowerCase().includes(q);
      const hitAlias = agent.aliases.some((a) => a.toLowerCase().includes(q));
      const hitCommand = agent.commands.some(
        (c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
      );
      return hitAgent || hitAlias || hitCommand;
    });
  }, [query]);

  const groupedAgents = useMemo(() => {
    const groups = {};
    const filteredIds = new Set(filteredAgents.map(a => a.id));

    AGENT_GROUPS.forEach(group => {
      const agentsInGroup = group.agents
        .filter(id => filteredIds.has(id))
        .map(id => agentCatalog.find(a => a.id === id))
        .filter(Boolean);

      if (agentsInGroup.length > 0) {
        groups[group.id] = {
          group,
          agents: agentsInGroup
        };
      }
    });

    return groups;
  }, [filteredAgents]);

  return (
    <div className="agents-page__list">
      {Object.values(groupedAgents).map(({ group, agents }) => (
        <div key={group.id} className="agent-group">
          <GroupHeader group={group} agentCount={agents.length} />
          <div className="agent-group__agents">
            {agents.map((agent) => (
              <AgentAccordion
                key={agent.id}
                id={agent.id}
                title={`@${agent.id} (${agent.name})`}
                subtitle={agent.title}
                defaultOpen={agent.id === 'falcon' || agent.id === 'dg-cmo' || agent.id === 'aiox-master'}
              >
                <div className="agent-details">
                  <p className="agent-details__aliases">
                    {agent.aliases.length > 0
                      ? `Aliases: ${agent.aliases.map((a) => `@${a}`).join(', ')}`
                      : 'Sem aliases'}
                  </p>
                  <ul className="agent-details__commands">
                    {agent.commands.map((cmd) => (
                      <li key={`${agent.id}-${cmd.name}`} className="command-item">
                        <p className="command-item__name">*{cmd.name}</p>
                        <p className="command-item__desc">{cmd.description || 'Sem descrição'}</p>
                        {cmd.task && <p className="command-item__task">task: {cmd.task}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              </AgentAccordion>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function AgentsPage() {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('list');

  return (
    <div className="agents-page">
      <div className="agents-page__header">
        <p className="agents-page__label">AIOX Control Center</p>
        <h1 className="agents-page__title">Agentes e Comandos</h1>
        <p className="agents-page__subtitle">
          Clique em cada agente para ver seus comandos. Use a busca para filtrar.
        </p>

        <div className="agents-page__search">
          <Search size={16} className="agents-page__search-icon" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar agente, alias, ou comando..."
            className="agents-page__search-input"
          />
        </div>

        <div className="agents-page__tabs">
          <button
            className={`agents-page__tab ${activeTab === 'list' ? 'agents-page__tab--active' : ''}`}
            onClick={() => setActiveTab('list')}
          >
            <List size={16} />
            Lista
          </button>
          <button
            className={`agents-page__tab ${activeTab === 'organogram' ? 'agents-page__tab--active' : ''}`}
            onClick={() => setActiveTab('organogram')}
          >
            <Network size={16} />
            Organogram
          </button>
        </div>
      </div>

      <div className="agents-page__grid">
        {activeTab === 'list' ? (
          <>
            <ListView query={query} />

            <aside className="agents-page__sidebar">
              <section className="sidebar-card">
                <div className="sidebar-card__header">
                  <Users size={16} />
                  <h3>Comandos de Equipe</h3>
                </div>
                <div className="sidebar-card__content">
                  {teamCatalog.map((team) => (
                    <div key={team.id} className="team-item">
                      <p className="team-item__name">{team.name}</p>
                      <p className="team-item__desc">{team.description || 'Sem descrição'}</p>
                      <p className="team-item__agents">
                        agents: {team.agents.slice(0, 3).join(', ')}{team.agents.length > 3 ? '...' : ''}
                      </p>
                      <p className="team-item__workflows">workflows: {team.workflows.length}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="sidebar-card">
                <div className="sidebar-card__header">
                  <Workflow size={16} />
                  <h3>Funções Globais</h3>
                </div>
                <p className="sidebar-card__subtitle">Disponíveis em todos os agentes</p>
                <div className="global-functions">
                  {commonFunctions.allAgents.map((cmd) => (
                    <span key={cmd} className="global-functions__tag">*{cmd}</span>
                  ))}
                </div>

                <div className="sidebar-card__header" style={{ marginTop: 'var(--spacing-md)' }}>
                  <Command size={16} />
                  <p className="sidebar-card__subtitle">Funções majoritárias</p>
                </div>
                <ul className="majority-functions">
                  {commonFunctions.majority.map((item) => (
                    <li key={item.name}>
                      <span className="majority-functions__name">*{item.name}</span>
                      <span className="majority-functions__count">({item.count}/{agentCatalog.length})</span>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          </>
        ) : (
          <HierarchyView query={query} />
        )}
      </div>
    </div>
  );
}

export default AgentsPage;
