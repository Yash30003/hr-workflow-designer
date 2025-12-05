import React from 'react';
import { EndNodeData } from '../../types/workflow';
import './NodeForms.css';

interface EndNodeFormProps {
  data: EndNodeData;
  onChange: (data: Partial<EndNodeData>) => void;
}

export const EndNodeForm: React.FC<EndNodeFormProps> = ({ data, onChange }) => {
  const handleChange = (field: string, value: any) => {
    onChange({ [field]: value });
  };

  return (
    <div className="node-form">
      <h3>End Node Configuration</h3>

      <div className="form-group">
        <label>Title *</label>
        <input
          type="text"
          value={data.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="Enter end title"
          required
        />
      </div>

      <div className="form-group">
        <label>End Message</label>
        <textarea
          value={data.endMessage || ''}
          onChange={(e) => handleChange('endMessage', e.target.value)}
          placeholder="Enter completion message"
          rows={3}
        />
      </div>

      <div className="form-group checkbox">
        <label>
          <input
            type="checkbox"
            checked={data.includeSummary || false}
            onChange={(e) => handleChange('includeSummary', e.target.checked)}
          />
          Include workflow summary in completion
        </label>
      </div>
    </div>
  );
};
