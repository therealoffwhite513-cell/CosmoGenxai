from fastapi import FastAPI
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

import os
import json
import random
from datetime import datetime

app = FastAPI(title="Nexus Sovereign Multi-Engine Backend")

# Enable CORS for the web cockpit
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==== MODELS ====

class BrainRequest(BaseModel):
    input: str
    context: Optional[Dict[str, Any]] = None

class BrainResponse(BaseModel):
    output: str
    engine: str = "NexusBrain"
    tokens: int = 0

class AgentRunRequest(BaseModel):
    agentId: str
    goal: str
    input: Optional[Dict[str, Any]] = None

class AgentRunResponse(BaseModel):
    result: str
    agentId: str
    status: str = "ok"

class WorldStateRequest(BaseModel):
    query: Optional[Dict[str, Any]] = None

class WorldStateResponse(BaseModel):
    state: Dict[str, Any]

class MemoryWriteRequest(BaseModel):
    key: str
    value: Any
    tags: Optional[List[str]] = None

class MemoryQueryRequest(BaseModel):
    query: str

class MemoryQueryResponse(BaseModel):
    results: List[Dict[str, Any]]

class RecursionRunRequest(BaseModel):
    seed: Dict[str, Any]
    depth: int = 1

class RecursionRunResponse(BaseModel):
    layers: List[Dict[str, Any]]

class ParadoxResolveRequest(BaseModel):
    a: Dict[str, Any]
    b: Dict[str, Any]
    context: Optional[Dict[str, Any]] = None

class ParadoxResolveResponse(BaseModel):
    resolution: Dict[str, Any]
    status: str = "resolved"

class MirrorStatusResponse(BaseModel):
    c_drive: str
    d_drive: str
    cloud_sync: str
    omnibloom_sync: str
    last_sync: str
    status: str = "synchronized"

class EngineStatus(BaseModel):
    id: int
    name: str
    status: str
    load: float
    desc: str

class EngineListResponse(BaseModel):
    engines: List[EngineStatus]

class ScriptManifest(BaseModel):
    name: str
    id: str
    version: str
    capabilities: List[str]

class ScriptListResponse(BaseModel):
    scripts: List[ScriptManifest]

# ==== CORE LOGIC & STATE ====

MEMORY_STORE: Dict[str, Any] = {}
WORLD_STATE: Dict[str, Any] = {
    "time": "t0", 
    "zones": ["Core", "Rim", "Void"], 
    "agents": ["Ego", "Body", "Soul"],
    "entropy": 0.42,
    "last_tick": datetime.now().isoformat()
}

SCRIPTS_DIR = "scripts"
if not os.path.exists(SCRIPTS_DIR):
    os.makedirs(SCRIPTS_DIR)
    # Create a default script for demonstration
    default_script = {
        "name": "Neural Core v1",
        "id": "neural_core",
        "version": "1.0.0",
        "capabilities": ["brain.logic", "agent.behavior"]
    }
    with open(os.path.join(SCRIPTS_DIR, "neural_core_manifest.json"), "w") as f:
        json.dump(default_script, f)

def get_loaded_scripts():
    scripts = []
    for filename in os.listdir(SCRIPTS_DIR):
        if filename.endswith("_manifest.json"):
            try:
                with open(os.path.join(SCRIPTS_DIR, filename), "r") as f:
                    scripts.append(ScriptManifest(**json.load(f)))
            except Exception as e:
                print(f"Error loading script {filename}: {e}")
    return scripts

# ==== ENDPOINTS ====

@app.post("/brain/complete", response_model=BrainResponse)
async def brain_complete(req: BrainRequest):
    # Simulate multi-engine reasoning
    engines = ["InfiniteLoop", "RecursiveGen", "ParadoxHarmonizer"]
    selected_engine = random.choice(engines)
    
    # Context-aware logic for Instant Creation Pipeline
    if req.context and req.context.get("source") == "InstantCreationPipeline":
        target_engine = req.context.get("engine", "NexusBrain")
        action = req.context.get("action", "unknown")
        
        if target_engine == "ScriptSynthesizer":
            # Simulate script generation
            script_id = f"gen_{random.randint(100, 999)}"
            new_script = {
                "name": f"Generated Plugin: {req.input[:20]}...",
                "id": script_id,
                "version": "0.1.0",
                "capabilities": ["dynamic.logic", "hot-loaded"]
            }
            with open(os.path.join(SCRIPTS_DIR, f"{script_id}_manifest.json"), "w") as f:
                json.dump(new_script, f)
            
            text = f"[ScriptSynthesizer] Synthesized new plugin '{new_script['name']}'. Hot-loaded into /scripts/."
            return BrainResponse(output=text, engine="ScriptSynthesizer", tokens=len(text.split()))

        if target_engine == "WorldEngine":
            WORLD_STATE["entropy"] = round(WORLD_STATE["entropy"] + 0.05, 4)
            text = f"[WorldEngine] Mutating world state based on intent: {req.input}. Procedural generation active."
            return BrainResponse(output=text, engine="WorldEngine", tokens=len(text.split()))

        if target_engine == "AgentEngine":
            text = f"[AgentEngine] Updating agent behavior mesh. Intent: {req.input}. Neural weights adjusted."
            return BrainResponse(output=text, engine="AgentEngine", tokens=len(text.split()))

        if target_engine == "MissionEngine":
            text = f"[MissionEngine] New mission objective generated: {req.input}. State progression updated."
            return BrainResponse(output=text, engine="MissionEngine", tokens=len(text.split()))

    # Default logic
    intent = "unknown"
    if "spawn" in req.input.lower(): intent = "agent_spawn"
    elif "world" in req.input.lower(): intent = "world_mutation"
    elif "memory" in req.input.lower(): intent = "memory_access"
    
    text = f"[{selected_engine}] Intent: {intent}. Processing: {req.input}. The organism is synchronized."
    return BrainResponse(output=text, engine=selected_engine, tokens=len(text.split()))

@app.post("/agents/run", response_model=AgentRunResponse)
async def agents_run(req: AgentRunRequest):
    # Simulate agent behavior logic
    behaviors = ["exploring", "reasoning", "constructing", "defending"]
    behavior = random.choice(behaviors)
    result = f"Agent {req.agentId} is now {behavior} to achieve: {req.goal}"
    return AgentRunResponse(result=result, agentId=req.agentId)

@app.post("/world/state", response_model=WorldStateResponse)
async def world_state(req: WorldStateRequest):
    # Update entropy on every check
    WORLD_STATE["entropy"] = round(WORLD_STATE["entropy"] + random.uniform(-0.01, 0.01), 4)
    WORLD_STATE["last_tick"] = datetime.now().isoformat()
    return WorldStateResponse(state=WORLD_STATE)

@app.post("/memory/write")
async def memory_write(req: MemoryWriteRequest):
    MEMORY_STORE[req.key] = {"value": req.value, "tags": req.tags or []}
    return {"status": "ok"}

@app.post("/memory/query", response_model=MemoryQueryResponse)
async def memory_query(req: MemoryQueryRequest):
    q = req.query.lower()
    results = [
        {"key": k, **v}
        for k, v in MEMORY_STORE.items()
        if q in k.lower() or q in str(v["value"]).lower()
    ]
    return MemoryQueryResponse(results=results)

@app.post("/recursion/run", response_model=RecursionRunResponse)
async def recursion_run(req: RecursionRunRequest):
    layers = []
    current = req.seed
    for i in range(req.depth):
        current = {"layer": i, "data": current}
        layers.append(current)
    return RecursionRunResponse(layers=layers)

@app.post("/paradox/resolve", response_model=ParadoxResolveResponse)
async def paradox_resolve(req: ParadoxResolveRequest):
    resolution = {"merged": {**req.a, **req.b}, "context": req.context or {}}
    return ParadoxResolveResponse(resolution=resolution)

@app.get("/mirror/status", response_model=MirrorStatusResponse)
async def mirror_status():
    return MirrorStatusResponse(
        c_drive="C:/CosmogenicNexus",
        d_drive="D:/NexusStorage",
        cloud_sync="Active",
        omnibloom_sync="Infinite",
        last_sync="2026-04-01T06:00:00Z"
    )

@app.post("/mirror/sync")
async def mirror_sync():
    return {"status": "ok", "message": "Mirror loop (C→D→Cloud→Omnibloom) completed successfully."}

@app.get("/engines/status", response_model=EngineListResponse)
async def engines_status():
    # Dynamic load simulation
    return EngineListResponse(engines=[
        EngineStatus(id=1, name="Infinite Loop Engine", status="Ticking", load=round(random.uniform(0.01, 0.1), 2), desc="Universal clock, heartbeat"),
        EngineStatus(id=2, name="Recursive Generator", status="Active", load=round(random.uniform(0.05, 0.2), 2), desc="Reality_0 → Reality_∞"),
        EngineStatus(id=3, name="Paradox Harmonizer", status="Stable", load=round(random.uniform(0.02, 0.15), 2), desc="Contradiction resolver"),
        EngineStatus(id=4, name="Zero-Infinity Recursion", status="Balanced", load=round(random.uniform(0.1, 0.3), 2), desc="Null ↔ Potential"),
        EngineStatus(id=5, name="C→D Mirror Logic", status="Bridged", load=round(random.uniform(0.01, 0.05), 2), desc="Bidirectional identity"),
        EngineStatus(id=6, name="Omnibloom Cycle", status="Indexing", load=round(random.uniform(0.15, 0.4), 2), desc="Infinite storage realms"),
        EngineStatus(id=7, name="World Procedural Engine", status="Simulating", load=round(random.uniform(0.3, 0.6), 2), desc="Procedural world generation"),
        EngineStatus(id=8, name="Agent Procedural Engine", status="Active", load=round(random.uniform(0.2, 0.5), 2), desc="Neural behavior generation"),
        EngineStatus(id=9, name="Mission Procedural Engine", status="Idle", load=round(random.uniform(0.0, 0.05), 2), desc="State progression generator"),
        EngineStatus(id=10, name="Encounter Engine", status="Ready", load=round(random.uniform(0.02, 0.1), 2), desc="Dynamic event generation")
    ])

@app.get("/scripts/list", response_model=ScriptListResponse)
async def scripts_list():
    return ScriptListResponse(scripts=get_loaded_scripts())

@app.post("/scripts/reload")
async def scripts_reload():
    return {"status": "ok", "message": "ScriptManager reloaded all plugins."}

if __name__ == "__main__":
    print("Nexus Sovereign AI Engine starting on http://localhost:5050")
    uvicorn.run(app, host="127.0.0.1", port=5050)
