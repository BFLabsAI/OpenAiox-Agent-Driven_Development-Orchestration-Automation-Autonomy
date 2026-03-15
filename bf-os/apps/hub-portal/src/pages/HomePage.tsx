import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Rocket,
  Target,
  Link2,
  BarChart3,
  Heart,
  ExternalLink,
  Play
} from 'lucide-react'

// App configuration
const APPS = [
  {
    id: 'hub-escala',
    name: 'Hub Escala Comercial',
    description: 'Sistema de gestão e escalabilidade comercial',
    port: 5174,
    icon: Rocket,
    color: 'from-violet-500 to-purple-600',
    status: 'active'
  },
  {
    id: 'funil-diagnostico',
    name: 'Funil Diagnóstico',
    description: 'Diagnóstico e análise de funis de vendas',
    port: 5175,
    icon: Target,
    color: 'from-blue-500 to-cyan-600',
    status: 'active'
  },
  {
    id: 'funil-diagnostico-v2',
    name: 'Funil Diagnóstico v2 SMB',
    description: 'Versão 2 do diagnóstico para pequenas empresas',
    port: 5176,
    icon: Target,
    color: 'from-emerald-500 to-teal-600',
    status: 'active'
  },
  {
    id: 'link-in-bio',
    name: 'Link in Bio',
    description: 'Página de links personalizada',
    port: 5177,
    icon: Link2,
    color: 'from-pink-500 to-rose-600',
    status: 'active'
  },
  {
    id: 'lp-funil-diagnostico',
    name: 'LP Funil Diagnóstico',
    description: 'Landing page do funil de diagnóstico',
    port: 5178,
    icon: BarChart3,
    color: 'from-orange-500 to-amber-600',
    status: 'active'
  },
  {
    id: 'health-dashboard',
    name: 'Health Dashboard',
    description: 'Monitoramento e saúde do sistema',
    port: 5179,
    icon: Heart,
    color: 'from-red-500 to-pink-600',
    status: 'active'
  }
]

function AppCard({ app, index }: { app: typeof APPS[0]; index: number }) {
  const Icon = app.icon
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.a
      href={`http://127.0.0.1:${app.port}`}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-zinc-900/90 to-zinc-800/90 border border-zinc-700/50 hover:border-zinc-600 transition-all duration-300 ease-out hover:shadow-2xl hover:shadow-black/20 cursor-pointer block"
    >
      {/* Gradient glow effect */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-br ${app.color}`}
      />

      {/* Icon */}
      <div
        className={`relative w-14 h-14 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br ${app.color} shadow-lg`}
      >
        <Icon className="w-7 h-7 text-white" />
      </div>

      {/* Content */}
      <div className="relative">
        <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
          {app.name}
          <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
        </h3>
        <p className="text-sm text-zinc-400 mb-4">{app.description}</p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500 font-mono">
            :{app.port}
          </span>
          <motion.div
            animate={{ x: isHovered ? 0 : -10, opacity: isHovered ? 1 : 0 }}
            className="flex items-center gap-1 text-xs text-zinc-400"
          >
            <Play className="w-3 h-3" />
            <span>Abrir</span>
          </motion.div>
        </div>
      </div>
    </motion.a>
  )
}

export default function HomePage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold mb-4 bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent"
        >
          Seu Hub de Aplicações
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-zinc-400 max-w-xl mx-auto"
        >
          Acesse todas as aplicações do BF-HUB a partir deste portal centralizado.
          Clique em qualquer card para abrir a aplicação.
        </motion.p>
      </div>

      {/* Apps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {APPS.map((app, index) => (
          <AppCard key={app.id} app={app} index={index} />
        ))}
      </div>

      {/* Quick Start Section */}
      <div className="mt-16 p-8 rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-800 border border-zinc-700/50">
        <h3 className="text-lg font-semibold mb-4">Quick Start</h3>
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <p className="text-sm text-zinc-400 mb-2">Iniciar todas as aplicações:</p>
            <code className="block p-3 rounded-lg bg-zinc-950 text-sm text-zinc-300 font-mono">
              ./dashboard
            </code>
          </div>
          <div className="flex-1 min-w-[200px]">
            <p className="text-sm text-zinc-400 mb-2">Build de produção:</p>
            <code className="block p-3 rounded-lg bg-zinc-950 text-sm text-zinc-300 font-mono">
              npm run build
            </code>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-20 pt-6 border-t border-zinc-800/50">
        <p className="text-center text-sm text-zinc-500">
          AIOX BF-HUB — Bruno Falcao Hub de Aplicações
        </p>
      </footer>
    </main>
  )
}
