'use strict';

const stateEl = document.getElementById('state');
const logEl = document.getElementById('log');
const micBtn = document.getElementById('toggleMic');
const sendTextBtn = document.getElementById('sendText');
const textInput = document.getElementById('textInput');

let ws = null;
let micStream = null;
let audioCtx = null;
let sourceNode = null;
let processorNode = null;
let sendMic = false;

let playCtx = null;
let playCursor = 0;

function logLine(text, type = 'system') {
  const div = document.createElement('div');
  div.textContent = `[${type}] ${text}`;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
}

function setState(text) {
  stateEl.textContent = text;
}

function downsampleTo16k(float32, inputRate) {
  if (inputRate === 16000) {
    return float32;
  }
  const ratio = inputRate / 16000;
  const outLength = Math.max(1, Math.floor(float32.length / ratio));
  const out = new Float32Array(outLength);
  let offset = 0;
  for (let i = 0; i < outLength; i += 1) {
    const nextOffset = Math.floor((i + 1) * ratio);
    let sum = 0;
    let count = 0;
    for (let j = offset; j < nextOffset && j < float32.length; j += 1) {
      sum += float32[j];
      count += 1;
    }
    out[i] = count ? sum / count : 0;
    offset = nextOffset;
  }
  return out;
}

function floatToInt16(float32) {
  const out = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i += 1) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

function base64FromInt16(int16) {
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    const slice = bytes.subarray(i, i + chunk);
    binary += String.fromCharCode.apply(null, slice);
  }
  return btoa(binary);
}

function decodeBase64PCM(base64) {
  const raw = atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return new Int16Array(bytes.buffer);
}

function parseSampleRate(mimeType) {
  const match = String(mimeType || '').match(/rate=(\d+)/i);
  if (!match) return 16000;
  const sampleRate = Number(match[1]);
  return Number.isFinite(sampleRate) && sampleRate > 0 ? sampleRate : 16000;
}

function playPcm16Chunk(base64, mimeType) {
  const int16 = decodeBase64PCM(base64);
  const sampleRate = parseSampleRate(mimeType);
  if (!playCtx) {
    playCtx = new AudioContext({ sampleRate });
    playCursor = playCtx.currentTime;
  }

  const floatData = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i += 1) {
    floatData[i] = int16[i] / 32768;
  }

  const buffer = playCtx.createBuffer(1, floatData.length, sampleRate);
  buffer.copyToChannel(floatData, 0);

  const node = playCtx.createBufferSource();
  node.buffer = buffer;
  node.connect(playCtx.destination);

  const now = playCtx.currentTime;
  if (playCursor < now) {
    playCursor = now;
  }
  node.start(playCursor);
  playCursor += buffer.duration;
}

function connect() {
  const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  ws = new WebSocket(`${protocol}://${location.host}/live`);

  ws.onopen = () => {
    setState('connected');
    logLine('websocket connected');
  };

  ws.onclose = () => {
    setState('disconnected');
    logLine('websocket disconnected');
  };

  ws.onerror = () => {
    setState('error');
    logLine('websocket error', 'error');
  };

  ws.onmessage = (event) => {
    let payload;
    try {
      payload = JSON.parse(event.data);
    } catch (_error) {
      return;
    }

    if (payload.type === 'ready') {
      logLine('gemini live ready');
      return;
    }
    if (payload.type === 'connected') {
      logLine(`model: ${payload.model || 'unknown'}`);
      return;
    }
    if (payload.type === 'input_transcript') {
      if (payload.entry && payload.entry.isFinal) {
        logLine(payload.entry.text, 'you');
      }
      return;
    }
    if (payload.type === 'output_transcript') {
      if (payload.entry && payload.entry.isFinal) {
        logLine(payload.entry.text, 'jarvis');
      }
      return;
    }
    if (payload.type === 'audio' && payload.data) {
      playPcm16Chunk(payload.data, payload.mimeType);
      return;
    }
    if (payload.type === 'text') {
      logLine(payload.text || '', 'jarvis');
      return;
    }
    if (payload.type === 'closed') {
      const reason = payload.reason ? `: ${payload.reason}` : '';
      logLine(`live socket closed (${payload.code || 'n/a'})${reason}`, 'error');
      return;
    }
    if (payload.type === 'error') {
      logLine(`${payload.error.code || 'LIVE_ERROR'}: ${payload.error.message || 'unknown'}`, 'error');
      return;
    }
  };
}

async function startMic() {
  if (sendMic) return;
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    logLine('websocket is not connected', 'error');
    return;
  }

  micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  audioCtx = new AudioContext();
  sourceNode = audioCtx.createMediaStreamSource(micStream);
  processorNode = audioCtx.createScriptProcessor(4096, 1, 1);
  sourceNode.connect(processorNode);
  processorNode.connect(audioCtx.destination);

  processorNode.onaudioprocess = (event) => {
    if (!sendMic || !ws || ws.readyState !== WebSocket.OPEN) return;
    const channel = event.inputBuffer.getChannelData(0);
    const down = downsampleTo16k(channel, audioCtx.sampleRate);
    const pcm = floatToInt16(down);
    ws.send(JSON.stringify({ type: 'audio', data: base64FromInt16(pcm) }));
  };

  sendMic = true;
  micBtn.classList.add('active');
  setState('listening');
  logLine('microphone active');
}

function stopMic() {
  if (!sendMic) return;
  sendMic = false;
  micBtn.classList.remove('active');
  setState('connected');
  if (processorNode) {
    processorNode.disconnect();
    processorNode.onaudioprocess = null;
    processorNode = null;
  }
  if (sourceNode) {
    sourceNode.disconnect();
    sourceNode = null;
  }
  if (audioCtx) {
    audioCtx.close().catch(() => {});
    audioCtx = null;
  }
  if (micStream) {
    micStream.getTracks().forEach((track) => track.stop());
    micStream = null;
  }
  logLine('microphone stopped');
}

micBtn.addEventListener('click', async () => {
  try {
    if (!sendMic) {
      await startMic();
    } else {
      stopMic();
    }
  } catch (error) {
    logLine(error.message || String(error), 'error');
  }
});

sendTextBtn.addEventListener('click', () => {
  const text = textInput.value.trim();
  if (!text || !ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify({ type: 'text', text, turnComplete: true }));
  logLine(text, 'you');
  textInput.value = '';
});

textInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    sendTextBtn.click();
  }
});

connect();
