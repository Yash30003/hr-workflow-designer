import { AutomationAction, SimulationResult, SimulationStep, Workflow } from '../types/workflow';

// Mock data
const MOCK_AUTOMATIONS: AutomationAction[] = [
  {
    id: 'send_email',
    label: 'Send Email',
    description: 'Send an email to specified recipients',
    params: ['to', 'subject', 'body'],
    category: 'communication',
  },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    description: 'Generate a document from template',
    params: ['template', 'recipient', 'format'],
    category: 'document',
  },
  {
    id: 'update_hris',
    label: 'Update HRIS',
    description: 'Update employee record in HRIS system',
    params: ['employeeId', 'fieldName', 'value'],
    category: 'system',
  },
  {
    id: 'send_notification',
    label: 'Send Notification',
    description: 'Send in-app notification',
    params: ['userId', 'message', 'priority'],
    category: 'communication',
  },
  {
    id: 'create_task',
    label: 'Create Task',
    description: 'Create a new task in task management system',
    params: ['assignee', 'title', 'dueDate', 'priority'],
    category: 'task',
  },
  {
    id: 'generate_report',
    label: 'Generate Report',
    description: 'Generate a system report',
    params: ['reportType', 'format', 'recipient'],
    category: 'reporting',
  },
];

// Mock validation and simulation
const validateWorkflow = (workflow: Workflow): string[] => {
  const errors: string[] = [];

  if (!workflow.nodes || workflow.nodes.length === 0) {
    errors.push('Workflow must have at least one node');
    return errors;
  }

  // Check for Start node
  const hasStart = workflow.nodes.some((n) => n.type === 'start');
  if (!hasStart) {
    errors.push('Workflow must have a Start node');
  }

  // Check for End node
  const hasEnd = workflow.nodes.some((n) => n.type === 'end');
  if (!hasEnd) {
    errors.push('Workflow must have an End node');
  }

  // Check for cycles (simple check)
  const nodeIds = new Set(workflow.nodes.map((n) => n.id));
  for (const edge of workflow.edges) {
    if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
      errors.push(`Invalid edge: ${edge.source} -> ${edge.target}`);
    }
  }

  // Check that Start node has no incoming edges
  const startNode = workflow.nodes.find((n) => n.type === 'start');
  if (startNode) {
    const incomingToStart = workflow.edges.some((e) => e.target === startNode.id);
    if (incomingToStart) {
      errors.push('Start node cannot have incoming edges');
    }
  }

  // Check that End node has no outgoing edges
  const endNode = workflow.nodes.find((n) => n.type === 'end');
  if (endNode) {
    const outgoingFromEnd = workflow.edges.some((e) => e.source === endNode.id);
    if (outgoingFromEnd) {
      errors.push('End node cannot have outgoing edges');
    }
  }

  // Check connectivity
  const nodeConnectivity = new Map<string, number>();
  workflow.nodes.forEach((n) => nodeConnectivity.set(n.id, 0));
  workflow.edges.forEach((e) => {
    nodeConnectivity.set(e.source, (nodeConnectivity.get(e.source) || 0) + 1);
  });

  // Warning for nodes with no outgoing edges (except End)
  for (const [nodeId, outgoing] of nodeConnectivity.entries()) {
    if (outgoing === 0 && workflow.nodes.find((n) => n.id === nodeId)?.type !== 'end') {
      errors.push(`Node ${nodeId} has no outgoing connections`);
    }
  }

  return errors;
};

const simulateWorkflowExecution = (workflow: Workflow): SimulationStep[] => {
  const steps: SimulationStep[] = [];
  const nodeMap = new Map(workflow.nodes.map((n) => [n.id, n]));

  // Start from the Start node
  const startNode = workflow.nodes.find((n) => n.type === 'start');
  if (!startNode) return steps;

  let currentNodeId = startNode.id;
  const visited = new Set<string>();
  const maxIterations = 50; // Prevent infinite loops
  let iterations = 0;

  while (iterations < maxIterations) {
    iterations++;

    if (visited.has(currentNodeId)) {
      steps.push({
        nodeId: currentNodeId,
        nodeTitle: 'Cycle Detected',
        nodeType: 'end',
        status: 'error',
        message: 'Workflow contains a cycle',
        timestamp: Date.now(),
      });
      break;
    }

    visited.add(currentNodeId);
    const node = nodeMap.get(currentNodeId);

    if (!node) {
      steps.push({
        nodeId: currentNodeId,
        nodeTitle: 'Unknown Node',
        nodeType: 'end',
        status: 'error',
        message: `Node ${currentNodeId} not found`,
        timestamp: Date.now(),
      });
      break;
    }

    // Add step for current node
    const step: SimulationStep = {
      nodeId: node.id,
      nodeTitle: node.title,
      nodeType: node.type,
      status: 'completed',
      timestamp: Date.now(),
      message: `Executed ${node.type} node: ${node.title}`,
    };

    switch (node.type) {
      case 'start':
        step.message = `Workflow started: ${node.title}`;
        break;
      case 'task':
        step.message = `Task assigned: ${(node as any).title}. Assignee: ${(node as any).assignee || 'Unassigned'}`;
        break;
      case 'approval':
        step.message = `Approval required: ${(node as any).title}. Approver: ${(node as any).approverRole}`;
        break;
      case 'automatedStep':
        const automation = MOCK_AUTOMATIONS.find((a) => a.id === (node as any).actionId);
        step.message = `Automated action executed: ${automation?.label || 'Unknown'}`;
        break;
      case 'end':
        step.message = `Workflow completed: ${(node as any).endMessage || node.title}`;
        break;
    }

    steps.push(step);

    if (node.type === 'end') {
      break;
    }

    // Find next node
    const nextEdge = workflow.edges.find((e) => e.source === currentNodeId);
    if (!nextEdge) {
      // No outgoing edge, workflow ends
      break;
    }

    currentNodeId = nextEdge.target;
  }

  return steps;
};

// API service methods
export const apiService = {
  /**
   * Get list of available automations
   */
  async getAutomations(): Promise<AutomationAction[]> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 300));
    return MOCK_AUTOMATIONS;
  },

  /**
   * Get single automation by ID
   */
  async getAutomation(id: string): Promise<AutomationAction | null> {
    await new Promise((resolve) => setTimeout(resolve, 100));
    return MOCK_AUTOMATIONS.find((a) => a.id === id) || null;
  },

  /**
   * Simulate workflow execution
   */
  async simulateWorkflow(workflow: Workflow): Promise<SimulationResult> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const startTime = Date.now();
    const validationErrors = validateWorkflow(workflow);

    if (validationErrors.length > 0) {
      return {
        workflowId: workflow.id,
        status: 'validation_failed',
        steps: [],
        executionTime: Date.now() - startTime,
        validationErrors,
      };
    }

    const steps = simulateWorkflowExecution(workflow);
    const hasErrors = steps.some((s) => s.status === 'error');

    return {
      workflowId: workflow.id,
      status: hasErrors ? 'error' : 'success',
      steps,
      executionTime: Date.now() - startTime,
    };
  },

  /**
   * Validate workflow structure
   */
  async validateWorkflow(workflow: Workflow): Promise<{ valid: boolean; errors: string[] }> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const errors = validateWorkflow(workflow);
    return {
      valid: errors.length === 0,
      errors,
    };
  },
};
