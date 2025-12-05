import { useCallback, useState } from 'react';
import { ReactFlowProvider } from 'reactflow';
import { useWorkflowStore } from './context/workflowStore';
import { Sidebar } from './components/canvas/Sidebar';
import { WorkflowCanvas } from './components/canvas/WorkflowCanvas';
import { NodeFormPanel } from './components/forms/NodeFormPanel';
import { WorkflowSandbox } from './components/sandbox/WorkflowSandbox';
import { exportWorkflowJSON } from './utils/nodeUtils';
import './App.css';

function App() {
  const workflow = useWorkflowStore((state) => state.workflow);
  const selectedNodeId = useWorkflowStore((state) => state.selectedNodeId);
  const addNode = useWorkflowStore((state) => state.addNode);
  const updateNode = useWorkflowStore((state) => state.updateNode);
  const deleteNode = useWorkflowStore((state) => state.deleteNode);
  const setSelectedNode = useWorkflowStore((state) => state.setSelectedNode);
  const setWorkflow = useWorkflowStore((state) => state.setWorkflow);
  const resetWorkflow = useWorkflowStore((state) => state.resetWorkflow);

  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [dropMessage, setDropMessage] = useState<string | null>(null);

  const selectedNode = workflow.nodes.find((n) => n.id === selectedNodeId) || null;

  // Handle drop on canvas
  const handleCanvasDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      
      // Try multiple data formats for better browser compatibility
      const nodeType = e.dataTransfer.getData('application/reactflow') || 
                       e.dataTransfer.getData('nodeType') || 
                       e.dataTransfer.getData('text/plain');
      console.log('App.tsx - handleCanvasDrop - nodeType:', nodeType);
      if (!nodeType) {
        console.error('App.tsx - No nodeType in dataTransfer');
        setDropMessage('Error: No nodeType found');
        setTimeout(() => setDropMessage(null), 3000);
        return;
      }

      // The canvas container should be in currentTarget from the synthetic event
      const canvasContainer = e.currentTarget as HTMLDivElement;
      if (!canvasContainer) {
        console.error('App.tsx - No canvas container element');
        setDropMessage('Error: No canvas container');
        setTimeout(() => setDropMessage(null), 3000);
        return;
      }
      
      // Use the canvas container's bounding rect directly
      const rect = canvasContainer.getBoundingClientRect();
      
      // Calculate position relative to the container
      // Add some offset to center the node at the cursor
      const x = e.clientX - rect.left - 75; // 75px is roughly half of node width
      const y = e.clientY - rect.top - 40; // 40px is roughly half of node height

      console.log('App.tsx - Adding node:', { nodeType, x, y });
      setDropMessage(`Added ${nodeType} node`);
      setTimeout(() => setDropMessage(null), 2000);
      addNode(nodeType, { x, y });
    },
    [addNode]
  );

  // Handle workflow name change
  const handleWorkflowNameChange = useCallback(
    (name: string) => {
      setWorkflow({
        ...workflow,
        name,
      });
    },
    [workflow, setWorkflow]
  );

  // Handle node update
  const handleNodeUpdate = useCallback(
    (nodeId: string, data: any) => {
      updateNode(nodeId, data);
    },
    [updateNode]
  );

  // Handle export
  const handleExport = useCallback(() => {
    const json = exportWorkflowJSON(workflow);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflow.name || 'workflow'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [workflow]);

  // Handle reset
  const handleReset = useCallback(() => {
    if (window.confirm('Are you sure you want to reset the workflow? This cannot be undone.')) {
      resetWorkflow();
    }
  }, [resetWorkflow]);

  return (
    <div className="app">
      <ReactFlowProvider>
        <Sidebar
          workflowName={workflow.name}
          onWorkflowNameChange={handleWorkflowNameChange}
          onReset={handleReset}
          onExport={handleExport}
        />

        <div className="main-content">
          <div className="canvas-container">
            <WorkflowCanvas
              onNodeSelect={setSelectedNode}
              selectedNodeId={selectedNodeId}
              onDrop={handleCanvasDrop}
            />

            <button
              className="btn-sandbox"
              onClick={() => setSandboxOpen(true)}
              title="Test & simulate workflow"
            >
              🧪 Test Workflow
            </button>
          </div>

          <div className="form-container">
            <NodeFormPanel
              selectedNode={selectedNode}
              onUpdate={handleNodeUpdate}
              onDelete={deleteNode}
            />
          </div>
        </div>

        <WorkflowSandbox
          workflow={workflow}
          isOpen={sandboxOpen}
          onClose={() => setSandboxOpen(false)}
        />

        {dropMessage && (
          <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: dropMessage.includes('Error') ? '#ef4444' : '#10b981',
            color: 'white',
            padding: '12px 16px',
            borderRadius: '6px',
            zIndex: 1000,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          }}>
            {dropMessage}
          </div>
        )}
      </ReactFlowProvider>
    </div>
  );
}

export default App;
