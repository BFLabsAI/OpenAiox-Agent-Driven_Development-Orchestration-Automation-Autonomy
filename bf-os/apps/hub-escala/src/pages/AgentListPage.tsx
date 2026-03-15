import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Search, Users, Workflow, Command } from 'lucide-react';
import { agentCatalog, commonFunctions, teamCatalog } from '../data/agentCatalog';

function AgentAccordion({ id, title, subtitle, children }: { id: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <details className="glass-card p-0 overflow-hidden group" open={id === 'falcon' || id === 'dg-cmo' || id === 'aiox-master'}>
      <summary className="list-none cursor-pointer px-5 py-4 flex items-center justify-between hover:bg-white/5 transition-colors">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {subtitle && <p className="text-sm text-slate-300 mt-1">{subtitle}</p>}
        </div>
        <ChevronDown className="w-5 h-5 text-primary-400 transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-white/10 px-5 py-4">{children}</div>
    </details>
  );
}

function AgentListPage() {
  const [query, setQuery] = useState('');

  const filteredAgents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return agentCatalog;
    return agentCatalog.filter((agent) => {
      const hitAgent = agent.id.toLowerCase().includes(q) || agent.name.toLowerCase().includes(q) || agent.title.toLowerCase().includes(q);
      const hitAlias = agent.aliases.some((a) => a.toLowerCase().includes(q));
      const hitCommand = agent.commands.some((c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
      return hitAgent || hitAlias || hitCommand;
    });
  }, [query]);

  return (
    <main className="min-h-screen px-4 py-10 md:py-14">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="glass-panel p-6 md:p-8">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-primary-300 text-sm font-medium tracking-wide uppercase">AIOX Control Center</p>
              <h1 className="text-3xl md:text-4xl font-display mt-2">Agent List and Commands</h1>
              <p className="text-slate-300 mt-3 max-w-3xl">
                Dropdown list for every agent with all commands, plus team workflows and common platform functions.
              </p>
            </div>
            <Link to="/" className="btn-secondary text-sm">
              Back to Home
            </Link>
          </div>

          <div className="mt-6 relative max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search agent, alias, or command..."
              className="w-full pl-9 pr-4 py-3 bg-slate-900/70 border border-white/10 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
            />
          </div>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {filteredAgents.map((agent) => (
              <AgentAccordion key={agent.id} id={agent.id} title={`@${agent.id} (${agent.name})`} subtitle={agent.title}>
                <div className="space-y-3">
                  <div className="text-sm text-slate-300">
                    {agent.aliases.length > 0 ? (
                      <p>
                        Aliases: {agent.aliases.map((a) => `@${a}`).join(', ')}
                      </p>
                    ) : (
                      <p>No aliases</p>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {agent.commands.map((cmd) => (
                      <li key={`${agent.id}-${cmd.name}`} className="bg-slate-900/60 border border-white/10 rounded-lg p-3">
                        <p className="font-mono text-sm text-primary-300">*{cmd.name}</p>
                        <p className="text-sm text-slate-200 mt-1">{cmd.description || 'No description provided'}</p>
                        {cmd.task ? <p className="text-xs text-slate-400 mt-1">task: {cmd.task}</p> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              </AgentAccordion>
            ))}
          </div>

          <aside className="space-y-4">
            <section className="glass-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-primary-300" />
                <h2 className="font-semibold">Team Commands</h2>
              </div>
              <div className="space-y-3 max-h-[420px] overflow-auto pr-1">
                {teamCatalog.map((team) => (
                  <div key={team.id} className="border border-white/10 rounded-lg p-3 bg-slate-900/50">
                    <p className="font-medium text-sm">{team.name}</p>
                    <p className="text-xs text-slate-400 mt-1">{team.description || 'No description'}</p>
                    <p className="text-xs text-slate-300 mt-2">agents: {team.agents.join(', ')}</p>
                    <p className="text-xs text-primary-300 mt-1">workflows: {team.workflows.join(', ')}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Workflow className="w-4 h-4 text-primary-300" />
                <h2 className="font-semibold">Global Functions</h2>
              </div>
              <p className="text-xs text-slate-400 mb-2">Available in all agents</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {commonFunctions.allAgents.map((cmd) => (
                  <span key={cmd} className="font-mono text-xs px-2 py-1 rounded bg-primary-500/20 border border-primary-500/30 text-primary-200">
                    *{cmd}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 mb-2">
                <Command className="w-4 h-4 text-primary-300" />
                <p className="text-xs text-slate-400">Majority functions</p>
              </div>
              <ul className="space-y-1 text-xs">
                {commonFunctions.majority.map((item) => (
                  <li key={item.name} className="text-slate-300">
                    <span className="font-mono text-primary-200">*{item.name}</span> ({item.count}/{agentCatalog.length})
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}

export default AgentListPage;
