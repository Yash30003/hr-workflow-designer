// Workflow node types
export type NodeType = 'start' | 'task' | 'approval' | 'automatedStep' | 'end';

// Metadata key-value pairs
export interface Metadata {
  [key: string]: string | number | boolean;
}

// Base node data structure
export interface BaseNodeData {
  id: string;
  type: NodeType;
  title: string;
  metadata?: Metadata;
  createdAt: number;
  updatedAt: number;
}

// Start Node
export interface StartNodeData extends BaseNodeData {
  type: 'start';
  title: string;
  metadata?: Metadata;
}

// Task Node
export interface TaskNodeData extends BaseNodeData {
  type: 'task';
  title: string;
  description?: string;
  assignee?: string;
  dueDate?: string;
  customFields?: Metadata;
}

// Approval Node
export interface ApprovalNodeData extends BaseNodeData {
  type: 'approval';
  title: string;
  approverRole: string; // e.g., "Manager", "HRBP", "Director"
  autoApproveThreshold?: number; // approval score threshold
}

// Automated Step Node
export interface AutomatedStepNodeData extends BaseNodeData {
  type: 'automatedStep';
  title: string;
  actionId: string; // reference to action from API
  actionParams?: Metadata;
}

// End Node
export interface EndNodeData extends BaseNodeData {
  type: 'end';
  title: string;
  endMessage?: string;
  includeSummary?: boolean;
}

// Union of all node data types
export type NodeData = StartNodeData | TaskNodeData | ApprovalNodeData | AutomatedStepNodeData | EndNodeData;

// Workflow Edge
export interface WorkflowEdge {
  id: string;
  source: string; // node id
  target: string; // node id
  label?: string;
  createdAt: number;
}

// Complete Workflow
export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: NodeData[];
  edges: WorkflowEdge[];
  createdAt: number;
  updatedAt: number;
}

// Automation action definition from API
export interface AutomationAction {
  id: string;
  label: string;
  description?: string;
  params: string[]; // parameter names
  category?: string;
}

// Workflow simulation step
export interface SimulationStep {
  nodeId: string;
  nodeTitle: string;
  nodeType: NodeType;
  status: 'pending' | 'running' | 'completed' | 'error';
  message: string;
  timestamp: number;
  result?: any;
}

// Workflow simulation result
export interface SimulationResult {
  workflowId: string;
  status: 'success' | 'error' | 'validation_failed';
  steps: SimulationStep[];
  executionTime: number;
  errorMessage?: string;
  validationErrors?: string[];
}

// Node form values (for editing)
export interface NodeFormValues {
  title: string;
  [key: string]: any;
}
