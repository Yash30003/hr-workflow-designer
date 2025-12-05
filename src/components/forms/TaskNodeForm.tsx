import React from 'react';
import { TaskNodeData } from '../../types/workflow';
import './NodeForms.css';

interface TaskNodeFormProps {
  data: TaskNodeData;
  onChange: (data: Partial<TaskNodeData>) => void;
}

export const TaskNodeForm: React.FC<TaskNodeFormProps> = ({ data, onChange }) => {
  const handleChange = (field: string, value: any) => {
    onChange({ [field]: value });
  };

  const handleCustomFieldChange = (key: string, value: string) => {
    onChange({
      customFields: {
        ...data.customFields,
        [key]: value,
      },
    });
  };

  const addCustomField = () => {
    const newKey = `field_${Date.now()}`;
    onChange({
      customFields: {
        ...data.customFields,
        [newKey]: '',
      },
    });
  };

  const removeCustomField = (key: string) => {
    const { [key]: _, ...rest } = data.customFields || {};
    onChange({ customFields: rest });
  };

  return (
    <div className="node-form">
      <h3>Task Node Configuration</h3>

      <div className="form-group">
        <label>Title *</label>
        <input
          type="text"
          value={data.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="Enter task title"
          required
        />
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          value={data.description || ''}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Enter task description"
          rows={3}
        />
      </div>

      <div className="form-group">
        <label>Assignee</label>
        <input
          type="text"
          value={data.assignee || ''}
          onChange={(e) => handleChange('assignee', e.target.value)}
          placeholder="e.g., john.doe@company.com"
        />
      </div>

      <div className="form-group">
        <label>Due Date</label>
        <input
          type="date"
          value={data.dueDate || ''}
          onChange={(e) => handleChange('dueDate', e.target.value)}
        />
      </div>

      <div className="form-section">
        <div className="form-section-header">
          <label>Custom Fields (Optional)</label>
          <button onClick={addCustomField} className="btn-small">+ Add</button>
        </div>

        {data.customFields && Object.entries(data.customFields).map(([key, value]) => (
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
              onChange={(e) => handleCustomFieldChange(key, e.target.value)}
              placeholder="Value"
              className="metadata-value"
            />
            <button
              onClick={() => removeCustomField(key)}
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
