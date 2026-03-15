'use strict';

let blessed = null;
try {
  blessed = require('blessed');
} catch (_error) {
  blessed = null;
}

const STATUS_COLORS = {
  idle: 'gray',
  listening: 'green',
  processing: 'yellow',
  speaking: 'blue',
  error: 'red',
};

const STATUS_ICONS = {
  idle: '○',
  listening: '●',
  processing: '◐',
  speaking: '◑',
  error: '✗',
};

class TerminalUI {
  constructor(config = {}) {
    this.config = config;
    this.initialized = false;
    this.state = 'idle';
    this.status = {
      provider: config?.cli?.provider || 'claude',
      state: 'idle',
      latency: null,
      retries: 0,
      retrying: false,
      nextRetryMs: null,
    };
    this.messages = [];
    this.maxMessages = 150;

    this.screen = null;
    this.headerBox = null;
    this.statusBox = null;
    this.logBox = null;
    this.footerBox = null;
  }

  init() {
    if (this.initialized) return;
    this.initialized = true;

    if (blessed && process.stdout.isTTY) {
      this._initBlessed();
      this.render();
      return;
    }

    process.stdout.write('\n[FALCON] terminal mode initialized (plain output)\n');
    this.render();
  }

  render() {
    if (!this.initialized) return;

    if (this.screen) {
      this._renderBlessed();
      return;
    }

    const icon = STATUS_ICONS[this.state] || STATUS_ICONS.idle;
    const color = STATUS_COLORS[this.state] || STATUS_COLORS.idle;
    const latency = this.status.latency ? ` | latency=${this.status.latency}` : '';
    const retries = this.status.retries ? ` | retries=${this.status.retries}` : '';
    const retrying = this.status.retrying && Number.isFinite(Number(this.status.nextRetryMs))
      ? ` | retrying_in=${Math.ceil(Number(this.status.nextRetryMs) / 1000)}s`
      : this.status.retrying
        ? ' | retrying'
        : '';
    process.stdout.write(
      `[FALCON] provider=${this.status.provider} | status=${icon} ${this.state} (${color})${latency}${retries}${retrying}\n`
    );
  }

  destroy() {
    if (!this.initialized) return;

    if (this.screen) {
      this.screen.destroy();
      this.screen = null;
    } else if (process.stdout.isTTY) {
      process.stdout.write('[FALCON] UI closed\n');
    }

    this.initialized = false;
  }

  updateStatus(status = {}) {
    this.status = { ...this.status, ...status };
    if (status.state) {
      this.state = status.state;
    }
    this.render();
  }

  addMessage(role, text) {
    if (!text) return;
    this.messages.push({
      role: String(role || 'system'),
      text: String(text),
      at: new Date().toISOString(),
    });

    if (this.messages.length > this.maxMessages) {
      this.messages.splice(0, this.messages.length - this.maxMessages);
    }

    if (!this.screen && process.stdout.isTTY) {
      process.stdout.write(`[${role}] ${text}\n`);
    }
    this.render();
  }

  setState(state) {
    this.state = state || 'idle';
    this.status.state = this.state;
    this.render();
  }

  showError(error) {
    const message = error instanceof Error ? error.message : String(error);
    this.addMessage('error', message);
    if (!this.screen) {
      console.error(`[FALCON][error] ${message}`);
    }
  }

  clearConversation() {
    this.messages = [];
    this.render();
  }

  flashWakeWord() {
    this.addMessage('system', 'Wake word detectada.');
  }

  _initBlessed() {
    this.screen = blessed.screen({
      smartCSR: true,
      title: 'FALCON - AIOX Voice Assistant',
      dockBorders: true,
      fullUnicode: true,
    });

    this.headerBox = blessed.box({
      top: 0,
      left: 0,
      width: '100%',
      height: 3,
      tags: true,
      content: '{bold}🎙️  FALCON - AIOX Voice Assistant{/bold}',
      border: 'line',
    });

    this.statusBox = blessed.box({
      top: 3,
      left: 0,
      width: '100%',
      height: 3,
      tags: true,
      border: 'line',
      content: '',
    });

    this.logBox = blessed.log({
      top: 6,
      left: 0,
      width: '100%',
      height: '100%-9',
      tags: true,
      border: 'line',
      scrollable: true,
      alwaysScroll: true,
      mouse: true,
      keys: true,
      vi: true,
      scrollbar: {
        ch: ' ',
        inverse: true,
      },
    });

    this.footerBox = blessed.box({
      bottom: 0,
      left: 0,
      width: '100%',
      height: 3,
      tags: true,
      border: 'line',
      content: '[Ctrl+C] Exit  [Space] Push-to-talk  [Ctrl+L] Clear  [Ctrl+S] Switch provider',
    });

    this.screen.append(this.headerBox);
    this.screen.append(this.statusBox);
    this.screen.append(this.logBox);
    this.screen.append(this.footerBox);

    this.screen.key(['C-c', 'q'], () => {
      this.destroy();
      process.kill(process.pid, 'SIGINT');
    });
    this.screen.key(['C-l'], () => this.clearConversation());
    this.screen.key(['space'], () => this.addMessage('system', 'Push-to-talk acionado.'));
    this.screen.key(['C-s'], () => this.addMessage('system', 'Use comando de voz para trocar provider.'));
    this.screen.on('resize', () => this.render());
  }

  _renderBlessed() {
    const icon = STATUS_ICONS[this.state] || STATUS_ICONS.idle;
    const color = STATUS_COLORS[this.state] || STATUS_COLORS.idle;
    const provider = this.status.provider || 'claude';
    const latency = this.status.latency ? `  |  Latency: ${this.status.latency}` : '';
    const retries = this.status.retries ? `  |  Retries: ${this.status.retries}` : '';
    const retrying = this.status.retrying && Number.isFinite(Number(this.status.nextRetryMs))
      ? `  |  Retry in: ${Math.ceil(Number(this.status.nextRetryMs) / 1000)}s`
      : this.status.retrying
        ? '  |  Retrying...'
        : '';

    this.statusBox.setContent(
      `Provider: {bold}${provider}{/bold}  |  Status: {${color}-fg}${icon} ${this.state}{/${color}-fg}${latency}${retries}${retrying}`
    );

    this.logBox.setContent('');
    for (const entry of this.messages) {
      const prefix = entry.role === 'assistant'
        ? '{green-fg}[Falcon]{/green-fg}'
        : entry.role === 'user'
          ? '{cyan-fg}[You]{/cyan-fg}'
          : entry.role === 'error'
            ? '{red-fg}[Error]{/red-fg}'
            : '{gray-fg}[System]{/gray-fg}';
      this.logBox.add(`${prefix} ${entry.text}`);
    }
    this.logBox.setScrollPerc(100);

    this.screen.render();
  }
}

module.exports = {
  TerminalUI,
  STATUS_COLORS,
  STATUS_ICONS,
};
