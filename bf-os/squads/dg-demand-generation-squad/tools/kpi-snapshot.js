#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

function nowIso() {
  return new Date().toISOString();
}

function saveSnapshot(payload) {
  const dir = path.join(process.cwd(), 'squads', 'dg-demand-generation-squad', 'data', 'snapshots');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `kpi-snapshot-${Date.now()}.json`);
  fs.writeFileSync(file, JSON.stringify(payload, null, 2));
  return file;
}

const input = process.argv[2] ? JSON.parse(process.argv[2]) : { note: 'empty snapshot' };
const snapshot = {
  captured_at: nowIso(),
  source: 'dg-demand-generation-squad',
  payload: input,
};

const file = saveSnapshot(snapshot);
console.log(`KPI snapshot saved: ${file}`);
