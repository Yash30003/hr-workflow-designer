import React from 'react';
import { NodeData } from '../../types/workflow';
import { StartNodeForm } from './StartNodeForm';
import { TaskNodeForm } from './TaskNodeForm';
import { ApprovalNodeForm } from './ApprovalNodeForm';
import { AutomatedStepNodeForm } from './AutomatedStepNodeForm';
import { EndNodeForm } from './EndNodeForm';
import './NodeFormPanel.css';

interface NodeFormPanelProps {
  selectedNode: NodeData | null;
  onUpdate: (nodeId: string, data: Partial<NodeData>) => void;
  onDelete: (nodeId: string) => void;
}

export const NodeFormPanel: React.FC<NodeFormPanelProps> = ({
  selectedNode,
  onUpdate,
  onDelete,
}) => {
  if (!selectedNode) {
    return (
      <div className="node-form-panel">
        <div className="empty-state">
          <p>Select a node to edit its configuration</p>
        </div>
      </div>
    );
  }

  const handleChange = (data: Partial<NodeData>) => {
    onUpdate(selectedNode.id, data);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${selectedNode.title}" node?`)) {
      onDelete(selectedNode.id);
    }
  };

  return (
    <div className="node-form-panel">
      <div className="form-header">
        <h2>Node Configuration</h2>
        <button
          onClick={handleDelete}
          className="btn-delete"
          title="Delete this node"
        >
          🗑️
        </button>
      </div>

      <div className="form-content">
        {selectedNode.type === 'start' && (
          <StartNodeForm
            data={selectedNode as any}
            onChange={handleChange}
          />
        )}
        {selectedNode.type === 'task' && (
          <TaskNodeForm
            data={selectedNode as any}
            onChange={handleChange}
          />
        )}
        {selectedNode.type === 'approval' && (
          <ApprovalNodeForm
            data={selectedNode as any}
            onChange={handleChange}
          />
        )}
        {selectedNode.type === 'automatedStep' && (
          <AutomatedStepNodeForm
            data={selectedNode as any}
            onChange={handleChange}
          />
        )}
        {selectedNode.type === 'end' && (
          <EndNodeForm
            data={selectedNode as any}
            onChange={handleChange}
          />
        )}
      </div>
    </div>
  );
};
