import React, { useState, useEffect } from 'react';
import { AutomatedStepNodeData } from '../../types/workflow';
import { apiService } from '../../api/workflowApi';
import { AutomationAction } from '../../types/workflow';
import './NodeForms.css';

interface AutomatedStepNodeFormProps {
  data: AutomatedStepNodeData;
  onChange: (data: Partial<AutomatedStepNodeData>) => void;
}

export const AutomatedStepNodeForm: React.FC<AutomatedStepNodeFormProps> = ({
  data,
  onChange,
}) => {
  const [automations, setAutomations] = useState<AutomationAction[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAction, setSelectedAction] = useState<AutomationAction | null>(null);

  useEffect(() => {
    const loadAutomations = async () => {
      setLoading(true);
      try {
        const actions = await apiService.getAutomations();
        setAutomations(actions);
        
        // Set selected action if actionId is set
        if (data.actionId) {
          const action = actions.find((a) => a.id === data.actionId);
          setSelectedAction(action || null);
        }
      } catch (error) {
        console.error('Failed to load automations:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAutomations();
  }, [data.actionId]);

  const handleChange = (field: string, value: any) => {
    onChange({ [field]: value });
  };

  const handleActionSelect = (actionId: string) => {
    const action = automations.find((a) => a.id === actionId);
    setSelectedAction(action || null);
    
    // Initialize actionParams with empty values for all params
    const params: any = {};
    if (action) {
      action.params.forEach((param) => {
        params[param] = data.actionParams?.[param] || '';
      });
      onChange({
        actionId,
        actionParams: params,
      });
    }
  };

  const handleParamChange = (paramName: string, value: string) => {
    onChange({
      actionParams: {
        ...data.actionParams,
        [paramName]: value,
      },
    });
  };

  return (
    <div className="node-form">
      <h3>Automated Step Configuration</h3>

      <div className="form-group">
        <label>Title *</label>
        <input
          type="text"
          value={data.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="Enter step title"
          required
        />
      </div>

      <div className="form-group">
        <label>Action *</label>
        {loading ? (
          <div className="loading">Loading automations...</div>
        ) : (
          <select
            value={data.actionId}
            onChange={(e) => handleActionSelect(e.target.value)}
          >
            <option value="">-- Select an action --</option>
            {automations.map((action) => (
              <option key={action.id} value={action.id}>
                {action.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedAction && (
        <>
          {selectedAction.description && (
            <div className="action-description">
              <small>{selectedAction.description}</small>
            </div>
          )}

          <div className="form-section">
            <label>Action Parameters</label>
            {selectedAction.params.length === 0 ? (
              <p className="no-params">No parameters required</p>
            ) : (
              selectedAction.params.map((param) => (
                <div key={param} className="form-group">
                  <label>{param} *</label>
                  <input
                    type="text"
                    value={String(data.actionParams?.[param] || '')}
                    onChange={(e) => handleParamChange(param, e.target.value)}
                    placeholder={`Enter ${param}`}
                  />
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};
