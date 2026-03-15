import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import { Zap, LayoutGrid, Users } from 'lucide-react'
import HomePage from './pages/HomePage'
import AgentListPage from './pages/AgentListPage'

function Header() {
  return (
    <header className="bg-zinc-900 border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="flex items-center gap-3 no-underline">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center font-bold text-white">
            <Zap className="w-5 h-5" />
          </div>
          <span className="font-bold text-white text-lg">AIOX BF-HUB</span>
        </a>

        {/* Tab Navigation */}
        <nav className="flex items-center gap-1 bg-zinc-800 rounded-lg p-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors no-underline ${
                isActive
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-zinc-400 hover:text-white'
              }`
            }
          >
            <LayoutGrid className="w-4 h-4" />
            Apps
          </NavLink>
          <NavLink
            to="/agents"
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors no-underline ${
                isActive
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-zinc-400 hover:text-white'
              }`
            }
          >
            <Users className="w-4 h-4" />
            Agents
          </NavLink>
        </nav>

        {/* Spacer for balance */}
        <div className="w-[100px]" />
      </div>
    </header>
  )
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-zinc-950 text-white">
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/agents" element={<AgentListPage />} />
        </Routes>
      </div>
    </Router>
  )
}
