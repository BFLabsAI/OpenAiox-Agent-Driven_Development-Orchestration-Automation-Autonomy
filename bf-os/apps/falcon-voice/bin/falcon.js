#!/usr/bin/env node

const { createProgram } = require('../index');
const program = createProgram();
program.parse(process.argv);
