# NEXUS OS CANONICAL SPEC v1.0
## The Law of the Sovereign Organism

### 1. System Architecture Overview
The Nexus Organism is a local-first, offline-sovereign intelligence system designed for world-building, agent orchestration, and recursive reasoning.

```text
[ User: Voice + Keyboard ]
              ↓
      ┌───────────────────┐
      │  Nexus Front Seat │  (Native Desktop Cockpit / Electron)
      │  (Operator UI)    │
      └────────┬──────────┘
               │
               │ Local Calls (HTTP / IPC)
               ↓
      ┌───────────────────┐
      │    Nexus Core     │  (Multi-Engine Brain / FastAPI)
      │  /brain /agents   │
      │  /world /memory   │
      │  /recursion       │
      │  /paradox /mirror │
      │  + ScriptManager  │  (Drag & Drop Plugins)
      └────────┬──────────┘
               │
               │ Game Commands / Data
               ↓
      ┌───────────────────┐
      │   Game Runtime    │  (Unreal Engine / Custom Engine)
      │  Live World       │
      │  Agents, Missions │
      └────────┬──────────┘
               │
               │ Video / Telemetry
               ↓
      ┌───────────────────┐
      │  Game Monitor     │  (Live Viewport in Cockpit)
      └───────────────────┘
```

### 2. Nexus Core (The Brain)
A long-lived local service (FastAPI) managing the following sovereign endpoints:

*   **Brain**: `/brain/complete` - Main reasoning, intent parsing, and orchestration.
*   **Agents**: `/agents/run` - Execution of specific agent behaviors and goals.
*   **World**: `/world/state` - Real-time model of the simulated environment.
*   **Memory**: `/memory/write`, `/memory/query` - Omnibloom-style persistent storage.
*   **Recursion**: `/recursion/run` - Nested reality simulations and multi-step logic.
*   **Paradox**: `/paradox/resolve` - Conflict resolution and engine harmonization.
*   **Mirror**: `/mirror/status`, `/mirror/sync` - C→D→Cloud data wiring.
*   **Scripts**: `/scripts/reload`, `/scripts/list` - Plugin management.

### 3. Script / Plugin System
Located at `NexusRoot/scripts/`.
*   **Structure**: Each plugin is a folder containing `manifest.json` and `main.py`.
*   **Manifest**: Declares `name`, `id`, `version`, and `capabilities` (e.g., `["agent.behavior", "world.mutator"]`).
*   **ScriptManager**: Watches the folder for changes, hot-reloads logic, and registers hooks (e.g., `on_agent_decide`, `on_world_tick`).

### 4. Nexus Front Seat (The Cockpit)
A native desktop operator console (not a web app) providing:
*   **Console/Chat**: Direct interface with `/brain/complete`.
*   **Voice Panel**: Local STT loop for hands-free orchestration.
*   **Agents/World/Memory Panels**: Direct control over Core models.
*   **Recursion/Paradox Panels**: Visualization of high-level cognitive states.
*   **Scripts Panel**: Drag-and-drop zone for evolving the organism's intelligence.
*   **Game Monitor**: Embedded live viewport of the Game Runtime.

### 5. Game Runtime & Monitor
*   **Role**: Executes the physical world (levels, physics, combat).
*   **Integration**: Receives high-level commands from Core; sends back world snapshots and telemetry.
*   **Monitor**: A captured feed or embedded viewport allowing the operator to watch the world change in real-time as commands are issued.

### 6. Storage & Sovereignty (C → D → Cloud)
*   **D Drive (Body)**: Real project storage, raw assets, and saves.
*   **C Drive (Ego)**: OS projection, shortcuts, and UI redirections.
*   **Cloud (Afterlife)**: Optional Omnibloom sync for multi-device persistence.
*   **Sovereignty**: All core loops run offline. The operator owns the data, the models, and the output.

### 7. The Evolution Loop
1.  **Idea**: Operator writes a Python script for a new behavior.
2.  **Injection**: Script is dragged into the Cockpit.
3.  **Assimilation**: Core's ScriptManager hot-reloads the logic.
4.  **Manifestation**: The Game Runtime immediately reflects the new intelligence—no restart required.
