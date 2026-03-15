import { useMemo, useState } from 'react'
import { ChevronDown, Search, Users, Workflow, Command } from 'lucide-react'
import { motion } from 'framer-motion'
import { agentCatalog, commonFunctions, teamCatalog } from '../data/agentCatalog'

function AgentAccordion({ id, title, subtitle, children }: { id: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <details className="bg-zinc-900/80 border border-zinc-700/50 rounded-xl overflow-hidden group" open={id === 'falcon' || id === 'dg-cmo' || id === 'aiox-master'}>
      <summary className="list-none cursor-pointer px-5 py-4 flex items-center justify-between hover:bg-white/5 transition-colors">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {subtitle && <p className="text-sm text-zinc-400 mt-1">{subtitle}</p>}
        </div>
        <ChevronDown className="w-5 h-5 text-violet-400 transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-zinc-700/50 px-5 py-4">{children}</div>
    </details>
  )
}

export default function AgentListPage() {
  const [query, setQuery] = useState('')

  const filteredAgents = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return agentCatalog
    return agentCatalog.filter((agent) => {
      const hitAgent = agent.id.toLowerCase().includes(q) || agent.name.toLowerCase().includes(q) || agent.title.toLowerCase().includes(q)
      const hitAlias = agent.aliases.some((a) => a.toLowerCase().includes(q))
      const hitCommand = agent.commands.some((c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))
      return hitAgent || hitAlias || hitCommand
    })
  }, [query])

  return (
    <main className="max-w-7xl mx-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Search Header */}
        <div className="bg-zinc-900/80 border border-zinc-700/50 rounded-xl p-6">
          <p className="text-violet-400 text-sm font-medium tracking-wide uppercase">AIOX Control Center</p>
          <h2 className="text-2xl font-bold mt-2">Lista de Agentes e Comandos</h2>
          <p className="text-zinc-400 mt-2">
            Clique em cada agente para ver seus comandos. Use a busca para filtrar.
          </p>

          <div className="mt-4 relative max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar agente, alias, ou comando..."
              className="w-full pl-9 pr-4 py-3 bg-zinc-950 border border-zinc-700 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Agents List */}
          <div className="lg:col-span-2 space-y-4">
            {filteredAgents.map((agent) => (
              <AgentAccordion key={agent.id} id={agent.id} title={`@${agent.id} (${agent.name})`} subtitle={agent.title}>
                <div className="space-y-3">
                  <div className="text-sm text-zinc-400">
                    {agent.aliases.length > 0 ? (
                      <p>Aliases: {agent.aliases.map((a) => `@${a}`).join(', ')}</p>
                    ) : (
                      <p>Sem aliases</p>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {agent.commands.map((cmd) => (
                      <li key={`${agent.id}-${cmd.name}`} className="bg-zinc-950 border border-zinc-700/50 rounded-lg p-3">
                        <p className="font-mono text-sm text-violet-400">*{cmd.name}</p>
                        <p className="text-sm text-zinc-300 mt-1">{cmd.description || 'Sem descrição'}</p>
                        {cmd.task ? <p className="text-xs text-zinc-500 mt-1">task: {cmd.task}</p> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              </AgentAccordion>
            ))}
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            {/* Teams */}
            <section className="bg-zinc-900/80 border border-zinc-700/50 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-violet-400" />
                <h3 className="font-semibold">Comandos de Equipe</h3>
              </div>
              <div className="space-y-3 max-h-[420px] overflow-auto pr-1">
                {teamCatalog.map((team) => (
                  <div key={team.id} className="border border-zinc-700/50 rounded-lg p-3 bg-zinc-950/50">
                    <p className="font-medium text-sm">{team.name}</p>
                    <p className="text-xs text-zinc-500 mt-1">{team.description || 'Sem descrição'}</p>
                    <p className="text-xs text-zinc-400 mt-2">agents: {team.agents.slice(0, 3).join(', ')}{team.agents.length > 3 ? '...' : ''}</p>
                    <p className="text-xs text-violet-400 mt-1">workflows: {team.workflows.length}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Global Functions */}
            <section className="bg-zinc-900/80 border border-zinc-700/50 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Workflow className="w-4 h-4 text-violet-400" />
                <h3 className="font-semibold">Funções Globais</h3>
              </div>
              <p className="text-xs text-zinc-500 mb-2">Disponíveis em todos os agentes</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {commonFunctions.allAgents.map((cmd) => (
                  <span key={cmd} className="font-mono text-xs px-2 py-1 rounded bg-violet-500/20 border border-violet-500/30 text-violet-300">
                    *{cmd}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 mb-2">
                <Command className="w-4 h-4 text-violet-400" />
                <p className="text-xs text-zinc-500">Funções majoritárias</p>
              </div>
              <ul className="space-y-1 text-xs">
                {commonFunctions.majority.map((item) => (
                  <li key={item.name} className="text-zinc-400">
                    <span className="font-mono text-violet-300">*{item.name}</span> ({item.count}/{agentCatalog.length})
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </motion.div>
    </main>
  )
}
