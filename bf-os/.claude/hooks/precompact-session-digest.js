#!/usr/bin/env node
'use strict';

// Legacy JS alias kept for compatibility. Canonical implementation lives in .cjs.
const hook = require('./precompact-session-digest.cjs');

if (require.main === module) {
  hook.run();
}

module.exports = hook;
