---
name: content-extractor
description: Extract and save transcriptions from social media videos (YouTube, Instagram, TikTok, Twitter/X, Vimeo, Facebook, etc.). Saves transcriptions as structured Markdown files inside content-extractor/video-transcripts/.
---

# Content Extractor Skill

## Overview

This skill handles video transcription from social media posts:

| Type | Trigger | Tool | Output Folder |
|------|---------|------|--------------|
| **Video** | Reel, video post, YouTube, TikTok, etc. | `transcriptor` MCP (Whisper via NagaAI) | `content-extractor/video-transcripts/` |

---

## Folder Structure

```
BF-OS/
└── content-extractor/
    └── video-transcripts/          ← one .md per video
        └── <slug>-<YYYY-MM-DD>.md
```

---

## Infrastructure

### Transcriptor (Video → Whisper)

Custom Docker image `transcriptor-naga:latest` patched to accept `WHISPER_MODEL` env var.
Configured in `~/.gemini/antigravity/mcp_config.json` as `transcriptor`.

```
Backend : NagaAI — https://api.naga.ac/v1
Model   : whisper-large-v3:free
API Key : ng-MnWQeZ9A7vVLMDsHd2IYdYmX300F0JnI
```

Rebuild image if missing:
```bash
mkdir -p /tmp/transcriptor-naga
cat > /tmp/transcriptor-naga/Dockerfile << 'EOF'
FROM artsamsonov/transcriptor-mcp:latest
RUN sed -i "s/body.append('model', 'whisper-1')/body.append('model', process.env.WHISPER_MODEL || 'whisper-1')/" dist/whisper.js
EOF
docker build -t transcriptor-naga:latest /tmp/transcriptor-naga
```

---

## Decision Logic

```
Given a URL:
1. Fetch metadata (get_video_info)
2. Is it a video/reel? → Run TRANSCRIPT workflow
3. If the audio is music only, the transcription might be sparse. Use the caption to supplement.
4. Always record: post URL, creator, upload date
```

---

## Workflow — Video Transcript

### Step 1: Get metadata
```bash
docker run --rm -i \
  -e WHISPER_MODE=api \
  -e WHISPER_API_KEY=ng-MnWQeZ9A7vVLMDsHd2IYdYmX300F0JnI \
  -e WHISPER_API_BASE_URL=https://api.naga.ac/v1 \
  -e WHISPER_MODEL=whisper-large-v3:free \
  transcriptor-naga:latest node --import ./dist/instrument.js dist/mcp.js << 'EOF'
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_video_info","arguments":{"url":"VIDEO_URL"}}}
EOF
```

### Step 2: Transcribe
```bash
docker run --rm -i \
  -e WHISPER_MODE=api \
  -e WHISPER_API_KEY=ng-MnWQeZ9A7vVLMDsHd2IYdYmX300F0JnI \
  -e WHISPER_API_BASE_URL=https://api.naga.ac/v1 \
  -e WHISPER_MODEL=whisper-large-v3:free \
  transcriptor-naga:latest node --import ./dist/instrument.js dist/mcp.js << 'EOF'
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_transcript","arguments":{"url":"VIDEO_URL","type":"whisper","lang":"en"}}}
EOF
```
> Set `"lang":"pt"` for Portuguese, or omit for auto-detection.

### Step 3: Save transcript file

**Filename:** `content-extractor/video-transcripts/<descriptive-slug>-<YYYY-MM-DD>.md`

> **Filename rule:** lowercase hyphen-separated slug from the title + video's upload date.
> - ✅ `3-claude-code-skills-that-will-skyrocket-your-productivity-2026-02-21.md`

**Template:**
```markdown
# <Descriptive human-readable title about what the video covers>

## Metadata

| Field           | Value                                        |
|-----------------|----------------------------------------------|
| **Video ID**    | <videoId>                                    |
| **URL**         | <original URL>                               |
| **Platform**    | <Instagram / YouTube / TikTok / etc.>        |
| **Creator**     | <uploader name (@handle)>                    |
| **Duration**    | <mm:ss or seconds>                           |
| **Posted**      | <YYYY-MM-DD>                                 |
| **Transcribed** | <today YYYY-MM-DD>                           |
| **Method**      | Whisper (`whisper-large-v3:free` via NagaAI) |
| **Language**    | <en / pt / auto>                             |

## Caption

> <Post caption / description>

## Transcript

<Full transcript text>
```

---

## Naming Rules

| Rule | Detail |
|------|--------|
| **Title (H1)** | Human-readable, describes *what the content is about* |
| **Slug** | Lowercase, hyphen-separated from title |
| **Date** | The content's **upload date**, not today |
| ✅ | `how-to-vibe-code-10x-better-gemini-planner-claude-executor-2026-01-06` |

---

## Supported Platforms

**Transcripts:** YouTube, Twitter/X, Instagram, TikTok, Twitch, Vimeo, Facebook, Bilibili, VK, Dailymotion

---

## Content Index

### Video Transcripts

| File | Title | Platform | Creator | Date |
|------|-------|----------|---------|------|
| [3-claude-code-skills-that-will-skyrocket-your-productivity-2026-02-21.md](../../content-extractor/video-transcripts/3-claude-code-skills-that-will-skyrocket-your-productivity-2026-02-21.md) | 3 Claude Code Skills That Will Skyrocket Your Productivity | Instagram | @jens.heitmann | 2026-02-21 |
| [everything-you-need-to-know-about-vibe-coding-from-idea-to-deployment-2026-01-31.md](../../content-extractor/video-transcripts/everything-you-need-to-know-about-vibe-coding-from-idea-to-deployment-2026-01-31.md) | Everything You Need to Know About Vibe Coding — From Idea to Deployment | Instagram | @realrobertgutierrez | 2026-01-31 |
| [vibe-marketing-auto-generate-and-distribute-content-with-claude-code-2026-02-16.md](../../content-extractor/video-transcripts/vibe-marketing-auto-generate-and-distribute-content-with-claude-code-2026-02-16.md) | Vibe Marketing: Auto-Generate and Distribute Content With Claude Code | Instagram | @bennettx.ai | 2026-02-16 |
| [how-to-vibe-code-10x-better-gemini-as-planner-claude-code-as-executor-2026-01-06.md](../../content-extractor/video-transcripts/how-to-vibe-code-10x-better-gemini-as-planner-claude-code-as-executor-2026-01-06.md) | How to Vibe Code 10x Better: Gemini as Planner + Claude Code as Executor | Instagram | @olivermerrick___ | 2026-01-06 |
| [o-que-esta-acontecendo-no-mercado-digital-americano-infosaas-e-high-ticket-2026-02-18.md](../../content-extractor/video-transcripts/o-que-esta-acontecendo-no-mercado-digital-americano-infosaas-e-high-ticket-2026-02-18.md) | O Que Está Acontecendo no Mercado Digital Americano: InfoSaaS e High Ticket | Instagram | @euviniciustroncoso | 2026-02-18 |
| [client-onboarding-process-for-email-marketing-freelancers-2025-12-23.md](../../content-extractor/video-transcripts/client-onboarding-process-for-email-marketing-freelancers-2025-12-23.md) | Client Onboarding Process for Email Marketing Freelancers | Instagram | @ethanleblanc___ | 2025-12-23 |
| [a-metrica-mais-importante-no-whatsapp-nao-e-conversao-e-engajamento-2026-01-29.md](../../content-extractor/video-transcripts/a-metrica-mais-importante-no-whatsapp-nao-e-conversao-e-engajamento-2026-01-29.md) | A Métrica Mais Importante no WhatsApp Não é Conversão: É Engajamento | Instagram | @leonardo.barbosagui | 2026-01-29 |
| [instagram-cli-control-instagram-from-terminal-and-automate-with-llms-2026-01-15.md](../../content-extractor/video-transcripts/instagram-cli-control-instagram-from-terminal-and-automate-with-llms-2026-01-15.md) | Instagram CLI: Control Instagram From Your Terminal and Automate With LLMs | Instagram | @nine.agents | 2026-01-15 |
| [everything-you-need-to-know-about-vibe-coding-in-60-seconds-2026-01-30.md](../../content-extractor/video-transcripts/everything-you-need-to-know-about-vibe-coding-in-60-seconds-2026-01-30.md) | Everything You Need to Know About Vibe Coding in 60 Seconds | TikTok | @byjackprice | 2026-01-30 |

