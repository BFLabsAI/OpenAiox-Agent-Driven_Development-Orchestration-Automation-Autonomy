/**
 * @jest-environment node
 */

const fs = require('fs').promises;
const path = require('path');
const os = require('os');
const BrunoContextLoader = require('../../core/context/bruno-context-loader');

describe('BrunoContextLoader', () => {
  let testRoot;

  beforeEach(async () => {
    testRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'aiox-bruno-context-'));
    await fs.mkdir(path.join(testRoot, '.aiox/context/bruno/compiled'), { recursive: true });
    await fs.mkdir(path.join(testRoot, '.aiox/context/bruno/sources'), { recursive: true });

    await fs.writeFile(
      path.join(testRoot, '.aiox/context/bruno/manifest.yaml'),
      [
        'display_name: Bruno BF',
        'summary: Canonical personal context.',
        'summary_file: compiled/summary.md',
        'sources_dir: sources',
        'sections:',
        '  - id: identity',
        '    title: Identity',
        '    file: compiled/identity.md',
        '  - id: personality',
        '    title: Personality',
        '    file: compiled/personality.md',
        '',
      ].join('\n'),
      'utf8',
    );

    await fs.writeFile(
      path.join(testRoot, '.aiox/context/bruno/compiled/summary.md'),
      '# Summary\n\nQuick overview.',
      'utf8',
    );
    await fs.writeFile(
      path.join(testRoot, '.aiox/context/bruno/compiled/identity.md'),
      'Identity context.',
      'utf8',
    );
    await fs.writeFile(
      path.join(testRoot, '.aiox/context/bruno/compiled/personality.md'),
      'Personality context.',
      'utf8',
    );
    await fs.writeFile(
      path.join(testRoot, '.aiox/context/bruno/sources/notes.md'),
      'Bruno likes concise communication.',
      'utf8',
    );
  });

  afterEach(async () => {
    await fs.rm(testRoot, { recursive: true, force: true });
  });

  it('loads named sections from the manifest', () => {
    const loader = new BrunoContextLoader(testRoot);
    const section = loader.getSection('identity');

    expect(section.id).toBe('identity');
    expect(section.title).toBe('Identity');
    expect(section.content).toContain('Identity context.');
  });

  it('builds the full context by combining summary and sections', () => {
    const loader = new BrunoContextLoader(testRoot);
    const result = loader.getFullContext();

    expect(result.content).toContain('Quick overview.');
    expect(result.content).toContain('Identity context.');
    expect(result.content).toContain('Personality context.');
  });

  it('searches compiled files and source files', () => {
    const loader = new BrunoContextLoader(testRoot);
    const results = loader.search('concise');

    expect(results.length).toBeGreaterThan(0);
    expect(results[0].file).toContain('sources/notes.md');
  });

  it('refreshes compiled indexes', async () => {
    const loader = new BrunoContextLoader(testRoot);
    const result = loader.refresh();

    expect(result.ok).toBe(true);
    await expect(
      fs.readFile(path.join(testRoot, '.aiox/context/bruno/compiled/sources-index.md'), 'utf8'),
    ).resolves.toContain('sources/notes.md');
  });
});
