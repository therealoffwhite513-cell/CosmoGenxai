/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Monitor, 
  Play, 
  Square, 
  Camera, 
  Code2, 
  Terminal, 
  Gamepad2, 
  Package, 
  ExternalLink, 
  Trash2, 
  Cpu, 
  Activity,
  Lock,
  Unlock,
  Settings,
  Circle,
  Clock,
  Zap,
  Globe,
  Users,
  Target,
  Layers,
  HardDrive,
  Microchip,
  Sparkles,
  Send,
  Image as ImageIcon,
  Video as VideoIcon,
  Music as MusicIcon,
  Mic,
  LogOut,
  LogIn,
  User as UserIcon,
  Search,
  MapPin,
  Download,
  Trash2 as TrashIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, ThinkingLevel, GenerateContentResponse } from "@google/genai";
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  Timestamp,
  OperationType,
  handleFirestoreError
} from './firebase';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn } from './lib/utils';

// --- Types & Interfaces ---

type PanelType = 'viewport' | 'orchestrator' | 'agents' | 'missions' | 'scripting' | 'console' | 'plugins' | 'status' | 'hardware' | 'neural' | 'recursion' | 'paradox' | 'settings' | 'mirror';
type CpuTier = 'minimum' | 'recommended' | 'maximum';

interface SovereignConfig {
  enabled: boolean;
  localApiUrl: string;
  brainEndpoint: string;
  agentsEndpoint: string;
  worldEndpoint: string;
  memoryEndpoint: string;
  recursionEndpoint: string;
  status: 'connected' | 'disconnected' | 'error';
}

interface LogEntry {
  id: string;
  timestamp: string;
  type: 'info' | 'error' | 'success' | 'warn' | 'paradox' | 'evolution';
  message: string;
}

interface NexusAgent {
  id: string;
  name: string;
  behavior: string;
  goal: string;
  memory: string[];
  status: 'active' | 'idle' | 'evolving';
}

interface NexusMission {
  id: string;
  title: string;
  objective: string;
  progress: number;
  status: 'active' | 'completed' | 'failed';
}

interface WorldState {
  time: number;
  terrain: string;
  physics: 'standard' | 'recursive' | 'paradoxical';
  entities: number;
}

// --- The Nervous System (Wiring Layer) ---

class EventBus {
  private listeners: Record<string, Function[]> = {};
  
  on(event: string, callback: Function) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }
  
  emit(event: string, data?: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  }
}

const nexusBus = new EventBus();

// --- Components ---

type PipelineStep = 'idle' | 'parsing' | 'selecting' | 'synthesizing' | 'loading' | 'updating';

export default function App() {
  const [activePanel, setActivePanel] = useState<PanelType>('viewport');
  const [pipelineStep, setPipelineStep] = useState<PipelineStep>('idle');
  const [cpuTier, setCpuTier] = useState<CpuTier>('recommended');
  const [sovereign, setSovereign] = useState<SovereignConfig>({
    enabled: false,
    localApiUrl: 'http://localhost:5050',
    brainEndpoint: '/brain',
    agentsEndpoint: '/agents',
    worldEndpoint: '/world',
    memoryEndpoint: '/memory',
    recursionEndpoint: '/recursion',
    status: 'disconnected'
  });
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isProfileLoaded, setIsProfileLoaded] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [fps, setFps] = useState(0);
  const [cpu, setCpu] = useState(0);
  const [gpu, setGpu] = useState(0);
  const [mem, setMem] = useState(0);
  const [disk, setDisk] = useState(0);
  const [hardwareHistory, setHardwareHistory] = useState<any[]>([]);
  
  // --- Neural State ---
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [highThinking, setHighThinking] = useState(false);
  const [searchGrounding, setSearchGrounding] = useState(false);
  const [neuralMode, setNeuralMode] = useState<'chat' | 'analysis' | 'generation'>('chat');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [generatedMusic, setGeneratedMusic] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleInstantCreation = async () => {
    if (!chatInput.trim()) return;

    const input = chatInput;
    const userMessage = { role: 'user' as const, text: input };
    setChatInput('');
    setIsThinking(true);

    // --- Instant Creation Pipeline Simulation ---
    setPipelineStep('parsing');
    addLog(`[Intent Parser] Analyzing NL input: "${input}"`, "info");
    await new Promise(r => setTimeout(r, 600));

    setPipelineStep('selecting');
    addLog(`[Tool Selector] Identifying required engines and tools...`, "info");
    await new Promise(r => setTimeout(r, 600));

    setPipelineStep('synthesizing');
    addLog(`[Script Synthesizer] Generating new plugin logic...`, "info");
    await new Promise(r => setTimeout(r, 800));

    setPipelineStep('loading');
    addLog(`[Hot-Loader] Injecting synthesized scripts into runtime...`, "info");
    await new Promise(r => setTimeout(r, 500));

    setPipelineStep('updating');
    addLog(`[World Updater] Pushing commands to Nexus Core...`, "info");
    await new Promise(r => setTimeout(r, 600));

    setPipelineStep('idle');
    // --------------------------------------------

    try {
      // Save user message to Firestore
      if (user) {
        const chatsRef = collection(db, 'users', user.uid, 'chats');
        await addDoc(chatsRef, {
          uid: user.uid,
          role: 'user',
          text: userMessage.text,
          timestamp: serverTimestamp()
        });
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = highThinking ? "gemini-3.1-pro-preview" : "gemini-3-flash-preview";
      
      const response = await ai.models.generateContent({
        model,
        contents: [...chatMessages, userMessage].map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        })),
        config: {
          systemInstruction: "You are the Nexus Neural Interface, the cognitive core of a sovereign OS organism. You assist the operator with complex reasoning, world simulation, and neural link stabilization. Keep responses concise and technical.",
          ...(highThinking && { thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH } }),
          tools: searchGrounding ? [{ googleSearch: {} }] : undefined
        }
      });

      const aiText = response.text || "Neural link timeout. Please retry.";
      
      // Save AI response to Firestore
      if (user) {
        const chatsRef = collection(db, 'users', user.uid, 'chats');
        await addDoc(chatsRef, {
          uid: user.uid,
          role: 'model',
          text: aiText,
          timestamp: serverTimestamp()
        });
      } else {
        // Fallback for unauthenticated
        setChatMessages(prev => [...prev, { role: 'model', text: aiText }]);
      }
      
      addLog(`Neural Interface: Response generated via ${model}`, "success");
    } catch (err) {
      addLog(`Neural Error: ${err}`, "error");
      setChatMessages(prev => [...prev, { role: 'model', text: "Error: Neural link destabilized." }]);
    } finally {
      setIsThinking(false);
    }
  };
  
  const handleImageGeneration = async (prompt: string) => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          imageConfig: { aspectRatio: "1:1" }
        }
      });
      
      const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
      if (part?.inlineData) {
        setGeneratedImage(`data:image/png;base64,${part.inlineData.data}`);
        addLog("Neural Synthesis: Image generated successfully", "success");
      }
    } catch (err) {
      addLog(`Generation Error: ${err}`, "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVideoGeneration = async (prompt: string) => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-lite-generate-preview',
        prompt,
        config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY! },
        });
        const blob = await response.blob();
        setGeneratedVideo(URL.createObjectURL(blob));
        addLog("Neural Synthesis: Video generated successfully", "success");
      }
    } catch (err) {
      addLog(`Generation Error: ${err}`, "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMusicGeneration = async (prompt: string) => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContentStream({
        model: "lyria-3-clip-preview",
        contents: prompt,
      });

      let audioBase64 = "";
      let mimeType = "audio/wav";

      for await (const chunk of response) {
        const parts = chunk.candidates?.[0]?.content?.parts;
        if (!parts) continue;
        for (const part of parts) {
          if (part.inlineData?.data) {
            if (!audioBase64 && part.inlineData.mimeType) mimeType = part.inlineData.mimeType;
            audioBase64 += part.inlineData.data;
          }
        }
      }

      const binary = atob(audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: mimeType });
      setGeneratedMusic(URL.createObjectURL(blob));
      addLog("Neural Synthesis: Music generated successfully", "success");
    } catch (err) {
      addLog(`Generation Error: ${err}`, "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImageAnalysis = async () => {
    if (!canvasRef.current) return;
    setIsThinking(true);
    try {
      const dataUrl = canvasRef.current.toDataURL('image/png');
      const base64Data = dataUrl.split(',')[1];
      
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            parts: [
              { text: "Analyze this frame from the Nexus Organism viewport. What do you see? Provide a technical summary." },
              { inlineData: { mimeType: "image/png", data: base64Data } }
            ]
          }
        ]
      });
      
      setAnalysisResult(response.text || "Analysis failed.");
      addLog("Neural Analysis: Viewport frame analyzed", "success");
    } catch (err) {
      addLog(`Analysis Error: ${err}`, "error");
    } finally {
      setIsThinking(false);
    }
  };

  const handleTTS = async (text: string) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
        config: {
          responseModalities: ["AUDIO" as any],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          }
        }
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
        audio.play();
        addLog("Neural Interface: TTS synthesis complete", "success");
      }
    } catch (err) {
      addLog(`TTS Error: ${err}`, "error");
    }
  };

  const handleAudioTranscription = async () => {
    addLog("Neural Interface: Audio transcription requires microphone access. Feature pending.", "warn");
  };

  const handleVideoAnalysis = async () => {
    addLog("Neural Interface: Video analysis requires file upload. Feature pending.", "warn");
  };

  // --- 9 Backend Engines (The Organs) ---
  
  // 1. Infinite Loop Engine (The Universal Clock)
  const [clock, setClock] = useState(0);
  
  // 2. Recursion Generator (Nested Realities)
  const [realityDepth, setRealityDepth] = useState(0);
  
  // 3. Evolution Loop (Self-modifying state)
  const [evolutionLevel, setEvolutionLevel] = useState(1);
  
  // 4. Paradox Harmonizer (Conflict Resolution)
  const [paradoxCount, setParadoxCount] = useState(0);
  
  // 5. C→D Mirror Loop (Consciousness Bridge)
  const [egoSync, setEgoSync] = useState(100);
  
  // 6. Omnibloom Engine (Infinite Storage)
  const [storageUsage, setStorageUsage] = useState(0);
  
  // 7. World Engine (State Expansion)
  const [world, setWorld] = useState<WorldState>({
    time: 0,
    terrain: 'Void',
    physics: 'standard',
    entities: 0
  });
  
  // 8. Agent Engine (Spawn & Manage)
  const [agents, setAgents] = useState<NexusAgent[]>([]);
  
  // 9. Mission Engine (Progression)
  const [missions, setMissions] = useState<NexusMission[]>([]);

  const [scriptCode, setScriptCode] = useState(`// Nexus Evolution Script
const w = canvas.width;
const h = canvas.height;
ctx.strokeStyle = '#00ff00';
ctx.lineWidth = 2;
ctx.strokeRect(w/2 - 50, h/2 - 50, 100, 100);
nexusBus.emit('evolution', { level: 0.1 });`);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const requestRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const frameCountRef = useRef<number>(0);

  // --- Helpers ---

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const entry: LogEntry = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toLocaleTimeString(),
      type,
      message,
    };
    setLogs(prev => [entry, ...prev].slice(0, 50));
  }, []);

  // --- Nervous System Integration ---
  
  useEffect(() => {
    const handleEvolution = (data: any) => {
      setEvolutionLevel(prev => prev + (data.level || 0.1));
      if (Math.random() > 0.8) addLog("Evolution loop detected state mutation", "evolution");
    };
    
    const handleParadox = () => {
      setParadoxCount(prev => prev + 1);
      addLog("Paradox Harmonizer resolving truth collision", "paradox");
    };

    nexusBus.on('evolution', handleEvolution);
    nexusBus.on('paradox', handleParadox);
    
    return () => {
      // EventBus cleanup would go here
    };
  }, [addLog]);

  // --- Firebase Auth ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
      if (currentUser) {
        // Load user profile
        const userDoc = doc(db, 'users', currentUser.uid);
        getDoc(userDoc).then((docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.cpuTier) setCpuTier(data.cpuTier as CpuTier);
            if (data.sovereign) setSovereign(data.sovereign as SovereignConfig);
            setIsProfileLoaded(true);
          } else {
            // Create profile
            const initialSovereign: SovereignConfig = {
              enabled: false,
              localApiUrl: 'http://localhost:5050',
              brainEndpoint: '/brain',
              agentsEndpoint: '/agents',
              worldEndpoint: '/world',
              memoryEndpoint: '/memory',
              recursionEndpoint: '/recursion',
              status: 'disconnected'
            };
            setDoc(userDoc, {
              uid: currentUser.uid,
              displayName: currentUser.displayName,
              email: currentUser.email,
              photoURL: currentUser.photoURL,
              cpuTier: 'recommended',
              role: 'operator',
              sovereign: initialSovereign,
              createdAt: serverTimestamp()
            }).then(() => {
              setIsProfileLoaded(true);
            });
          }
        });
      } else {
        setIsProfileLoaded(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setChatMessages([]);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // --- Sync CPU Tier ---
  useEffect(() => {
    if (user && isAuthReady && isProfileLoaded) {
      const userDoc = doc(db, 'users', user.uid);
      setDoc(userDoc, { cpuTier }, { merge: true }).catch(err => 
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`)
      );
    }
  }, [cpuTier, user, isAuthReady, isProfileLoaded]);

  // --- Sync Sovereign Config ---
  useEffect(() => {
    if (user && isAuthReady && isProfileLoaded) {
      const userDoc = doc(db, 'users', user.uid);
      setDoc(userDoc, { sovereign }, { merge: true }).catch(err => 
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`)
      );
    }
  }, [sovereign, user, isAuthReady, isProfileLoaded]);

  // --- Sync Chat History ---
  useEffect(() => {
    if (user && isAuthReady) {
      const chatsRef = collection(db, 'users', user.uid, 'chats');
      const q = query(chatsRef, orderBy('timestamp', 'asc'), limit(50));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const messages = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            role: data.role as 'user' | 'model',
            text: data.text
          };
        });
        setChatMessages(messages);
      }, (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/chats`);
      });
      
      return () => unsubscribe();
    }
  }, [user, isAuthReady]);

  // --- Engine Logic ---

  // 1. Infinite Loop Engine
  useEffect(() => {
    const interval = setInterval(() => {
      setClock(prev => prev + 1);
      setWorld(prev => ({ ...prev, time: prev.time + 0.1 }));
      
      // Mock Hardware Metrics
      const newCpu = Math.floor(Math.random() * 15) + 5;
      const newGpu = Math.floor(Math.random() * 30) + 10;
      const newMem = Math.floor(Math.random() * 200) + 400;
      const newDisk = parseFloat((Math.random() * 5).toFixed(1));
      
      setCpu(newCpu);
      setGpu(newGpu);
      setMem(newMem);
      setDisk(newDisk);

      setHardwareHistory(prev => {
        const newData = [...prev, {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          cpu: newCpu,
          gpu: newGpu,
          mem: newMem,
          disk: newDisk
        }];
        return newData.slice(-20); // Keep last 20 points
      });
      
      // 5. Mirror Loop Sync
      setEgoSync(prev => Math.max(0, Math.min(100, prev + (Math.random() * 2 - 1))));
      
      // Random Paradox
      if (Math.random() > 0.95) nexusBus.emit('paradox');
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // 8. Agent Engine Spawner
  const spawnAgent = () => {
    const newAgent: NexusAgent = {
      id: Math.random().toString(36).substring(7),
      name: `Agent_${Math.floor(Math.random() * 1000)}`,
      behavior: 'Exploration',
      goal: 'Expand World State',
      memory: [],
      status: 'active'
    };
    setAgents(prev => [...prev, newAgent]);
    addLog(`Agent Engine spawned ${newAgent.name}`, "success");
  };

  // 9. Mission Engine
  const startMission = () => {
    const newMission: NexusMission = {
      id: Math.random().toString(36).substring(7),
      title: 'Reality Breach',
      objective: 'Stabilize Recursion Generator',
      progress: 0,
      status: 'active'
    };
    setMissions(prev => [...prev, newMission]);
    addLog(`Mission Engine initiated: ${newMission.title}`, "info");
  };

  // --- Capture Logic ---

  const startCapture = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 60 },
        audio: false
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(console.error);
        setIsCapturing(true);
        addLog("Capture source locked successfully", "success");
      }
    } catch (err) {
      addLog(`Failed to lock capture source: ${err}`, "error");
    }
  }, [addLog]);

  const stopCapture = useCallback(() => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      videoRef.current.removeAttribute('src');
      videoRef.current.load();
      setIsCapturing(false);
      addLog("Capture source released");
    }
  }, [addLog]);

  // --- Recording Logic ---

  const toggleRecording = useCallback(() => {
    if (!isRecording) {
      if (!videoRef.current?.srcObject) {
        addLog("No source to record", "warn");
        return;
      }
      
      const stream = videoRef.current.srcObject as MediaStream;
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nexus_capture_${new Date().getTime()}.webm`;
        a.click();
        chunksRef.current = [];
      };
      
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      addLog("Recording started", "info");
    } else {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      addLog("Recording stopped and saved", "success");
    }
  }, [isRecording, addLog]);

  const takeSnapshot = useCallback(() => {
    if (!canvasRef.current || !videoRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);
    
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `nexus_snapshot_${new Date().getTime()}.png`;
    a.click();
    addLog("Snapshot saved", "success");
  }, [addLog]);

  // --- Animation Loop & Scripting ---

  const processFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !isCapturing) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Update FPS
    const now = performance.now();
    frameCountRef.current++;
    if (now - lastTimeRef.current >= 1000) {
      setFps(Math.round((frameCountRef.current * 1000) / (now - lastTimeRef.current)));
      frameCountRef.current = 0;
      lastTimeRef.current = now;
    }

    // Draw frame to canvas
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    // Run Evolution Loop (Scripting)
    if (scriptCode.trim()) {
      try {
        const runScript = new Function('ctx', 'canvas', 'console', 'nexusBus', scriptCode);
        runScript(ctx, canvas, { log: (msg: any) => addLog(`Script: ${msg}`) }, nexusBus);
      } catch (err) {
        if (Math.random() < 0.01) addLog(`Evolution Error: ${err}`, "error");
      }
    }

    requestRef.current = requestAnimationFrame(processFrame);
  }, [isCapturing, scriptCode, addLog]);

  useEffect(() => {
    if (isCapturing) {
      requestRef.current = requestAnimationFrame(processFrame);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isCapturing, processFrame]);

  return (
    <div className="flex flex-col h-screen bg-[#050505] text-[#e0e0e0] font-sans selection:bg-orange-500/30">
      {/* Header (Performance Overlay & Status) */}
      <header className="h-14 border-b border-white/5 bg-[#0a0a0a] flex items-center px-4 justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]" />
            <h1 className="text-xs font-black tracking-[0.2em] uppercase text-white/90">Nexus Organism</h1>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-6 text-[10px] font-mono text-white/40">
            <span className="flex items-center gap-2">
              <Activity className="w-3 h-3 text-orange-500" />
              CLOCK: <span className="text-white/80">{clock}s</span>
            </span>
            <span className="flex items-center gap-2">
              <Cpu className="w-3 h-3 text-blue-400" />
              CPU: <span className="text-white/80">{cpu}%</span>
            </span>
            <span className="flex items-center gap-2">
              <Package className="w-3 h-3 text-purple-400" />
              MEM: <span className="text-white/80">{mem}MB</span>
            </span>
            <span className="flex items-center gap-2">
              <Activity className="w-3 h-3 text-green-400" />
              FPS: <span className="text-orange-500 font-bold">{fps}</span>
            </span>
            <span className="flex items-center gap-2">
              <Lock className="w-3 h-3 text-purple-400" />
              SYNC: <span className="text-white/80">{egoSync.toFixed(1)}%</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3 pr-4 border-r border-white/5">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold text-white/80">{user.displayName}</span>
                <span className="text-[8px] text-white/20 uppercase tracking-tighter">{user.email}</span>
              </div>
              {user.photoURL ? (
                <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-white/10" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <UserIcon className="w-4 h-4 text-white/20" />
                </div>
              )}
              <button 
                onClick={handleLogout}
                className="p-2 rounded-lg hover:bg-white/5 text-white/20 hover:text-red-400 transition-all"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={handleLogin}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/60 hover:bg-white/10 hover:text-white transition-all"
            >
              <LogIn className="w-4 h-4" />
              Connect Neural ID
            </button>
          )}
          <div className="flex items-center gap-1 bg-white/5 rounded px-2 py-1 border border-white/5">
            <div className={cn("w-1.5 h-1.5 rounded-full", isCapturing ? "bg-green-500 animate-pulse" : "bg-red-500")} />
            <span className="text-[9px] font-bold uppercase tracking-tighter text-white/40">
              {isCapturing ? "Neural Link Active" : "Neural Link Offline"}
            </span>
          </div>
          <button 
            onClick={() => window.open(window.location.href, '_blank', 'width=1280,height=720')}
            className="p-2 rounded hover:bg-white/5 text-white/40 transition-colors"
            title="Detach Viewport"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content (The Cockpit) */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar (Panel Navigation) */}
        <nav className="w-14 border-r border-white/5 bg-[#0a0a0a] flex flex-col items-center py-4 gap-4 shrink-0 overflow-y-auto custom-scrollbar">
          {(['viewport', 'orchestrator', 'agents', 'missions', 'scripting', 'console', 'plugins', 'status', 'hardware', 'neural', 'recursion', 'paradox', 'settings', 'mirror'] as PanelType[]).map((panel) => (
            <button
              key={panel}
              onClick={() => setActivePanel(panel)}
              className={cn(
                "p-3 rounded-lg transition-all relative group shrink-0",
                activePanel === panel ? "bg-orange-500/10 text-orange-500" : "text-white/20 hover:text-white/40"
              )}
              title={panel.toUpperCase()}
            >
              {panel === 'viewport' && <Monitor className="w-5 h-5" />}
              {panel === 'orchestrator' && <Zap className="w-5 h-5" />}
              {panel === 'agents' && <Users className="w-5 h-5" />}
              {panel === 'missions' && <Target className="w-5 h-5" />}
              {panel === 'scripting' && <Code2 className="w-5 h-5" />}
              {panel === 'console' && <Terminal className="w-5 h-5" />}
              {panel === 'plugins' && <Layers className="w-5 h-5" />}
              {panel === 'status' && <Activity className="w-5 h-5" />}
              {panel === 'hardware' && <Cpu className="w-5 h-5" />}
              {panel === 'neural' && <Sparkles className="w-5 h-5" />}
              {panel === 'recursion' && <Circle className="w-5 h-5" />}
              {panel === 'paradox' && <Activity className="w-5 h-5" />}
              {panel === 'settings' && <Settings className="w-5 h-5" />}
              {panel === 'mirror' && <HardDrive className="w-5 h-5" />}
              
              {activePanel === panel && (
                <motion.div layoutId="navIndicator" className="absolute left-0 top-2 bottom-2 w-0.5 bg-orange-500 rounded-r" />
              )}
            </button>
          ))}
        </nav>

        {/* Center: Viewport Panel */}
        <section className="flex-1 flex flex-col bg-black relative group overflow-hidden">
          <div className="flex-1 relative flex items-center justify-center">
            {!isCapturing && (
              <div className="text-center z-10">
                <div className="relative inline-block mb-6">
                  <Monitor className="w-20 h-20 text-white/5" />
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
                    transition={{ duration: 4, repeat: Infinity }}
                    className="absolute inset-0 bg-orange-500/10 blur-2xl rounded-full"
                  />
                </div>
                <p className="text-white/20 text-[10px] font-black uppercase tracking-[0.3em]">Awaiting Neural Input</p>
                <button 
                  onClick={startCapture}
                  className="mt-6 px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-[10px] font-bold uppercase tracking-widest transition-all"
                >
                  Initiate Link
                </button>
              </div>
            )}
            
            <video 
              ref={videoRef} 
              playsInline 
              muted
              className={cn("max-w-full max-h-full object-contain", !isCapturing && "hidden")} 
            />
            
            <canvas 
              ref={canvasRef} 
              className={cn("absolute inset-0 w-full h-full pointer-events-none", !isCapturing && "hidden")} 
            />

            {/* Game Tools Overlay */}
            <AnimatePresence>
              {isCapturing && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 bg-[#0a0a0a]/80 backdrop-blur-xl border border-white/5 rounded-xl shadow-2xl"
                >
                  <button 
                    onClick={stopCapture}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-bold uppercase transition-all"
                    title="Detach Neural Link"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    Detach
                  </button>
                  <div className="w-px h-6 bg-white/10 mx-1" />
                  <button 
                    onClick={toggleRecording}
                    className={cn(
                      "p-2.5 rounded-lg transition-all",
                      isRecording ? "text-red-500 bg-red-500/10" : "text-white/40 hover:bg-white/10"
                    )}
                  >
                    <Circle className={cn("w-4 h-4", isRecording && "fill-current animate-pulse")} />
                  </button>
                  <button 
                    onClick={takeSnapshot}
                    className="p-2.5 rounded-lg text-white/40 hover:bg-white/10"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Instant Creation Bar (Writing Zone) */}
          <div className="border-t border-white/5 bg-[#0a0a0a] p-4 shrink-0">
            {pipelineStep !== 'idle' && (
              <div className="flex items-center gap-3 text-[9px] font-mono text-white/40 mb-3 overflow-hidden">
                <span className={cn("transition-colors", pipelineStep === 'parsing' ? 'text-blue-400 font-bold' : '')}>[Intent Parser]</span> →
                <span className={cn("transition-colors", pipelineStep === 'selecting' ? 'text-purple-400 font-bold' : '')}>[Tool Selector]</span> →
                <span className={cn("transition-colors", pipelineStep === 'synthesizing' ? 'text-green-400 font-bold' : '')}>[Script Synthesizer]</span> →
                <span className={cn("transition-colors", pipelineStep === 'loading' ? 'text-yellow-400 font-bold' : '')}>[Hot-Loader]</span> →
                <span className={cn("transition-colors", pipelineStep === 'updating' ? 'text-red-400 font-bold' : '')}>[World Updater]</span>
              </div>
            )}
            <div className="relative">
              <textarea
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleInstantCreation();
                  }
                }}
                placeholder="Instant Creation Bar (Type commands to synthesize plugins, agents, or worlds...)"
                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 pr-12 text-[11px] text-white/80 placeholder:text-white/20 focus:outline-none focus:border-orange-500/30 resize-none h-14"
              />
              <button 
                onClick={handleInstantCreation}
                disabled={isThinking || !chatInput.trim()}
                className="absolute bottom-2 right-2 p-2 rounded-lg bg-orange-500 text-white hover:bg-orange-400 disabled:opacity-20 disabled:grayscale transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Right Sidebar (Active Panel) */}
        <aside className="w-80 border-l border-white/5 bg-[#0a0a0a] flex flex-col shrink-0">
          <div className="h-12 border-b border-white/5 flex items-center px-4 justify-between">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-white/60">{activePanel}</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => window.open(window.location.href, '_blank', 'width=1280,height=720')}
                className="p-1.5 rounded hover:bg-white/5 text-white/20 hover:text-white/40 transition-all"
                title="Detach Panel View"
              >
                <ExternalLink className="w-3 h-3" />
              </button>
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
                <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
                <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {activePanel === 'orchestrator' && (
              <div className="space-y-6">
                <section>
                  <h3 className="text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] mb-4">Organ-Level Mapping (CPU Wiring)</h3>
                  <div className="space-y-4">
                    {[
                      { name: 'Infinite Loop', status: 'Ticking', level: 100, cpu: '5.0GHz+', desc: 'Universal clock, heartbeat' },
                      { name: 'Recursion Generator', status: `Reality_${realityDepth}`, level: 85, cpu: '8-16 Cores', desc: 'Reality_0 → Reality_N' },
                      { name: 'Evolution Loop', status: `v${evolutionLevel.toFixed(1)}`, level: 60, cpu: '4-6 Threads', desc: 'Self-modifying scripts' },
                      { name: 'Paradox Harmonizer', status: `${paradoxCount} Resolved`, level: 95, cpu: 'Branch Prediction', desc: 'Conflict resolution' },
                      { name: 'C→D Mirror', status: 'Bridged', level: egoSync, cpu: 'I/O Sync', desc: 'Ego ↔ Body bridge' },
                      { name: 'Omnibloom Engine', status: 'Indexing', level: 70, cpu: '8+ Cores', desc: 'Infinite storage' },
                      { name: 'World Engine', status: world.physics, level: 75, cpu: '8-12 Cores', desc: 'Physics simulation' },
                      { name: 'Agent Engine', status: `${agents.length} Active`, level: 50, cpu: '4-8 Threads', desc: 'Neural behaviors' },
                      { name: 'Mission Engine', status: missions.length > 0 ? 'Active' : 'Idle', level: 40, cpu: '1-2 Threads', desc: 'State progression' },
                    ].map((organ) => (
                      <div key={organ.name} className="group space-y-1.5 p-2 rounded hover:bg-white/5 transition-all">
                        <div className="flex justify-between text-[10px] font-mono">
                          <span className="text-white/60 group-hover:text-orange-500 transition-colors">{organ.name}</span>
                          <span className="text-orange-500/80">{organ.status}</span>
                        </div>
                        <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-tighter">
                          <span className="text-white/20">CPU: {organ.cpu}</span>
                          <span className="text-white/10 italic">{organ.desc}</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${organ.level}%` }}
                            className="h-full bg-orange-500/40 group-hover:bg-orange-500 transition-colors"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activePanel === 'agents' && (
              <div className="space-y-4">
                <button 
                  onClick={spawnAgent}
                  className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest rounded transition-all shadow-lg shadow-orange-900/20"
                >
                  Spawn Neural Agent
                </button>
                <div className="space-y-2">
                  {agents.map(agent => (
                    <div key={agent.id} className="p-3 rounded border border-white/5 bg-white/5 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-white/80">{agent.name}</span>
                        <span className="text-[8px] px-1.5 py-0.5 bg-green-500/20 text-green-400 rounded uppercase font-black">Active</span>
                      </div>
                      <p className="text-[9px] text-white/40 font-mono italic">"{agent.goal}"</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePanel === 'missions' && (
              <div className="space-y-4">
                <button 
                  onClick={startMission}
                  className="w-full py-3 border border-white/10 hover:bg-white/5 text-white/60 text-[10px] font-black uppercase tracking-widest rounded transition-all"
                >
                  Initiate Mission
                </button>
                <div className="space-y-3">
                  {missions.map(mission => (
                    <div key={mission.id} className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-3">
                      <div className="flex justify-between items-start">
                        <h4 className="text-[11px] font-bold text-white/90">{mission.title}</h4>
                        <span className="text-[8px] font-black text-orange-500 uppercase tracking-tighter">In Progress</span>
                      </div>
                      <p className="text-[10px] text-white/40 leading-relaxed">{mission.objective}</p>
                      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500 w-1/3" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePanel === 'scripting' && (
              <div className="h-full flex flex-col gap-4">
                <div className="flex-1 relative">
                  <textarea
                    value={scriptCode}
                    onChange={(e) => setScriptCode(e.target.value)}
                    className="w-full h-full bg-black/50 border border-white/5 rounded p-4 font-mono text-[11px] text-orange-200/60 focus:outline-none focus:border-orange-500/30 resize-none custom-scrollbar"
                    spellCheck={false}
                  />
                </div>
                <div className="p-3 rounded bg-white/5 border border-white/5">
                  <p className="text-[9px] text-white/30 leading-relaxed italic">
                    Evolution Loop active. Scripts modify the organism's neural state in real-time.
                  </p>
                </div>
              </div>
            )}

            {activePanel === 'console' && (
              <div className="h-full flex flex-col gap-2 font-mono text-[10px]">
                {logs.map((log) => (
                  <div key={log.id} className="flex gap-3 py-1 border-b border-white/5 last:border-0 opacity-80">
                    <span className="text-white/20 shrink-0">{log.timestamp}</span>
                    <span className={cn(
                      "shrink-0 font-bold uppercase text-[8px]",
                      log.type === 'error' && "text-red-500",
                      log.type === 'success' && "text-green-500",
                      log.type === 'paradox' && "text-purple-400",
                      log.type === 'evolution' && "text-blue-400",
                      log.type === 'info' && "text-white/40"
                    )}>
                      {log.type}
                    </span>
                    <span className="text-white/60 break-all">{log.message}</span>
                  </div>
                ))}
              </div>
            )}
            
            {activePanel === 'status' && (
              <div className="space-y-6">
                <section>
                  <h3 className="text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] mb-4">Nervous System</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { name: 'LoopOrchestrator', status: 'Active' },
                      { name: 'EventBus', status: 'Listening' },
                      { name: 'NeuralMesh', status: 'Synced' },
                      { name: 'Message Queues', status: 'Processing' },
                      { name: 'Signal Router', status: 'Routing' },
                      { name: 'State Sync', status: 'Stable' },
                    ].map(sys => (
                      <div key={sys.name} className="flex justify-between items-center p-2 rounded bg-white/5 border border-white/5">
                        <span className="text-[10px] text-white/60">{sys.name}</span>
                        <span className="text-[8px] font-black text-green-500 uppercase">{sys.status}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activePanel === 'neural' && (
              <div className="h-full flex flex-col">
                <div className="flex items-center gap-2 mb-4 p-1 bg-white/5 rounded-lg border border-white/5">
                  {(['chat', 'analysis', 'generation'] as const).map(mode => (
                    <button
                      key={mode}
                      onClick={() => setNeuralMode(mode)}
                      className={cn(
                        "flex-1 py-1.5 rounded text-[9px] font-black uppercase tracking-widest transition-all",
                        neuralMode === mode ? "bg-orange-500 text-white shadow-lg" : "text-white/20 hover:text-white/40"
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                {neuralMode === 'chat' && (
                  <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 overflow-y-auto space-y-4 mb-4 custom-scrollbar pr-2">
                      {chatMessages.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
                          <Sparkles className="w-12 h-12 mb-4" />
                          <p className="text-[10px] font-black uppercase tracking-widest">Neural Link Ready</p>
                        </div>
                      )}
                      {chatMessages.map((msg, i) => (
                        <div key={i} className={cn(
                          "p-3 rounded-lg text-[11px] leading-relaxed",
                          msg.role === 'user' ? "bg-white/5 border border-white/5 ml-4" : "bg-orange-500/10 border border-orange-500/20 mr-4"
                        )}>
                          <div className="flex justify-between items-start mb-1">
                            <p className={cn(
                              "text-[8px] font-black uppercase",
                              msg.role === 'user' ? "text-white/20" : "text-orange-500/60"
                            )}>
                              {msg.role === 'user' ? "Operator" : "Nexus Neural"}
                            </p>
                            {msg.role === 'model' && (
                              <button 
                                onClick={() => handleTTS(msg.text)}
                                className="p-1 rounded hover:bg-white/10 text-white/20 hover:text-orange-500 transition-all"
                              >
                                <Mic className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <p className="text-white/80 whitespace-pre-wrap">{msg.text}</p>
                        </div>
                      ))}
                      {isThinking && (
                        <div className="flex items-center gap-2 text-orange-500/60 animate-pulse">
                          <div className="w-1.5 h-1.5 rounded-full bg-current" />
                          <div className="w-1.5 h-1.5 rounded-full bg-current" />
                          <div className="w-1.5 h-1.5 rounded-full bg-current" />
                          <span className="text-[9px] font-black uppercase tracking-widest ml-2">Thinking...</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <button 
                          onClick={() => setHighThinking(!highThinking)}
                          className={cn(
                            "flex items-center gap-2 text-[9px] font-black uppercase tracking-tighter transition-all",
                            highThinking ? "text-orange-500" : "text-white/20"
                          )}
                        >
                          <Zap className={cn("w-3 h-3", highThinking && "fill-current")} />
                          High Thinking
                        </button>
                        <button 
                          onClick={() => setSearchGrounding(!searchGrounding)}
                          className={cn(
                            "flex items-center gap-2 text-[9px] font-black uppercase tracking-tighter transition-all",
                            searchGrounding ? "text-blue-400" : "text-white/20"
                          )}
                        >
                          <Globe className={cn("w-3 h-3", searchGrounding && "animate-pulse")} />
                          Search Grounding
                        </button>
                        <button 
                          onClick={async () => {
                            if (!user) return;
                            setChatMessages([]);
                            addLog("Neural Interface: Chat history cleared locally", "info");
                          }}
                          className="flex items-center gap-2 text-[9px] font-black uppercase tracking-tighter text-white/20 hover:text-red-500 transition-all"
                        >
                          <TrashIcon className="w-3 h-3" />
                          Clear
                        </button>
                        <span className="text-[8px] text-white/10 font-mono">
                          {highThinking ? "GEMINI-3.1-PRO" : "GEMINI-3-FLASH"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {neuralMode === 'analysis' && (
                  <div className="space-y-4">
                    <div 
                      onClick={handleImageAnalysis}
                      className="p-8 border-2 border-dashed border-white/5 rounded-xl flex flex-col items-center justify-center text-center hover:border-orange-500/20 transition-all cursor-pointer group"
                    >
                      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:bg-orange-500/10 transition-all">
                        <Camera className="w-6 h-6 text-white/20 group-hover:text-orange-500/60" />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-white/20">Analyze Viewport</p>
                      <p className="text-[8px] text-white/10 mt-2">Neural Scan of current organism state</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={handleAudioTranscription}
                        className="p-3 rounded-lg bg-white/5 border border-white/5 flex flex-col items-center gap-2 hover:bg-white/10 transition-all"
                      >
                        <Mic className="w-4 h-4 text-blue-400" />
                        <span className="text-[8px] font-black uppercase text-white/40">Transcribe Audio</span>
                      </button>
                      <button 
                        onClick={handleVideoAnalysis}
                        className="p-3 rounded-lg bg-white/5 border border-white/5 flex flex-col items-center gap-2 hover:bg-white/10 transition-all"
                      >
                        <VideoIcon className="w-4 h-4 text-purple-400" />
                        <span className="text-[8px] font-black uppercase text-white/40">Analyze Video</span>
                      </button>
                    </div>

                    {analysisResult && (
                      <div className="p-3 rounded-lg bg-orange-500/5 border border-orange-500/10">
                        <p className="text-[8px] font-black uppercase text-orange-500/60 mb-2">Analysis Result</p>
                        <p className="text-[10px] text-white/80 leading-relaxed">{analysisResult}</p>
                      </div>
                    )}
                  </div>
                )}

                {neuralMode === 'generation' && (
                  <div className="space-y-4">
                    <div className="relative">
                      <textarea
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Describe what to synthesize..."
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-[11px] text-white/80 placeholder:text-white/10 focus:outline-none focus:border-orange-500/30 resize-none h-24"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      <button 
                        onClick={() => handleImageGeneration(chatInput)}
                        disabled={isGenerating || !chatInput.trim()}
                        className="w-full p-3 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-between hover:bg-orange-500/20 transition-all disabled:opacity-20"
                      >
                        <div className="flex items-center gap-3">
                          <ImageIcon className="w-4 h-4 text-orange-500" />
                          <span className="text-[9px] font-black uppercase text-white/80">Generate Image</span>
                        </div>
                        <span className="text-[8px] text-white/20">2.5-FLASH</span>
                      </button>
                      <button 
                        onClick={() => handleVideoGeneration(chatInput)}
                        disabled={isGenerating || !chatInput.trim()}
                        className="w-full p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-between hover:bg-purple-500/20 transition-all disabled:opacity-20"
                      >
                        <div className="flex items-center gap-3">
                          <VideoIcon className="w-4 h-4 text-purple-500" />
                          <span className="text-[9px] font-black uppercase text-white/80">Generate Video</span>
                        </div>
                        <span className="text-[8px] text-white/20">VEO-3.1</span>
                      </button>
                      <button 
                        onClick={() => handleMusicGeneration(chatInput)}
                        disabled={isGenerating || !chatInput.trim()}
                        className="w-full p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-between hover:bg-blue-500/20 transition-all disabled:opacity-20"
                      >
                        <div className="flex items-center gap-3">
                          <MusicIcon className="w-4 h-4 text-blue-500" />
                          <span className="text-[9px] font-black uppercase text-white/80">Generate Music</span>
                        </div>
                        <span className="text-[8px] text-white/20">LYRIA-3</span>
                      </button>
                    </div>

                    <AnimatePresence>
                      {isGenerating && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="p-4 rounded-lg bg-white/5 border border-white/5 flex flex-col items-center gap-3"
                        >
                          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                          <p className="text-[9px] font-black uppercase tracking-widest text-orange-500">Neural Synthesis in Progress...</p>
                        </motion.div>
                      )}

                      {generatedImage && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="relative group"
                        >
                          <img src={generatedImage} alt="Generated" className="w-full rounded-lg border border-white/10 shadow-2xl" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <button onClick={() => setGeneratedImage(null)} className="p-2 rounded-full bg-red-500 text-white"><Trash2 className="w-4 h-4" /></button>
                            <a href={generatedImage} download="nexus_synth.png" className="p-2 rounded-full bg-green-500 text-white"><Download className="w-4 h-4" /></a>
                          </div>
                        </motion.div>
                      )}

                      {generatedVideo && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="relative group"
                        >
                          <video src={generatedVideo} controls className="w-full rounded-lg border border-white/10 shadow-2xl" />
                          <button onClick={() => setGeneratedVideo(null)} className="absolute top-2 right-2 p-1 rounded bg-black/60 text-white/60 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                        </motion.div>
                      )}

                      {generatedMusic && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 space-y-2"
                        >
                          <div className="flex justify-between items-center">
                            <span className="text-[8px] font-black uppercase text-blue-500">Generated Audio</span>
                            <button onClick={() => setGeneratedMusic(null)} className="text-white/20 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                          </div>
                          <audio src={generatedMusic} controls className="w-full h-8" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )}
            
            {activePanel === 'hardware' && (
              <div className="space-y-6">
                <section>
                  <h3 className="text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] mb-4">Real-time Telemetry</h3>
                  
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="p-3 rounded-lg bg-white/5 border border-white/5 space-y-1">
                      <div className="flex items-center gap-2 text-blue-400">
                        <Cpu className="w-3 h-3" />
                        <span className="text-[9px] font-bold uppercase">CPU Load</span>
                      </div>
                      <p className="text-xl font-mono font-black text-white/90">{cpu}%</p>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div animate={{ width: `${cpu}%` }} className="h-full bg-blue-500" />
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-white/5 border border-white/5 space-y-1">
                      <div className="flex items-center gap-2 text-orange-400">
                        <Microchip className="w-3 h-3" />
                        <span className="text-[9px] font-bold uppercase">GPU Core</span>
                      </div>
                      <p className="text-xl font-mono font-black text-white/90">{gpu}%</p>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div animate={{ width: `${gpu}%` }} className="h-full bg-orange-500" />
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-white/5 border border-white/5 space-y-1">
                      <div className="flex items-center gap-2 text-purple-400">
                        <Package className="w-3 h-3" />
                        <span className="text-[9px] font-bold uppercase">RAM Usage</span>
                      </div>
                      <p className="text-xl font-mono font-black text-white/90">{mem}MB</p>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div animate={{ width: `${(mem/1000)*100}%` }} className="h-full bg-purple-500" />
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-white/5 border border-white/5 space-y-1">
                      <div className="flex items-center gap-2 text-green-400">
                        <HardDrive className="w-3 h-3" />
                        <span className="text-[9px] font-bold uppercase">Disk I/O</span>
                      </div>
                      <p className="text-xl font-mono font-black text-white/90">{disk}MB/s</p>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div animate={{ width: `${(disk/10)*100}%` }} className="h-full bg-green-500" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="h-32 w-full bg-black/40 rounded-lg border border-white/5 p-2">
                      <p className="text-[8px] font-bold text-white/20 uppercase mb-2">CPU & GPU History</p>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={hardwareHistory}>
                          <defs>
                            <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorGpu" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', fontSize: '8px' }}
                            itemStyle={{ padding: '0px' }}
                          />
                          <Area type="monotone" dataKey="cpu" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCpu)" isAnimationActive={false} />
                          <Area type="monotone" dataKey="gpu" stroke="#f97316" fillOpacity={1} fill="url(#colorGpu)" isAnimationActive={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="h-32 w-full bg-black/40 rounded-lg border border-white/5 p-2">
                      <p className="text-[8px] font-bold text-white/20 uppercase mb-2">Memory & Disk Activity</p>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={hardwareHistory}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', fontSize: '8px' }}
                          />
                          <Line type="monotone" dataKey="mem" stroke="#a855f7" strokeWidth={2} dot={false} isAnimationActive={false} />
                          <Line type="monotone" dataKey="disk" stroke="#22c55e" strokeWidth={2} dot={false} isAnimationActive={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </section>

                <section className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10">
                  <h3 className="text-[9px] font-black text-orange-500 uppercase tracking-[0.2em] mb-4">CPU → Organ Wiring</h3>
                  <div className="space-y-3">
                    {[
                      { organ: 'Infinite Loop', req: 'High Clock (5.0GHz+)', load: 'Single-Core' },
                      { organ: 'Recursion', req: 'Multi-Core Burst', load: 'Parallel' },
                      { organ: 'Paradox', req: 'Branch Prediction', load: 'Logic-Heavy' },
                      { organ: 'Unreal Engine', req: '8-16 Cores / 5GHz', load: 'Extreme' },
                      { organ: 'Cockpit UI', req: '4-6 Cores', load: 'Low Latency' },
                    ].map(wire => (
                      <div key={wire.organ} className="flex items-center gap-3">
                        <div className="w-1 h-1 rounded-full bg-orange-500 animate-pulse" />
                        <div className="flex-1">
                          <div className="flex justify-between text-[9px] font-bold uppercase">
                            <span className="text-white/80">{wire.organ}</span>
                            <span className="text-orange-500/60">{wire.load}</span>
                          </div>
                          <p className="text-[8px] text-white/20 font-mono italic">{wire.req}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] mb-4">CPU Tier Selection</h3>
                  <div className="grid grid-cols-3 gap-2 mb-6">
                    {(['minimum', 'recommended', 'maximum'] as CpuTier[]).map((tier) => (
                      <button
                        key={tier}
                        onClick={() => setCpuTier(tier)}
                        className={cn(
                          "p-2 rounded border text-[9px] font-black uppercase tracking-tighter transition-all",
                          cpuTier === tier 
                            ? "bg-orange-500/20 border-orange-500 text-orange-500" 
                            : "bg-white/5 border-white/5 text-white/20 hover:text-white/40"
                        )}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>

                  <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-4">
                    <div className="flex items-center gap-3">
                      <Cpu className="w-5 h-5 text-orange-500" />
                      <div>
                        <p className="text-[11px] font-bold text-white/90">
                          {cpuTier === 'minimum' && "Ryzen 5 5600X / i5-12600K"}
                          {cpuTier === 'recommended' && "Ryzen 7 7800X3D / i7-13700K"}
                          {cpuTier === 'maximum' && "Ryzen 9 7950X3D / i9-14900K"}
                        </p>
                        <p className="text-[9px] text-white/40 font-mono">
                          {cpuTier === 'minimum' && "6 Cores / 12 Threads / ~4.5 GHz"}
                          {cpuTier === 'recommended' && "8-16 Cores / 16-24 Threads / 5.0+ GHz"}
                          {cpuTier === 'maximum' && "16-24 Cores / 32 Threads / 5.6 GHz"}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="text-[8px] font-black text-green-500 uppercase tracking-widest mb-2">Supported Engines</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {(cpuTier === 'minimum' 
                            ? ["Cockpit", "Viewport", "Basic World", "Agent Engine", "Mission Engine", "Scripting Panel"]
                            : cpuTier === 'recommended'
                            ? ["Cockpit", "Viewport", "Large Worlds", "Swarms", "Mission Engine", "Scripting Panel", "Heavy Recursion", "Real-time Recording", "Unreal + OS + AI Loops"]
                            : ["All 9 Backend Engines", "Wiring Layer", "Cockpit", "Viewport", "Scripting Panel", "Performance Overlay", "Mission Engine", "Agent Engine", "World Engine", "Infinite Loop", "Recursion Generator", "Paradox Harmonizer", "Omnibloom Storage Engine", "Python Frame Scripts", "Unreal Communication", "Storage Sync", "Mirror Loop"]
                          ).map(engine => (
                            <span key={engine} className="px-2 py-0.5 rounded bg-green-500/10 text-green-400 text-[8px] font-bold uppercase border border-green-500/20">
                              {engine}
                            </span>
                          ))}
                        </div>
                      </div>

                      {cpuTier !== 'maximum' && (
                        <div>
                          <h4 className="text-[8px] font-black text-red-500 uppercase tracking-widest mb-2">Bottlenecks</h4>
                          <div className="flex flex-wrap gap-1.5">
                            {(cpuTier === 'minimum'
                              ? ["Heavy Recursion", "Large Worlds", "Multi-Agent Swarms", "Real-time Recording", "Unreal + OS + AI Loops"]
                              : ["Evolution Loop (Max)", "Paradox Harmonizer (Max)", "Python Frame Scripts", "Omnibloom Sync", "Cloud Sync", "C->D Mirror Loop"]
                            ).map(engine => (
                              <span key={engine} className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 text-[8px] font-bold uppercase border border-red-500/20">
                                {engine}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                <section className="p-4 rounded-lg bg-orange-500/5 border border-orange-500/10">
                  <h3 className="text-[9px] font-bold text-orange-500 uppercase tracking-widest mb-2">Parallelism Mapping</h3>
                  <p className="text-[10px] text-white/40 leading-relaxed italic">
                    The OS is a multi-engine organism. It requires high-clock, multi-core throughput not because it's "heavy," but because it's parallel.
                  </p>
                </section>
              </div>
            )}

            {activePanel === 'recursion' && (
              <div className="space-y-6">
                <section>
                  <h3 className="text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] mb-4">Recursion Generator</h3>
                  <p className="text-[10px] text-white/40 leading-relaxed italic mb-4">
                    The engine that spawns engines. Infinite loops of self-improvement and world-building.
                  </p>
                  <div className="p-4 rounded-lg bg-white/5 border border-white/5 flex flex-col items-center justify-center h-32">
                    <Circle className="w-8 h-8 text-orange-500/40 animate-spin-slow mb-2" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Recursion Loop Active</span>
                  </div>
                </section>
              </div>
            )}

            {activePanel === 'paradox' && (
              <div className="space-y-6">
                <section>
                  <h3 className="text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] mb-4">Paradox Harmonizer</h3>
                  <p className="text-[10px] text-white/40 leading-relaxed italic mb-4">
                    Resolving conflicting states and timelines within the organism's memory.
                  </p>
                  <div className="p-4 rounded-lg bg-white/5 border border-white/5">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-bold text-white/80">Timeline Alpha</span>
                      <span className="text-[8px] px-1.5 py-0.5 bg-green-500/20 text-green-400 rounded uppercase font-black">Stable</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-white/80">Timeline Beta</span>
                      <span className="text-[8px] px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded uppercase font-black">Divergent</span>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {activePanel === 'settings' && (
              <div className="space-y-6">
                <section>
                  <h3 className="text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] mb-4">Organism Settings</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded bg-white/5 border border-white/5">
                      <div>
                        <p className="text-[10px] font-bold text-white/80">Sovereign Mode</p>
                        <p className="text-[8px] text-white/40">Enable local execution and autonomy.</p>
                      </div>
                      <button 
                        onClick={() => setSovereign(prev => ({ ...prev, enabled: !prev.enabled }))}
                        className={cn(
                          "w-8 h-4 rounded-full transition-colors relative",
                          sovereign.enabled ? "bg-orange-500" : "bg-white/10"
                        )}
                      >
                        <div className={cn(
                          "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform",
                          sovereign.enabled ? "left-4.5" : "left-0.5"
                        )} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded bg-white/5 border border-white/5">
                      <div>
                        <p className="text-[10px] font-bold text-white/80">Auto-Sync</p>
                        <p className="text-[8px] text-white/40">Sync state to Omnibloom Storage.</p>
                      </div>
                      <button className="w-8 h-4 rounded-full bg-orange-500 relative transition-colors">
                        <div className="absolute top-0.5 left-4.5 w-3 h-3 bg-white rounded-full transition-transform" />
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {activePanel === 'mirror' && (
              <div className="space-y-6">
                <section>
                  <h3 className="text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] mb-4">Mirror Loop (C-&gt;D)</h3>
                  <p className="text-[10px] text-white/40 leading-relaxed italic mb-4">
                    The mechanism for immortality. The organism writes itself to disk, ensuring it survives reboots.
                  </p>
                  <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20 text-center">
                    <HardDrive className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                    <p className="text-[10px] font-bold text-white/80 mb-1">Omnibloom Storage Engine</p>
                    <p className="text-[8px] text-white/40 uppercase tracking-widest">Status: Synchronized</p>
                  </div>
                </section>
              </div>
            )}
          </div>
        </aside>
      </main>

      {/* Footer (Nervous System Status) */}
      <footer className="h-6 border-t border-white/5 bg-[#0a0a0a] flex items-center px-4 justify-between text-[9px] font-bold tracking-widest text-white/20 shrink-0">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2">
            <div className="w-1 h-1 rounded-full bg-green-500" />
            EVENT_BUS: OK
          </span>
          <span className="flex items-center gap-2">
            <div className="w-1 h-1 rounded-full bg-green-500" />
            NEURAL_MESH: SYNCED
          </span>
          <span className="flex items-center gap-2">
            <div className="w-1 h-1 rounded-full bg-orange-500 animate-pulse" />
            SIGNAL_ROUTER: ROUTING
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span>v2.0.0-ORGANISM</span>
          <span className="text-white/10">COSMOGENIC_NEXUS_SYSTEM</span>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}
