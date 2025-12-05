import React from 'react';
import { StartNodeData } from '../../types/workflow';
import './NodeForms.css';

interface StartNodeFormProps {
  data: StartNodeData;
  onChange: (data: Partial<StartNodeData>) => void;
}

export const StartNodeForm: React.FC<StartNodeFormProps> = ({ data, onChange }) => {
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ title: e.target.value });
  };

  const handleMetadataChange = (key: string, value: string) => {
    onChange({
      metadata: {
        ...data.metadata,
        [key]: value,
      },
    });
  };

  const addMetadataField = () => {
    const newKey = `key_${Date.now()}`;
    onChange({
      metadata: {
        ...data.metadata,
        [newKey]: '',
      },
    });
  };

  const removeMetadataField = (key: string) => {
    const { [key]: _, ...rest } = data.metadata || {};
    onChange({ metadata: rest });
  };

  return (
    <div className="node-form">
      <h3>Start Node Configuration</h3>
      
      <div className="form-group">
        <label>Title</label>
        <input
          type="text"
          value={data.title}
          onChange={handleTitleChange}
          placeholder="Enter start title"
        />
      </div>

      <div className="form-section">
        <div className="form-section-header">
          <label>Metadata (Optional)</label>
          <button onClick={addMetadataField} className="btn-small">+ Add</button>
        </div>

        {data.metadata && Object.entries(data.metadata).map(([key, value]) => (
          <div key={key} className="metadata-row">
            <input
              type="text"
              value={key}
              disabled
              className="metadata-key"
            />
            <input
              type="text"
              value={String(value)}
              onChange={(e) => handleMetadataChange(key, e.target.value)}
              placeholder="Value"
              className="metadata-value"
            />
            <button
              onClick={() => removeMetadataField(key)}
              className="btn-remove"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
