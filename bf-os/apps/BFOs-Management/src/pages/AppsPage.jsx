import React from 'react';
import { Rocket, Target, Link2, BarChart3, Heart, Zap, ExternalLink } from 'lucide-react';
import './AppsPage.css';

const APPS = [
  {
    id: 'hub-portal',
    name: 'Hub Portal',
    description: 'Portal principal de aplicações',
    port: 5173,
    icon: Zap,
    color: 'from-violet-500 to-purple-600',
  },
  {
    id: 'hub-escala',
    name: 'Hub Escala Comercial',
    description: 'Sistema de gestão e escalabilidade comercial',
    port: 5174,
    icon: Rocket,
    color: 'from-violet-500 to-purple-600',
  },
  {
    id: 'funil-diagnostico',
    name: 'Funil Diagnóstico',
    description: 'Diagnóstico e análise de funis de vendas',
    port: 5175,
    icon: Target,
    color: 'from-blue-500 to-cyan-600',
  },
  {
    id: 'funil-diagnostico-v2',
    name: 'Funil Diagnóstico v2 SMB',
    description: 'Versão 2 do diagnóstico para pequenas empresas',
    port: 5176,
    icon: Target,
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'link-in-bio',
    name: 'Link in Bio',
    description: 'Página de links personalizada',
    port: 5177,
    icon: Link2,
    color: 'from-pink-500 to-rose-600',
  },
  {
    id: 'lp-funil-diagnostico',
    name: 'LP Funil Diagnóstico',
    description: 'Landing page do funil de diagnóstico',
    port: 5178,
    icon: BarChart3,
    color: 'from-orange-500 to-amber-600',
  },
  {
    id: 'bfos-management',
    name: 'BFOs Management',
    description: 'Gestão central, monitoramento e saúde do sistema (esta página)',
    port: 5179,
    icon: Heart,
    color: 'from-red-500 to-pink-600',
    current: true,
  },
];

function AppCard({ app }) {
  const Icon = app.icon;

  return (
    <a
      href={app.current ? null : `http://127.0.0.1:${app.port}`}
      target={app.current ? null : "_blank"}
      rel="noopener noreferrer"
      className={`app-card ${app.current ? 'app-card--current' : ''}`}
    >
      <div className={`app-card__icon bg-gradient-to-br ${app.color}`}>
        <Icon size={28} />
      </div>
      <div className="app-card__content">
        <h3 className="app-card__title">
          {app.name}
          {app.current && <span className="app-card__badge">Current</span>}
          {!app.current && <ExternalLink size={14} className="app-card__external" />}
        </h3>
        <p className="app-card__description">{app.description}</p>
        <span className="app-card__port">:{app.port}</span>
      </div>
    </a>
  );
}

function AppsPage() {
  return (
    <div className="apps-page">
      <div className="apps-page__header">
        <h1 className="apps-page__title">Hub de Aplicações</h1>
        <p className="apps-page__subtitle">
          Acesse todas as aplicações do BF-HUB a partir deste portal centralizado.
        </p>
      </div>

      <div className="apps-page__grid">
        {APPS.map((app) => (
          <AppCard key={app.id} app={app} />
        ))}
      </div>

      <div className="apps-page__info">
        <h3>Quick Start</h3>
        <div className="apps-page__commands">
          <div>
            <p>Iniciar todas as aplicações:</p>
            <code>./dashboard</code>
          </div>
          <div>
            <p>Build de produção:</p>
            <code>npm run build</code>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AppsPage;
