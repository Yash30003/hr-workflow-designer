import React from 'react';
import { ApprovalNodeData } from '../../types/workflow';
import './NodeForms.css';

interface ApprovalNodeFormProps {
  data: ApprovalNodeData;
  onChange: (data: Partial<ApprovalNodeData>) => void;
}

const APPROVER_ROLES = ['Manager', 'HRBP', 'Director', 'CEO', 'Finance Manager', 'Custom'];

export const ApprovalNodeForm: React.FC<ApprovalNodeFormProps> = ({ data, onChange }) => {
  const handleChange = (field: string, value: any) => {
    onChange({ [field]: value });
  };

  return (
    <div className="node-form">
      <h3>Approval Node Configuration</h3>

      <div className="form-group">
        <label>Title *</label>
        <input
          type="text"
          value={data.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="Enter approval title"
          required
        />
      </div>

      <div className="form-group">
        <label>Approver Role *</label>
        <select
          value={data.approverRole}
          onChange={(e) => handleChange('approverRole', e.target.value)}
        >
          {APPROVER_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Auto-approve Threshold (0-100)</label>
        <input
          type="number"
          min="0"
          max="100"
          value={data.autoApproveThreshold || 0}
          onChange={(e) => handleChange('autoApproveThreshold', parseInt(e.target.value))}
          placeholder="Enter threshold score"
        />
        <small>Approval will auto-proceed if score exceeds this threshold</small>
      </div>
    </div>
  );
};
