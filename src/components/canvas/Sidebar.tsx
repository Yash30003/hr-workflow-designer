import React from 'react';
import { NodeType } from '../../types/workflow';
import './Sidebar.css';

interface SidebarProps {
  workflowName: string;
  onWorkflowNameChange: (name: string) => void;
  onReset: () => void;
  onExport: () => void;
}

const NODE_TYPES: Array<{ type: NodeType; label: string; icon: string; color: string }> = [
  { type: 'start', label: 'Start', icon: '▶', color: '#10b981' },
  { type: 'task', label: 'Task', icon: '✓', color: '#3b82f6' },
  { type: 'approval', label: 'Approval', icon: '✋', color: '#f59e0b' },
  { type: 'automatedStep', label: 'Automated Step', icon: '⚙', color: '#8b5cf6' },
  { type: 'end', label: 'End', icon: '■', color: '#ef4444' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  workflowName,
  onWorkflowNameChange,
  onReset,
  onExport,
}) => {
  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    nodeType: NodeType
  ) => {
    console.log('=== DRAG START ===');
    console.log('DragStart fired for:', nodeType);
    console.log('DataTransfer object:', e.dataTransfer);
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('application/reactflow', nodeType);
    e.dataTransfer.setData('nodeType', nodeType);
    e.dataTransfer.setData('text/plain', nodeType);
    console.log('Data set in dataTransfer');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>HR Workflow Designer</h1>
      </div>

      <div className="workflow-section">
        <label>Workflow Name</label>
        <input
          type="text"
          value={workflowName}
          onChange={(e) => onWorkflowNameChange(e.target.value)}
          placeholder="Enter workflow name"
          className="workflow-name-input"
        />
      </div>

      <div className="nodes-section">
        <h3>Add Nodes</h3>
        <p className="nodes-hint">Drag nodes onto the canvas</p>

        {NODE_TYPES.map((nodeType) => (
          <div
            key={nodeType.type}
            className="node-card"
            draggable
            onDragStart={(e) => handleDragStart(e, nodeType.type)}
            style={{ borderColor: nodeType.color }}
          >
            <div className="node-icon" style={{ backgroundColor: nodeType.color }}>
              {nodeType.icon}
            </div>
            <div className="node-info">
              <div className="node-label">{nodeType.label}</div>
              <div className="node-hint">Drag to canvas</div>
            </div>
          </div>
        ))}
      </div>

      <div className="actions-section">
        <h3>Actions</h3>
        <button onClick={onExport} className="btn btn-primary">
          💾 Export
        </button>
        <button onClick={onReset} className="btn btn-secondary">
          🔄 Reset
        </button>
      </div>
    </div>
  );
};
