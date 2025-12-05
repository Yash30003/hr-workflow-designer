import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { getNodeColor } from '../../utils/nodeUtils';
import './BaseNode.css';

export const BaseNode: React.FC<NodeProps<any>> = ({ data, selected }) => {
  const color = getNodeColor(data.type);

  return (
    <div
      className={`base-node ${selected ? 'selected' : ''}`}
      style={{
        borderColor: color,
        backgroundColor: selected ? `${color}15` : 'white',
      }}
    >
      <Handle type="target" position={Position.Top} />
      
      <div className="node-header" style={{ backgroundColor: color }}>
        <div className="node-type">{data.type.replace(/([A-Z])/g, ' $1').trim()}</div>
      </div>
      
      <div className="node-content">
        <div className="node-title">{data.title}</div>
        {data.description && <div className="node-description">{data.description}</div>}
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};
