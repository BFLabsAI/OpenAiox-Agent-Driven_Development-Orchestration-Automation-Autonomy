'use strict';

const { Command } = require('commander');
const BrunoContextLoader = require('../../../core/context/bruno-context-loader');

function createBfCommand() {
  const bf = new Command('bf');

  bf
    .description('Load Bruno BF canonical personal context')
    .option('--json', 'Output as JSON')
    .action((options) => {
      const loader = new BrunoContextLoader(process.cwd());
      const section = loader.getSection('summary');
      outputResult(section, options);
    });

  bf
    .command('full')
    .description('Load full Bruno BF context')
    .option('--json', 'Output as JSON')
    .action((options) => {
      const loader = new BrunoContextLoader(process.cwd());
      const result = loader.getFullContext();
      outputResult({
        id: 'full',
        title: 'Bruno BF Full Context',
        file: 'compiled/*',
        content: result.content,
      }, options);
    });

  for (const sectionId of ['identity', 'personality', 'preferences', 'projects', 'rules']) {
    bf
      .command(sectionId)
      .description(`Load Bruno BF ${sectionId} context`)
      .option('--json', 'Output as JSON')
      .action((options) => {
        const loader = new BrunoContextLoader(process.cwd());
        const section = loader.getSection(sectionId);
        outputResult(section, options);
      });
  }

  bf
    .command('sources')
    .description('List Bruno BF source files')
    .option('--json', 'Output as JSON')
    .action((options) => {
      const loader = new BrunoContextLoader(process.cwd());
      const sources = loader.listSources();

      if (options.json) {
        console.log(JSON.stringify(sources, null, 2));
        return;
      }

      if (sources.length === 0) {
        console.log('No Bruno BF source files registered.');
        return;
      }

      console.log('Bruno BF source files:\n');
      sources.forEach((source) => console.log(`- ${source.relativePath}`));
    });

  bf
    .command('search <term>')
    .description('Search Bruno BF context and sources')
    .option('-n, --limit <number>', 'Limit number of matches', '10')
    .option('--json', 'Output as JSON')
    .action((term, options) => {
      const loader = new BrunoContextLoader(process.cwd());
      const results = loader.search(term, { limit: Number(options.limit) || 10 });

      if (options.json) {
        console.log(JSON.stringify(results, null, 2));
        return;
      }

      if (results.length === 0) {
        console.log(`No Bruno BF matches found for "${term}".`);
        return;
      }

      console.log(`Bruno BF matches for "${term}":\n`);
      results.forEach((result) => {
        console.log(`- ${result.file}:${result.line}  ${result.excerpt}`);
      });
    });

  bf
    .command('refresh')
    .description('Refresh Bruno BF compiled indexes')
    .option('--json', 'Output as JSON')
    .action((options) => {
      const loader = new BrunoContextLoader(process.cwd());
      const result = loader.refresh();

      if (options.json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }

      console.log(`Bruno BF context refreshed. Sources: ${result.sourceCount}`);
      result.compiledFiles.forEach((filePath) => console.log(`- ${filePath}`));
    });

  return bf;
}

function registerBfAliases(program) {
  registerAlias(program, 'bf-full', () => loadFullContext());
  registerAlias(program, 'bf-identity', () => loadSection('identity'));
  registerAlias(program, 'bf-personality', () => loadSection('personality'));
  registerAlias(program, 'bf-preferences', () => loadSection('preferences'));
  registerAlias(program, 'bf-projects', () => loadSection('projects'));
  registerAlias(program, 'bf-rules', () => loadSection('rules'));
}

function registerAlias(program, name, action) {
  program
    .command(name)
    .description(`Alias for "aiox bf ${name.replace(/^bf-/, '')}"`)
    .option('--json', 'Output as JSON')
    .action((options) => action(options));
}

function loadSection(sectionId, options = {}) {
  const loader = new BrunoContextLoader(process.cwd());
  outputResult(loader.getSection(sectionId), options);
}

function loadFullContext(options = {}) {
  const loader = new BrunoContextLoader(process.cwd());
  const result = loader.getFullContext();
  outputResult({
    id: 'full',
    title: 'Bruno BF Full Context',
    file: 'compiled/*',
    content: result.content,
  }, options);
}

function outputResult(result, options = {}) {
  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log(`## ${result.title}`);
  if (result.file) {
    console.log(`Source: ${result.file}\n`);
  } else {
    console.log('');
  }
  console.log((result.content || '').trim());
}

module.exports = {
  createBfCommand,
  registerBfAliases,
};
