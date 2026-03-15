# Story: LangChain Agent

## Story ID
STORY-FALCON-001.9

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
High (Phase 3)

## Objective
Implement the LangChain.js agent with conversation memory, planning capabilities, and AIOX tool integration.

## Context
The LangChain agent provides the intelligence layer for Falcon, managing conversation context and executing complex multi-step tasks.

## Requirements

### FalconAgent Class (`agent/executor.js`)
- [ ] `constructor(config, tools)` - Accept agent configuration and tools
- [ ] `async initialize()` - Set up LangChain components
- [ ] `async invoke(input)` - Process input and return response
- [ ] `getMemory()` - Return memory instance
- [ ] `clearMemory()` - Clear conversation history
- [ ] `addTool(tool)` - Register new tool

### Agent Configuration
```javascript
{
  memory: {
    type: "buffer",           // buffer | vector | combined
    max_tokens: 4000,
    vector_store: "chroma"    // For long-term memory
  },
  planning: {
    type: "react",            // react | plan_and_execute
    max_iterations: 5,
    verbose: true
  },
  model: {
    provider: "openai",       // openai | google | anthropic
    name: "gpt-4",
    temperature: 0.7
  }
}
```

### Memory Management (`agent/memory.js`)
- [ ] `BufferMemory` - Recent conversation context
- [ ] `VectorStoreMemory` - Long-term semantic memory (optional)
- [ ] `saveMemory(sessionId)` - Persist memory to disk
- [ ] `loadMemory(sessionId)` - Load memory from disk
- [ ] Memory windowing to stay within token limits

### Agent Tools (`agent/tools.js`)
- [ ] `switchCLI` - Switch between Claude/Codex
- [ ] `aiosCommand` - Execute AIOX commands
- [ ] `execCode` - Execute code safely
- [ ] `fileOps` - Read/write files
- [ ] `webSearch` - Search the web (optional)

### Tool Definition Format
```javascript
const switchCLITool = {
  name: "switch_cli",
  description: "Switch between AI CLI providers (claude, codex)",
  parameters: {
    type: "object",
    properties: {
      provider: {
        type: "string",
        enum: ["claude", "codex"],
        description: "The provider to switch to"
      }
    },
    required: ["provider"]
  },
  execute: async (params) => {
    // Implementation
  }
};
```

### ReAct Pattern Implementation
- [ ] Thought: Agent analyzes input
- [ ] Action: Agent selects tool
- [ ] Observation: Tool result
- [ ] Repeat until final answer

## Acceptance Criteria
- [x] Agent processes input and returns response
- [x] Conversation context is maintained across turns
- [x] Tools are correctly invoked when needed
- [x] Memory is persisted between sessions
- [x] Agent handles errors gracefully
- [ ] Verbose mode shows reasoning steps

## File List
- `BF-OS/apps/falcon-voice/agent/executor.js`
- `BF-OS/apps/falcon-voice/agent/memory.js`
- `BF-OS/apps/falcon-voice/agent/tools.js`

## Dependencies
- STORY-FALCON-001.1 (App Structure & Configuration)
- STORY-FALCON-001.8 (CLI Provider Switcher)
- OpenAI API key (or other LLM provider)

## Example Usage
```javascript
const { FalconAgent } = require('./agent/executor');
const { tools } = require('./agent/tools');

const agent = new FalconAgent({
  memory: { type: 'buffer', max_tokens: 4000 },
  planning: { type: 'react', max_iterations: 5 }
}, tools);

await agent.initialize();

// Process input
const response = await agent.invoke("Create a new API endpoint for users");
console.log(response);

// Multi-turn conversation
await agent.invoke("Add authentication to it");
await agent.invoke("Now add tests");

// Clear memory
agent.clearMemory();
```

## Notes
- Start with BufferMemory, add VectorStoreMemory later
- Consider using LangChain's built-in agents
- May need to adjust max_iterations based on complexity
