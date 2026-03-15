import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AppsPage from './pages/AppsPage';
import AgentsPage from './pages/AgentsPage';
import Dashboard from './pages/Dashboard';
import DomainDetail from './pages/DomainDetail';
import Orchestration from './pages/Orchestration';
import Header from './components/shared/Header';
import './styles/App.css';

function App() {
  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<AppsPage />} />
          <Route path="/agents" element={<AgentsPage />} />
          <Route path="/health" element={<Dashboard />} />
          <Route path="/orchestration" element={<Orchestration />} />
          <Route path="/domain/:domainId" element={<DomainDetail />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
