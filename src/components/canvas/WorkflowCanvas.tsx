import React, { useCallback, useState, useRef, useEffect } from 'react';
import ReactFlow, {
  Node,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Connection,
  NodeTypes,
} from 'reactflow';
import { BaseNode } from '../nodes/BaseNode';
import { useWorkflowStore } from '../../context/workflowStore';
import 'reactflow/dist/style.css';
import './WorkflowCanvas.css';

const nodeTypes: NodeTypes = {
  custom: BaseNode as any,
};

interface WorkflowCanvasProps {
  onNodeSelect: (nodeId: string) => void;
  selectedNodeId: string | null;
  onDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
}

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
  onNodeSelect,
  selectedNodeId,
  onDrop,
}) => {
  const workflow = useWorkflowStore((state) => state.workflow);
  const addEdge_ = useWorkflowStore((state) => state.addEdge);
  const [dragActive, setDragActive] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Setup drag event listeners on mount
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Log all drag events at the window level to debug
    const globalDragOver = () => {
      console.log('Global dragover event fired');
    };
    window.addEventListener('dragover', globalDragOver, true);

    const handleDragEnter = (e: DragEvent) => {
      // Allow drag enter anywhere on the container including React Flow internals
      e.preventDefault();
      e.stopPropagation();
      console.log('Container DragEnter - setting dragActive to true');
      setDragActive(true);
    };

    const handleDragLeave = (e: DragEvent) => {
      // Only deactivate if we're actually leaving the container bounds
      const rect = container.getBoundingClientRect();
      const x = (e as DragEvent).clientX;
      const y = (e as DragEvent).clientY;
      
      // Check if the mouse is outside the container
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
        console.log('Container DragLeave - mouse outside container, setting dragActive to false');
        setDragActive(false);
      }
    };

    const handleDragOver = (e: DragEvent) => {
      console.log('Container DragOver');
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };

    const handleDrop = (e: DragEvent) => {
      console.log('=== DROP EVENT ===');
      console.log('Container Drop event fired');
      console.log('Event target:', e.target);
      console.log('DataTransfer object:', e.dataTransfer);
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      
      // Try multiple data formats
      const nodeType = e.dataTransfer?.getData('application/reactflow') || 
                       e.dataTransfer?.getData('nodeType') || 
                       e.dataTransfer?.getData('text/plain');
      console.log('Container Drop - nodeType:', nodeType);
      console.log('onDrop function exists:', !!onDrop);
      console.log('container exists:', !!container);
      
      if (nodeType && onDrop && container) {
        console.log('Container Drop - calling onDrop');
        // Create a proper synthetic event that matches React's DragEvent interface
        const syntheticEvent = {
          dataTransfer: {
            getData: (format: string) => {
              if (format === 'application/reactflow' || format === 'nodeType' || format === 'text/plain') {
                return nodeType;
              }
              return '';
            }
          },
          currentTarget: container,
          clientX: e.clientX,
          clientY: e.clientY,
          preventDefault: () => {},
          stopPropagation: () => {},
        } as any;
        
        onDrop(syntheticEvent);
      }
    };

    // Add listeners to container with capture phase
    container.addEventListener('dragenter', handleDragEnter, true);
    container.addEventListener('dragleave', handleDragLeave, true);
    container.addEventListener('dragover', handleDragOver, true);
    container.addEventListener('drop', handleDrop, true);

    return () => {
      window.removeEventListener('dragover', globalDragOver, true);
      container.removeEventListener('dragenter', handleDragEnter, true);
      container.removeEventListener('dragleave', handleDragLeave, true);
      container.removeEventListener('dragover', handleDragOver, true);
      container.removeEventListener('drop', handleDrop, true);
    };
  }, [onDrop]);

  // Convert workflow nodes to React Flow nodes
  const flowNodes: Node[] = workflow.nodes.map((node) => ({
    id: node.id,
    data: { ...node, isSelected: node.id === selectedNodeId },
    position: { x: (node as any).x || 0, y: (node as any).y || 0 },
    type: 'custom',
  }));

  const [nodes, setNodes, onNodesChange] = useNodesState(flowNodes);
  const [, onEdgesChangeState] = useEdgesState(
    workflow.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      label: edge.label,
    }))
  );

  // Sync React Flow nodes with workflow store
  useEffect(() => {
    const newFlowNodes: Node[] = workflow.nodes.map((node) => ({
      id: node.id,
      data: { ...node, isSelected: node.id === selectedNodeId },
      position: { x: (node as any).x || 0, y: (node as any).y || 0 },
      type: 'custom',
    }));
    setNodes(newFlowNodes);
  }, [workflow.nodes.length, selectedNodeId]);

  // Handle edge changes (selection, etc.)
  const onEdgesChange = useCallback((changes: any) => {
    onEdgesChangeState(changes);
  }, [onEdgesChangeState]);

  // Handle new edge connection
  const onConnectEdge = useCallback(
    (connection: Connection) => {
      if (connection.source && connection.target) {
        addEdge_(connection.source, connection.target);
      }
    },
    [addEdge_]
  );

  // Handle node click
  const handleNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.stopPropagation();
      onNodeSelect(node.id);
    },
    [onNodeSelect]
  );

  // Update node position when moved
  const handleNodesChange = useCallback(
    (changes: any) => {
      onNodesChange(changes);
      // Update workflow store with new positions
      changes.forEach((change: any) => {
        if (change.type === 'position' && change.position) {
          const node = workflow.nodes.find((n) => n.id === change.id);
          if (node) {
            (node as any).x = change.position.x;
            (node as any).y = change.position.y;
          }
        }
      });
    },
    [onNodesChange, workflow.nodes]
  );

  return (
    <div
      ref={containerRef}
      className="workflow-canvas-container"
    >
      <ReactFlow
        nodes={nodes}
        edges={workflow.edges.map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          label: edge.label,
        }))}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnectEdge}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>

      {dragActive && (
        <div className="drag-overlay">
          <div className="drag-hint">Drop node here</div>
        </div>
      )}
    </div>
  );
};
