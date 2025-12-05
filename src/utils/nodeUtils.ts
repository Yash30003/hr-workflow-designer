import {
  NodeData,
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomatedStepNodeData,
  EndNodeData,
  NodeType,
} from '../types/workflow';

export const generateId = (): string => {
  return `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const createDefaultNode = (
  type: NodeType,
  x: number = 0,
  y: number = 0
): NodeData => {
  const now = Date.now();
  const id = generateId();

  const baseData = {
    id,
    x,
    y,
    createdAt: now,
    updatedAt: now,
  };

  switch (type) {
    case 'start':
      return {
        ...baseData,
        type: 'start',
        title: 'Start',
        metadata: {},
      } as StartNodeData;

    case 'task':
      return {
        ...baseData,
        type: 'task',
        title: 'New Task',
        description: '',
        assignee: '',
        dueDate: '',
        customFields: {},
      } as TaskNodeData;

    case 'approval':
      return {
        ...baseData,
        type: 'approval',
        title: 'Approval',
        approverRole: 'Manager',
        autoApproveThreshold: 0,
      } as ApprovalNodeData;

    case 'automatedStep':
      return {
        ...baseData,
        type: 'automatedStep',
        title: 'Automated Step',
        actionId: '',
        actionParams: {},
      } as AutomatedStepNodeData;

    case 'end':
      return {
        ...baseData,
        type: 'end',
        title: 'End',
        endMessage: 'Workflow completed successfully',
        includeSummary: true,
      } as EndNodeData;

    default:
      throw new Error(`Unknown node type: ${type}`);
  }
};

export const getNodeColor = (type: NodeType): string => {
  const colors: Record<NodeType, string> = {
    start: '#10b981', // Green
    task: '#3b82f6', // Blue
    approval: '#f59e0b', // Amber
    automatedStep: '#8b5cf6', // Purple
    end: '#ef4444', // Red
  };
  return colors[type];
};

export const getNodeLabel = (type: NodeType): string => {
  const labels: Record<NodeType, string> = {
    start: 'Start',
    task: 'Task',
    approval: 'Approval',
    automatedStep: 'Automated Step',
    end: 'End',
  };
  return labels[type];
};

export const exportWorkflowJSON = (workflow: any): string => {
  return JSON.stringify(workflow, null, 2);
};

export const importWorkflowJSON = (json: string): any => {
  return JSON.parse(json);
};
