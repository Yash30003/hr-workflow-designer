import React, { useState } from 'react';
import { Workflow, SimulationResult, SimulationStep } from '../../types/workflow';
import { apiService } from '../../api/workflowApi';
import './WorkflowSandbox.css';

interface WorkflowSandboxProps {
  workflow: Workflow;
  isOpen: boolean;
  onClose: () => void;
}

export const WorkflowSandbox: React.FC<WorkflowSandboxProps> = ({
  workflow,
  isOpen,
  onClose,
}) => {
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSimulate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const simulationResult = await apiService.simulateWorkflow(workflow);
      setResult(simulationResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="sandbox-overlay">
      <div className="sandbox-modal">
        <div className="sandbox-header">
          <h2>Workflow Test & Validation</h2>
          <button onClick={onClose} className="btn-close">✕</button>
        </div>

        <div className="sandbox-content">
          <div className="sandbox-section workflow-info">
            <h3>Workflow Details</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Workflow Name:</label>
                <span>{workflow.name}</span>
              </div>
              <div className="info-item">
                <label>Total Nodes:</label>
                <span>{workflow.nodes.length}</span>
              </div>
              <div className="info-item">
                <label>Total Connections:</label>
                <span>{workflow.edges.length}</span>
              </div>
            </div>
          </div>

          <div className="sandbox-section actions">
            <button
              onClick={handleSimulate}
              disabled={loading}
              className="btn btn-simulate"
            >
              {loading ? '⏳ Simulating...' : '▶ Simulate Workflow'}
            </button>
          </div>

          {error && (
            <div className="sandbox-section error-message">
              <h4>Error</h4>
              <p>{error}</p>
            </div>
          )}

          {result && (
            <div className="sandbox-section results">
              <h3>Simulation Results</h3>

              <div className="result-status">
                <span className={`status-badge status-${result.status}`}>
                  {result.status.toUpperCase()}
                </span>
                <span className="execution-time">
                  Execution time: {result.executionTime}ms
                </span>
              </div>

              {result.validationErrors && result.validationErrors.length > 0 && (
                <div className="validation-errors">
                  <h4>⚠️ Validation Errors:</h4>
                  <ul>
                    {result.validationErrors.map((error, idx) => (
                      <li key={idx}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.steps && result.steps.length > 0 && (
                <div className="execution-steps">
                  <h4>Execution Steps:</h4>
                  <div className="steps-timeline">
                    {result.steps.map((step, idx) => (
                      <StepItem key={idx} step={step} index={idx} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface StepItemProps {
  step: SimulationStep;
  index: number;
}

const StepItem: React.FC<StepItemProps> = ({ step, index }) => {
  const statusColors: Record<string, string> = {
    pending: '#94a3b8',
    running: '#f59e0b',
    completed: '#10b981',
    error: '#ef4444',
  };

  return (
    <div className="step-item">
      <div className="step-marker" style={{ backgroundColor: statusColors[step.status] }}>
        {index + 1}
      </div>
      <div className="step-content">
        <div className="step-header">
          <span className="step-title">{step.nodeTitle}</span>
          <span className="step-type">({step.nodeType})</span>
          <span className={`step-status status-${step.status}`}>
            {step.status}
          </span>
        </div>
        <div className="step-message">{step.message}</div>
        {step.result && (
          <div className="step-result">
            <pre>{JSON.stringify(step.result, null, 2)}</pre>
          </div>
        )}
        <div className="step-timestamp">
          {new Date(step.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};
