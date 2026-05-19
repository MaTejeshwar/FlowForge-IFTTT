import { create } from 'zustand';
import {
  Connection,
  Edge,
  Node,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  EdgeChange,
  NodeChange,
} from '@xyflow/react';

interface HistoryState {
  nodes: Node[];
  edges: Edge[];
}

interface WorkflowState {
  nodes: Node[];
  edges: Edge[];
  history: HistoryState[];
  historyIndex: number;
  isSaving: boolean;
  
  // Actions
  setInitialState: (nodes: Node[], edges: Edge[]) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  updateNodeData: (nodeId: string, data: any) => void;
  addNode: (node: Node) => void;
  deleteNode: (nodeId: string) => void;
  
  // History Operations
  takeSnapshot: () => void;
  undo: () => void;
  redo: () => void;
  
  // Save State
  setSaving: (saving: boolean) => void;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  history: [],
  historyIndex: -1,
  isSaving: false,

  setInitialState: (nodes, edges) => {
    set({
      nodes,
      edges,
      history: [{ nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) }],
      historyIndex: 0,
    });
  },

  onNodesChange: (changes) => {
    const newNodes = applyNodeChanges(changes, get().nodes);
    set({ nodes: newNodes });
  },

  onEdgesChange: (changes) => {
    const newEdges = applyEdgeChanges(changes, get().edges);
    set({ edges: newEdges });
  },

  onConnect: (connection) => {
    const sourceHandle = connection.sourceHandle || 'output';
    const targetHandle = connection.targetHandle || 'input';
    
    // Create new edge with correct custom handles if provided
    const newEdge: Edge = {
      id: `e-${connection.source}-${connection.target}-${sourceHandle}-${targetHandle}`,
      source: connection.source,
      target: connection.target,
      sourceHandle,
      targetHandle,
      animated: true,
      style: { stroke: '#6366f1', strokeWidth: 2 },
    };

    const newEdges = addEdge(newEdge, get().edges);
    set({ edges: newEdges });
    get().takeSnapshot();
  },

  updateNodeData: (nodeId, data) => {
    const newNodes = get().nodes.map((node) => {
      if (node.id === nodeId) {
        return {
          ...node,
          data: {
            ...node.data,
            ...data,
          },
        };
      }
      return node;
    });

    set({ nodes: newNodes });
    get().takeSnapshot();
  },

  addNode: (node) => {
    set({ nodes: [...get().nodes, node] });
    get().takeSnapshot();
  },

  deleteNode: (nodeId) => {
    // Delete node and any connected edges
    set({
      nodes: get().nodes.filter((node) => node.id !== nodeId),
      edges: get().edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId),
    });
    get().takeSnapshot();
  },

  takeSnapshot: () => {
    const { nodes, edges, history, historyIndex } = get();
    
    // Create clean copies of the state
    const cleanNodes = JSON.parse(JSON.stringify(nodes));
    const cleanEdges = JSON.parse(JSON.stringify(edges));

    // Remove any redo history if we made a new action
    const slicedHistory = history.slice(0, historyIndex + 1);
    
    // Max history depth of 50
    if (slicedHistory.length >= 50) {
      slicedHistory.shift();
    }

    set({
      history: [...slicedHistory, { nodes: cleanNodes, edges: cleanEdges }],
      historyIndex: slicedHistory.length,
    });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const snapshot = history[prevIndex];
      set({
        nodes: JSON.parse(JSON.stringify(snapshot.nodes)),
        edges: JSON.parse(JSON.stringify(snapshot.edges)),
        historyIndex: prevIndex,
      });
    }
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const snapshot = history[nextIndex];
      set({
        nodes: JSON.parse(JSON.stringify(snapshot.nodes)),
        edges: JSON.parse(JSON.stringify(snapshot.edges)),
        historyIndex: nextIndex,
      });
    }
  },

  setSaving: (saving) => set({ isSaving: saving }),
}));
