'use strict';

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const DEFAULT_CONTEXT_ROOT = path.join('.aiox', 'context', 'bruno');
const DEFAULT_MANIFEST = 'manifest.yaml';
const SEARCH_EXTENSIONS = new Set(['.md', '.txt', '.yaml', '.yml', '.json']);

class BrunoContextLoader {
  constructor(rootPath = process.cwd(), options = {}) {
    this.rootPath = rootPath;
    this.contextRoot = path.join(rootPath, options.contextRoot || DEFAULT_CONTEXT_ROOT);
    this.manifestPath = path.join(this.contextRoot, options.manifestFile || DEFAULT_MANIFEST);
  }

  loadManifest() {
    if (!fs.existsSync(this.manifestPath)) {
      throw new Error(`Bruno context manifest not found at ${this.manifestPath}`);
    }

    const content = fs.readFileSync(this.manifestPath, 'utf8');
    const manifest = yaml.load(content);

    if (!manifest || typeof manifest !== 'object') {
      throw new Error(`Invalid Bruno context manifest at ${this.manifestPath}`);
    }

    manifest.sections = Array.isArray(manifest.sections) ? manifest.sections : [];
    return manifest;
  }

  getSection(sectionId) {
    const manifest = this.loadManifest();
    const normalizedId = String(sectionId || 'summary').trim().toLowerCase();

    if (normalizedId === 'summary') {
      return {
        id: 'summary',
        title: manifest.display_name || 'Bruno BF',
        file: manifest.summary_file || 'compiled/summary.md',
        content: this._readRelativeFile(manifest.summary_file || 'compiled/summary.md'),
      };
    }

    const section = manifest.sections.find((item) => item.id === normalizedId);
    if (!section) {
      throw new Error(`Unknown Bruno context section: ${sectionId}`);
    }

    return {
      id: section.id,
      title: section.title || section.id,
      file: section.file,
      content: this._readRelativeFile(section.file),
      description: section.description || '',
      tags: Array.isArray(section.tags) ? section.tags : [],
    };
  }

  getFullContext() {
    const manifest = this.loadManifest();
    const blocks = [];

    const summary = this.getSection('summary');
    if (summary.content.trim()) {
      blocks.push(summary.content.trim());
    }

    for (const section of manifest.sections) {
      const content = this._readRelativeFile(section.file).trim();
      if (!content) {
        continue;
      }

      blocks.push(`# ${section.title || section.id}\n\n${content}`);
    }

    return {
      manifest,
      content: blocks.join('\n\n---\n\n').trim(),
    };
  }

  listSources() {
    const manifest = this.loadManifest();
    const sourcesDir = path.join(this.contextRoot, manifest.sources_dir || 'sources');

    if (!fs.existsSync(sourcesDir)) {
      return [];
    }

    return this._walkFiles(sourcesDir).map((filePath) => ({
      absolutePath: filePath,
      relativePath: path.relative(this.contextRoot, filePath),
    }));
  }

  search(term, options = {}) {
    const query = String(term || '').trim().toLowerCase();
    if (!query) {
      return [];
    }

    const manifest = this.loadManifest();
    const filesToSearch = [];

    if (options.includeCompiled !== false) {
      const summaryFile = path.join(this.contextRoot, manifest.summary_file || 'compiled/summary.md');
      filesToSearch.push(summaryFile);

      for (const section of manifest.sections) {
        filesToSearch.push(path.join(this.contextRoot, section.file));
      }
    }

    if (options.includeSources !== false) {
      for (const source of this.listSources()) {
        filesToSearch.push(source.absolutePath);
      }
    }

    const dedupedFiles = [...new Set(filesToSearch)].filter((filePath) => fs.existsSync(filePath));
    const limit = Number.isFinite(options.limit) ? options.limit : 20;
    const results = [];

    for (const filePath of dedupedFiles) {
      const extension = path.extname(filePath).toLowerCase();
      if (!SEARCH_EXTENSIONS.has(extension)) {
        continue;
      }

      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        if (!line.toLowerCase().includes(query)) {
          return;
        }

        results.push({
          file: path.relative(this.contextRoot, filePath),
          line: index + 1,
          excerpt: line.trim(),
        });
      });

      if (results.length >= limit) {
        break;
      }
    }

    return results.slice(0, limit);
  }

  refresh() {
    const manifest = this.loadManifest();
    const compiledDir = path.join(this.contextRoot, 'compiled');
    const sources = this.listSources();

    fs.mkdirSync(compiledDir, { recursive: true });

    const indexLines = [
      '# Bruno BF Source Index',
      '',
      `Generated: ${new Date().toISOString()}`,
      '',
      '## Sources',
      '',
    ];

    if (sources.length === 0) {
      indexLines.push('- No source files registered yet.');
    } else {
      for (const source of sources) {
        indexLines.push(`- \`${source.relativePath}\``);
      }
    }

    fs.writeFileSync(
      path.join(compiledDir, 'sources-index.md'),
      `${indexLines.join('\n')}\n`,
      'utf8',
    );

    const summaryPath = path.join(this.contextRoot, manifest.summary_file || 'compiled/summary.md');
    if (!fs.existsSync(summaryPath)) {
      const summary = [
        `# ${manifest.display_name || 'Bruno BF'} Summary`,
        '',
        manifest.summary || 'Canonical personal context for Bruno BF.',
        '',
        '## Available Sections',
        '',
        ...manifest.sections.map((section) => `- ${section.id}: ${section.title || section.id}`),
        '',
      ].join('\n');
      fs.writeFileSync(summaryPath, summary, 'utf8');
    }

    return {
      ok: true,
      sourceCount: sources.length,
      compiledFiles: [
        path.relative(this.rootPath, summaryPath),
        path.relative(this.rootPath, path.join(compiledDir, 'sources-index.md')),
      ],
    };
  }

  _readRelativeFile(relativePath) {
    const fullPath = path.join(this.contextRoot, relativePath);
    if (!fs.existsSync(fullPath)) {
      return '';
    }
    return fs.readFileSync(fullPath, 'utf8');
  }

  _walkFiles(dirPath) {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        files.push(...this._walkFiles(fullPath));
      } else {
        files.push(fullPath);
      }
    }

    return files;
  }
}

module.exports = BrunoContextLoader;
