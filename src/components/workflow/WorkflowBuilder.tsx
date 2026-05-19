'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkflowStore } from '@/store/workflowStore';
import { TriggerNode, ConditionNode, ActionNode } from './nodes/CustomNodes';
import SidebarConfig from './SidebarConfig';
import SimulationPanel from './SimulationPanel';

import {
  ArrowLeft,
  Save,
  Copy,
  Undo2,
  Redo2,
  Play,
  Settings,
  Plus,
  Loader2,
  CheckCircle,
  FileCheck,
  Power,
  Layers,
} from 'lucide-react';

const nodeTypes = {
  triggerNode: TriggerNode,
  conditionNode: ConditionNode,
  actionNode: ActionNode,
};

interface WorkflowBuilderProps {
  workflowId: string;
}

function BuilderContent({ workflowId }: WorkflowBuilderProps) {
  const router = useRouter();
  
  // Zustand Store binding
  const {
    nodes,
    edges,
    isSaving,
    setInitialState,
    onNodesChange,
    onEdgesChange,
    onConnect,
    updateNodeData,
    addNode,
    deleteNode,
    undo,
    redo,
    takeSnapshot,
    setSaving,
  } = useWorkflowStore();

  const [workflow, setWorkflow] = useState<any>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showSimPanel, setShowSimPanel] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'IDLE' | 'SAVING' | 'SAVED' | 'ERROR'>('IDLE');
  
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoad = useRef(true);

  // Fetch workflow from API
  useEffect(() => {
    async function loadWorkflow() {
      try {
        const res = await fetch(`/api/workflows/${workflowId}`);
        if (!res.ok) throw new Error('Workflow not found');
        const data = await res.json();
        
        setWorkflow(data);
        setName(data.name);
        setDescription(data.description || '');
        setIsActive(data.isActive);
        
        // Load nodes and edges into Zustand store
        const loadedNodes = data.nodes ? JSON.parse(data.nodes) : [];
        const loadedEdges = data.edges ? JSON.parse(data.edges) : [];
        setInitialState(loadedNodes, loadedEdges);
        
        // Mark load complete
        setTimeout(() => {
          isInitialLoad.current = false;
        }, 100);
      } catch (err) {
        console.error(err);
      }
    }
    loadWorkflow();
  }, [workflowId, setInitialState]);

  // Save changes to API
  const handleSave = useCallback(
    async (silent = false) => {
      if (!silent) setSaveStatus('SAVING');
      setSaving(true);

      try {
        const res = await fetch(`/api/workflows/${workflowId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name,
            description,
            isActive,
            nodes,
            edges,
          }),
        });

        if (!res.ok) throw new Error('Failed to save workflow');
        
        if (!silent) {
          setSaveStatus('SAVED');
          setTimeout(() => setSaveStatus('IDLE'), 2000);
        }
      } catch (err) {
        console.error(err);
        if (!silent) setSaveStatus('ERROR');
      } finally {
        setSaving(false);
      }
    },
    [workflowId, name, description, isActive, nodes, edges, setSaving]
  );

  // Auto-save logic debouncer
  useEffect(() => {
    // Skip auto-save on initial API fetch
    if (isInitialLoad.current) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    setSaveStatus('SAVING');
    autoSaveTimerRef.current = setTimeout(() => {
      handleSave(true).then(() => {
        setSaveStatus('SAVED');
        setTimeout(() => setSaveStatus('IDLE'), 1500);
      });
    }, 2000); // Auto save 2 seconds after last change

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [nodes, edges, name, description, isActive, handleSave]);

  // Duplicate workflow
  const handleDuplicate = async () => {
    try {
      setSaveStatus('SAVING');
      const res = await fetch(`/api/workflows/${workflowId}/duplicate`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = await res.json();
        setSaveStatus('SAVED');
        router.push(`/workflows/${data.id}`);
      } else {
        setSaveStatus('ERROR');
      }
    } catch (e) {
      console.error(e);
      setSaveStatus('ERROR');
    }
  };

  // Click handler to select node
  const onNodeClick = (_: any, node: Node) => {
    setSelectedNodeId(node.id);
  };

  const onPaneClick = () => {
    setSelectedNodeId(null);
  };

  // Add new nodes manually
  const handleAddCondition = () => {
    const id = `condition-${Date.now().toString().slice(-4)}`;
    const newNode: Node = {
      id,
      type: 'conditionNode',
      position: { x: 200 + Math.random() * 100, y: 250 + Math.random() * 50 },
      data: {
        label: 'New Condition Check',
        field: 'score',
        operator: 'GREATER_THAN',
        value: '90',
      },
    };
    addNode(newNode);
  };

  const handleAddAction = () => {
    const id = `action-${Date.now().toString().slice(-4)}`;
    const newNode: Node = {
      id,
      type: 'actionNode',
      position: { x: 200 + Math.random() * 100, y: 380 + Math.random() * 50 },
      data: {
        label: 'New Action Step',
        type: 'SEND_EMAIL',
        config: {
          subject: 'Custom Subject Line',
          body: 'Hello {{name}}, this is your automated notification.',
        },
      },
    };
    addNode(newNode);
  };

  // Load preset workflow templates
  const handleApplyTemplate = (templateType: string) => {
    let templateNodes: Node[] = [];
    let templateEdges: Edge[] = [];

    const triggerNode = nodes.find((n) => n.type === 'triggerNode');
    const triggerId = triggerNode?.id || 'node-trigger';

    if (templateType === 'FAILED_QUIZ') {
      templateNodes = [
        {
          id: triggerId,
          type: 'triggerNode',
          position: { x: 250, y: 50 },
          data: { label: 'Quiz Score Submitted', type: 'QUIZ_SUBMITTED', config: {} },
        },
        {
          id: 'condition-fail',
          type: 'conditionNode',
          position: { x: 250, y: 180 },
          data: { label: 'Score < 70%', field: 'score', operator: 'LESS_THAN', value: '70' },
        },
        {
          id: 'action-alert',
          type: 'actionNode',
          position: { x: 100, y: 320 },
          data: { label: 'Send Warning Email', type: 'SEND_EMAIL', config: { subject: 'Improve your score', body: 'Hi {{name}}, we noticed you scored below passing score on this quiz. Let us review modules together!' } },
        },
        {
          id: 'action-notify-admin',
          type: 'actionNode',
          position: { x: 400, y: 320 },
          data: { label: 'Log Admin Alert', type: 'SEND_NOTIFICATION', config: { message: 'Student {{name}} needs academic support.' } },
        },
      ];

      templateEdges = [
        { id: 'e-t-cf', source: triggerId, target: 'condition-fail', sourceHandle: 'output', targetHandle: 'input', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
        { id: 'e-cf-a1', source: 'condition-fail', target: 'action-alert', sourceHandle: 'true', targetHandle: 'input', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
        { id: 'e-cf-a2', source: 'condition-fail', target: 'action-notify-admin', sourceHandle: 'true', targetHandle: 'input', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
      ];
    } else if (templateType === 'WELCOME_ONBOARD') {
      templateNodes = [
        {
          id: triggerId,
          type: 'triggerNode',
          position: { x: 250, y: 50 },
          data: { label: 'Student Enrolled', type: 'STUDENT_ENROLLED', config: {} },
        },
        {
          id: 'action-welcome-email',
          type: 'actionNode',
          position: { x: 250, y: 180 },
          data: { label: 'Send Welcome Email', type: 'SEND_EMAIL', config: { subject: 'Welcome to the Academy!', body: 'Hi {{name}}, we are excited to have you on board! Let us start with Module 1.' } },
        },
        {
          id: 'action-unlock-m1',
          type: 'actionNode',
          position: { x: 250, y: 300 },
          data: { label: 'Unlock Module 1', type: 'UNLOCK_MODULE', config: { courseName: 'Full-Stack Web Development', moduleNumber: 1 } },
        },
      ];

      templateEdges = [
        { id: 'e-t-w', source: triggerId, target: 'action-welcome-email', sourceHandle: 'output', targetHandle: 'input', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
        { id: 'e-w-u', source: 'action-welcome-email', target: 'action-unlock-m1', sourceHandle: 'output', targetHandle: 'input', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
      ];
    }

    if (templateNodes.length > 0) {
      setInitialState(templateNodes, templateEdges);
      takeSnapshot();
    }
  };

  const selectedNode = selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) || null : null;
  const triggerNode = nodes.find((n) => n.type === 'triggerNode');
  const triggerType = (triggerNode?.data?.type as string) || 'QUIZ_SUBMITTED';

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* 1. BUILDER TOP TOOLBAR */}
      <header className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-900 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/dashboard')}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          
          <div className="h-4 w-[1px] bg-slate-800" />
          
          <div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-transparent border-b border-transparent hover:border-slate-800 focus:border-indigo-500 font-bold text-sm text-white focus:outline-none py-0.5 px-1 rounded transition-all"
                placeholder="Workflow Name"
              />
              
              <button
                onClick={() => setIsActive(!isActive)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-lg shadow-emerald-500/5'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <Power className="h-2.5 w-2.5" />
                {isActive ? 'Active' : 'Disabled'}
              </button>
            </div>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-transparent text-xs text-slate-500 focus:outline-none border-b border-transparent hover:border-slate-900 focus:border-slate-800 w-96 py-0.5 px-1 block mt-0.5 font-medium truncate"
              placeholder="Add description..."
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Save Status Indicators */}
          <div className="text-xs font-medium text-slate-500 mr-2 flex items-center gap-1.5 select-none font-mono">
            {saveStatus === 'SAVING' && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                <span>Autosaving...</span>
              </>
            )}
            {saveStatus === 'SAVED' && (
              <>
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">All changes saved</span>
              </>
            )}
            {saveStatus === 'ERROR' && (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                <span className="text-rose-400">Save failed</span>
              </>
            )}
            {saveStatus === 'IDLE' && <span>Changes autosave</span>}
          </div>

          {/* Undo/Redo */}
          <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-850">
            <button
              onClick={undo}
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-all cursor-pointer"
              title="Undo"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={redo}
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-all cursor-pointer"
              title="Redo"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            onClick={handleDuplicate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 hover:text-white text-xs font-semibold cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5" />
            Duplicate
          </button>

          <button
            onClick={() => setShowSimPanel(!showSimPanel)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-all ${
              showSimPanel
                ? 'bg-indigo-600 border-indigo-500 text-white'
                : 'bg-slate-900 border-slate-800 text-indigo-400 hover:bg-indigo-950/20'
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-indigo-400/20" />
            Test Simulation
          </button>

          <button
            onClick={() => handleSave(false)}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-950 text-xs font-semibold cursor-pointer border border-transparent disabled:bg-slate-800 disabled:text-slate-500"
          >
            <Save className="h-3.5 w-3.5" />
            Save Now
          </button>
        </div>
      </header>

      {/* 2. MAIN CANVAS WORKSPACE */}
      <div className="flex flex-1 relative overflow-hidden">
        {/* Left Toolbar Drawer: Node adder and templates */}
        <aside className="w-56 bg-slate-950 border-r border-slate-900 flex flex-col p-4 space-y-5 z-10">
          <div>
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Add Visual Nodes</h4>
            <div className="space-y-2">
              <button
                onClick={handleAddCondition}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-left hover:border-amber-500/40 hover:bg-amber-950/5 group text-xs transition-all cursor-pointer font-medium"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-amber-500/10 text-amber-400 text-[10px] font-bold">IF</span>
                  Condition Node
                </div>
                <Plus className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-300" />
              </button>

              <button
                onClick={handleAddAction}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-left hover:border-emerald-500/40 hover:bg-emerald-950/5 group text-xs transition-all cursor-pointer font-medium"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">THEN</span>
                  Action Node
                </div>
                <Plus className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-300" />
              </button>
            </div>
          </div>

          <div className="border-t border-slate-900 pt-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Layers className="h-3 w-3 text-indigo-400" />
              Preset Templates
            </h4>
            
            <div className="space-y-2">
              <button
                onClick={() => handleApplyTemplate('WELCOME_ONBOARD')}
                className="w-full text-left p-2.5 bg-slate-900/60 hover:bg-slate-900 rounded-lg border border-slate-850 hover:border-indigo-500/30 transition-all text-xs cursor-pointer"
              >
                <div className="font-semibold text-white">Student Welcome</div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">Sends a welcome email and unlocks module 1.</div>
              </button>

              <button
                onClick={() => handleApplyTemplate('FAILED_QUIZ')}
                className="w-full text-left p-2.5 bg-slate-900/60 hover:bg-slate-900 rounded-lg border border-slate-850 hover:border-indigo-500/30 transition-all text-xs cursor-pointer"
              >
                <div className="font-semibold text-white">Failed Quiz Alert</div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">Email warning and admin alert when score &lt; 70%.</div>
              </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-end">
            <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-3 text-[10px] text-slate-500 leading-normal">
              <p className="font-semibold text-slate-400 mb-1">Canvas Shortcuts:</p>
              <ul className="list-disc pl-3.5 space-y-1">
                <li>Double click edge to delete</li>
                <li>Press Del to delete nodes</li>
                <li>Drag from circles to link</li>
              </ul>
            </div>
          </div>
        </aside>

        {/* Visual React Flow Canvas */}
        <main className="flex-1 h-full relative bg-slate-950">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            className="transition-colors duration-300"
          >
            <Background color="#1e293b" gap={20} size={1} />
            <Controls className="bg-slate-900 border border-slate-800 text-slate-100 rounded-lg overflow-hidden [&>button]:border-slate-800 [&>button]:bg-slate-900 [&>button]:text-slate-100 [&>button:hover]:bg-slate-850" />
            <MiniMap
              className="border border-slate-900 bg-slate-950 rounded-xl overflow-hidden shadow-2xl"
              nodeColor={() => '#1e293b'}
              maskColor="rgba(15, 23, 42, 0.7)"
              style={{ background: '#020617', width: 140, height: 100 }}
            />
          </ReactFlow>

          {/* Interactive Live Simulation Drawer */}
          {showSimPanel && (
            <div className="absolute bottom-4 left-4 right-4 z-20 transition-all duration-300 animate-in slide-in-from-bottom">
              <SimulationPanel workflowId={workflowId} triggerType={triggerType} />
            </div>
          )}
        </main>

        {/* Sidebar Configuration Panel */}
        <SidebarConfig
          selectedNode={selectedNode}
          onUpdateNode={updateNodeData}
          onDeleteNode={deleteNode}
        />
      </div>
    </div>
  );
}

export default function WorkflowBuilder({ workflowId }: WorkflowBuilderProps) {
  return (
    <ReactFlowProvider>
      <BuilderContent workflowId={workflowId} />
    </ReactFlowProvider>
  );
}
