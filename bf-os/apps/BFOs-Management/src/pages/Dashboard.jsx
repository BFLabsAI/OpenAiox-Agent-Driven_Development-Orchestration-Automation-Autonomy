import React from 'react';
import {
  Card,
  TrendChart,
  HealthScore,
  DomainCard,
  IssuesList,
  TechDebtList,
  AutoFixLog
} from '../components';
import { useHealthData, useAutoRefresh } from '../hooks';
import { Activity, RefreshCw, Clock } from 'lucide-react';
import './Dashboard.css';

/**
 * Main dashboard page
 */
function Dashboard() {
  const { data, loading, error, lastUpdated, refresh } = useHealthData();
  const autoRefresh = useAutoRefresh({
    interval: 30000,
    onRefresh: refresh
  });

  if (loading && !data) {
    return (
      <div className="health-page">
        <div className="health-page__loading">
          <div className="loading-spinner"></div>
          <p>Carregando dados de saúde...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="health-page">
        <div className="health-page__error">
          <h2>Erro ao carregar dados</h2>
          <p>{error.message}</p>
          <button onClick={refresh} className="btn-primary">Tentar novamente</button>
        </div>
      </div>
    );
  }

  const { overall, domains, issues, autoFixed, techDebt, history } = data || {};

  return (
    <div className="health-page">
      {/* Header Section */}
      <div className="health-page__header">
        <div className="health-page__header-content">
          <p className="health-page__label">
            <Activity size={14} />
            BFOs Management Monitor
          </p>
          <h1 className="health-page__title">Saúde do Sistema</h1>
          <p className="health-page__subtitle">
            Monitore a saúde e performance do sistema em tempo real
          </p>
        </div>

        <div className="health-page__actions">
          {lastUpdated && (
            <span className="health-page__last-updated">
              <Clock size={14} />
              {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            className="health-page__refresh-btn"
            onClick={refresh}
            disabled={autoRefresh.isRefreshing}
          >
            <RefreshCw size={14} className={autoRefresh.isRefreshing ? 'spinning' : ''} />
            {autoRefresh.isRefreshing ? 'Atualizando...' : 'Atualizar'}
          </button>
          <label className="health-page__toggle">
            <input
              type="checkbox"
              checked={autoRefresh.isEnabled}
              onChange={autoRefresh.toggle}
            />
            <span>Auto-refresh</span>
            {autoRefresh.isEnabled && (
              <span className="health-page__countdown">{autoRefresh.countdown}s</span>
            )}
          </label>
        </div>
      </div>

      {/* Overview Section */}
      <div className="health-page__overview">
        <div className="health-page__score-card">
          <HealthScore score={overall?.score || 0} size="xl" />
          <div className="health-page__stats">
            <div className="health-page__stat">
              <span className="health-page__stat-value">{overall?.issuesCount || 0}</span>
              <span className="health-page__stat-label">Issues</span>
            </div>
            <div className="health-page__stat health-page__stat--success">
              <span className="health-page__stat-value">{overall?.autoFixedCount || 0}</span>
              <span className="health-page__stat-label">Auto-Fixed</span>
            </div>
            {history?.scoreDelta !== undefined && (
              <div className={`health-page__stat ${history.scoreDelta >= 0 ? 'health-page__stat--success' : 'health-page__stat--danger'}`}>
                <span className="health-page__stat-value">
                  {history.scoreDelta >= 0 ? '+' : ''}{history.scoreDelta}
                </span>
                <span className="health-page__stat-label">vs Previous</span>
              </div>
            )}
          </div>
        </div>

        <div className="health-page__trend-card">
          <h3 className="health-page__card-title">Health Trend</h3>
          <TrendChart data={history?.trend || []} height={160} />
        </div>
      </div>

      {/* Domain Cards */}
      <section className="health-page__section">
        <h2 className="health-page__section-title">Health by Domain</h2>
        <div className="health-page__domains">
          {domains && Object.entries(domains).map(([domainId, domainData]) => (
            <DomainCard
              key={domainId}
              domain={domainId}
              data={domainData}
            />
          ))}
        </div>
      </section>

      {/* Issues and Actions */}
      <section className="health-page__section">
        <div className="health-page__issues-grid">
          <div className="health-page__issues-main">
            <IssuesList issues={issues} maxItems={5} />
          </div>
          <div className="health-page__issues-sidebar">
            <AutoFixLog items={autoFixed} maxItems={3} />
            <TechDebtList items={techDebt} maxItems={3} />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="health-page__footer">
        <p>
          BFOs Management v{data?.version || '1.0.0'} |
          Mode: {data?.mode || 'full'} |
          Duration: {data?.duration || 'N/A'}
        </p>
      </footer>
    </div>
  );
}

export default Dashboard;
