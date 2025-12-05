import { create } from 'zustand';
import { Workflow, NodeData, WorkflowEdge } from '../types/workflow';
import { generateId, createDefaultNode } from '../utils/nodeUtils';

interface WorkflowStore {
  workflow: Workflow;
  selectedNodeId: string | null;
  
  // Actions
  setWorkflow: (workflow: Workflow) => void;
  addNode: (nodeType: string, position: { x: number; y: number }) => void;
  updateNode: (nodeId: string, data: Partial<NodeData>) => void;
  deleteNode: (nodeId: string) => void;
  setSelectedNode: (nodeId: string | null) => void;
  
  addEdge: (source: string, target: string) => void;
  deleteEdge: (edgeId: string) => void;
  
  resetWorkflow: () => void;
}

const createInitialWorkflow = (): Workflow => ({
  id: generateId(),
  name: 'New Workflow',
  description: 'Untitled workflow',
  nodes: [],
  edges: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

export const useWorkflowStore = create<WorkflowStore>((set) => ({
  workflow: createInitialWorkflow(),
  selectedNodeId: null,

  setWorkflow: (workflow) =>
    set({
      workflow: {
        ...workflow,
        updatedAt: Date.now(),
      },
    }),

  addNode: (nodeType, position) =>
    set((state) => {
      const newNode = createDefaultNode(
        nodeType as any,
        position.x,
        position.y
      );

      return {
        workflow: {
          ...state.workflow,
          nodes: [...state.workflow.nodes, newNode],
          updatedAt: Date.now(),
        },
      };
    }),

  updateNode: (nodeId, data) =>
    set((state) => {
      const nodes = state.workflow.nodes.map((node) =>
        node.id === nodeId
          ? ({
              ...node,
              ...data,
              updatedAt: Date.now(),
            } as NodeData)
          : node
      );

      return {
        workflow: {
          ...state.workflow,
          nodes,
          updatedAt: Date.now(),
        },
      } as Partial<WorkflowStore>;
    }),

  deleteNode: (nodeId) =>
    set((state) => {
      const nodes = state.workflow.nodes.filter((n) => n.id !== nodeId);
      const edges = state.workflow.edges.filter(
        (e) => e.source !== nodeId && e.target !== nodeId
      );

      return {
        workflow: {
          ...state.workflow,
          nodes,
          edges,
          updatedAt: Date.now(),
        },
        selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
      };
    }),

  setSelectedNode: (nodeId) => set({ selectedNodeId: nodeId }),

  addEdge: (source, target) =>
    set((state) => {
      // Check if edge already exists
      const edgeExists = state.workflow.edges.some(
        (e) => e.source === source && e.target === target
      );

      if (edgeExists) return state;

      const newEdge: WorkflowEdge = {
        id: generateId(),
        source,
        target,
        createdAt: Date.now(),
      };

      return {
        workflow: {
          ...state.workflow,
          edges: [...state.workflow.edges, newEdge],
          updatedAt: Date.now(),
        },
      };
    }),

  deleteEdge: (edgeId) =>
    set((state) => ({
      workflow: {
        ...state.workflow,
        edges: state.workflow.edges.filter((e) => e.id !== edgeId),
        updatedAt: Date.now(),
      },
    })),

  resetWorkflow: () =>
    set({
      workflow: createInitialWorkflow(),
      selectedNodeId: null,
    }),
}));
