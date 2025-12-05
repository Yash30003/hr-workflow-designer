# Architecture & Developer Guide

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────┐
│                    React Application                     │
│                      (App.tsx)                           │
└────────────────┬──────────────────────┬─────────────────┘
                 │                      │
         ┌───────▼─────────┐    ┌───────▼──────────┐
         │ Sidebar Component │    │  WorkflowCanvas  │
         │  - Node Palette   │    │  - React Flow    │
         │  - Workflow Meta  │    │  - Node Display  │
         └───────┬──────────┘    └───────┬──────────┘
                 │                      │
                 └───────────┬──────────┘
                             │
                    ┌────────▼─────────┐
                    │  Zustand Store   │
                    │ (workflowStore)  │
                    └────────┬─────────┘
                             │
         ┌───────────────────┼──────────────────┐
         │                   │                  │
    ┌────▼────┐      ┌───────▼──────┐    ┌────▼─────┐
    │ API     │      │ Node Forms   │    │ Sandbox  │
    │ Service │      │ - Start      │    │ - Testing│
    │ - Mocks │      │ - Task       │    │ - Sim    │
    │ - Types │      │ - Approval   │    └──────────┘
    └─────────┘      │ - Automated  │
                     │ - End        │
                     └──────────────┘
```

---

## Core Modules

### 1. **types/workflow.ts** - Data Models

Defines all TypeScript interfaces:

```typescript
// Node Types
- StartNodeData
- TaskNodeData
- ApprovalNodeData
- AutomatedStepNodeData
- EndNodeData

// Relationships
- Workflow (contains nodes & edges)
- WorkflowEdge (source → target)

// API Types
- AutomationAction (system actions)
- SimulationResult (execution output)
- SimulationStep (individual step)
```

**Why Separate?** Single source of truth for data structures. All components reference same types.

---

### 2. **context/workflowStore.ts** - State Management

Zustand store managing workflow state:

```typescript
State:
- workflow: Workflow
- selectedNodeId: string | null

Actions:
- setWorkflow(workflow)
- addNode(type, position)
- updateNode(id, data)
- deleteNode(id)
- setSelectedNode(id)
- addEdge(source, target)
- deleteEdge(id)
- resetWorkflow()
```

**Why Zustand?**
- Minimal boilerplate
- No providers needed
- Easy to understand
- Good performance

**Pattern:** Immutable updates, returns new state objects

---

### 3. **api/workflowApi.ts** - API Layer

Mock API service providing:

```typescript
// GET endpoints
getAutomations()        → AutomationAction[]
getAutomation(id)       → AutomationAction | null

// POST endpoints
simulateWorkflow(workflow) → SimulationResult
validateWorkflow(workflow) → { valid, errors }
```

**Mock Data:** 6 automation actions (Send Email, Generate Document, etc.)

**Validation Logic:**
1. Check Start node exists
2. Check End node exists
3. Verify edge connectivity
4. Detect cycles
5. Check node completeness

**Simulation Logic:**
1. Start from Start node
2. Traverse edges
3. Record steps
4. Continue until End or error
5. Return timeline

---

### 4. **components/canvas/** - UI Components

#### WorkflowCanvas.tsx
- Wraps React Flow
- Handles drag/drop events
- Manages node selection
- Passes props to BaseNode

#### Sidebar.tsx
- Node palette (draggable)
- Workflow name input
- Export/Reset buttons

#### BaseNode.tsx
- Reusable node component
- Color-coded by type
- Shows title & description
- Handles selection

---

### 5. **components/forms/** - Configuration Forms

#### NodeFormPanel.tsx
- Container for form
- Routes to correct form type
- Handles delete action

#### Form Components (one per node type):
- StartNodeForm
- TaskNodeForm
- ApprovalNodeForm
- AutomatedStepNodeForm
- EndNodeForm

**Pattern:** All forms follow same interface:
```typescript
interface NodeFormProps {
  data: NodeData;
  onChange: (data: Partial<NodeData>) => void;
}
```

**Features:**
- Real-time validation
- Dynamic field addition (metadata, custom fields)
- Type-safe field handling

---

### 6. **components/sandbox/** - Testing Panel

#### WorkflowSandbox.tsx
- Modal with simulation UI
- Shows workflow info
- Displays validation errors
- Timeline of execution steps

**Execution Timeline:**
- Visual step markers
- Status badges (pending, running, completed, error)
- Detailed messages
- Timestamps

---

## Data Flow Examples

### Adding a Node

```
1. User drags node from Sidebar
2. handleDragStart() stores nodeType in dataTransfer
3. User drops on Canvas
4. handleDrop() fires:
   - Gets nodeType from dataTransfer
   - Calculates drop position
   - Calls addNode(type, position)
5. Zustand store updates:
   - Creates new node with generateId()
   - Adds to workflow.nodes
   - Updates updatedAt timestamp
6. React re-renders:
   - WorkflowCanvas receives new workflow
   - Creates new flowNodes array
   - React Flow renders new node
```

### Configuring a Node

```
1. User clicks node
2. handleNodeClick() fires:
   - Calls setSelectedNode(nodeId)
3. Zustand updates selectedNodeId
4. App component receives update
5. Finds selected node by ID
6. Passes to NodeFormPanel
7. NodeFormPanel renders appropriate form
8. User fills form
9. onChange callback fired
10. Calls updateNode(id, data)
11. Store updates node properties
12. Components re-render with new data
```

### Testing a Workflow

```
1. User clicks "Test Workflow"
2. Modal opens with WorkflowSandbox
3. User clicks "Simulate"
4. Calls apiService.simulateWorkflow(workflow)
5. Mock API validates workflow:
   - Checks structure
   - Returns validation errors if any
6. If valid, simulates execution:
   - Traverses nodes
   - Records each step
   - Returns SimulationResult
7. Sandbox displays results:
   - Shows execution timeline
   - Displays messages
   - Shows any errors
```

---

## Extension Points

### Adding a New Node Type

1. **Define Type** (`types/workflow.ts`):
```typescript
export interface CustomNodeData extends BaseNodeData {
  type: 'custom';
  field1: string;
  field2: number;
}
```

2. **Create Form** (`components/forms/CustomNodeForm.tsx`):
```typescript
export const CustomNodeForm: React.FC<CustomNodeFormProps> = ({ data, onChange }) => {
  // Form JSX
};
```

3. **Register Form** (`components/forms/NodeFormPanel.tsx`):
```typescript
{selectedNode.type === 'custom' && (
  <CustomNodeForm data={selectedNode as any} onChange={handleChange} />
)}
```

4. **Update Colors** (`utils/nodeUtils.ts`):
```typescript
custom: '#color'
```

5. **Update Label** (`utils/nodeUtils.ts`):
```typescript
custom: 'Custom'
```

---

### Adding a New Automation Action

1. **Add to MOCK_AUTOMATIONS** (`api/workflowApi.ts`):
```typescript
{
  id: 'new_action',
  label: 'New Action',
  description: 'Action description',
  params: ['param1', 'param2'],
  category: 'category'
}
```

2. **Update Simulation** (`api/workflowApi.ts`):
```typescript
case 'automatedStep':
  const automation = MOCK_AUTOMATIONS.find(a => a.id === action?.actionId);
  step.message = `Action: ${automation?.label || 'Unknown'}`;
  break;
```

3. **No other changes needed** - form auto-generates from params

---

### Adding Backend Integration

1. **Replace Mock API** in `api/workflowApi.ts`:
```typescript
export const apiService = {
  async getAutomations() {
    const response = await axios.get('/api/automations');
    return response.data;
  },

  async simulateWorkflow(workflow) {
    const response = await axios.post('/api/workflows/simulate', workflow);
    return response.data;
  }
};
```

2. **No other changes needed** - API is abstracted

---

## Performance Considerations

### Optimization Techniques

1. **useCallback** - Memoize event handlers
   - Prevents child re-renders
   - Used for all state setters

2. **Selective Updates** - Zustand only updates affected state
   - Nodes array is replaced entirely
   - Individual node updates create new array

3. **No Unnecessary Re-renders**
   - BaseNode uses React.FC (no memo needed with proper key)
   - Forms only render when selected node changes
   - Canvas re-renders only on workflow changes

### Bundle Size

- React: ~40KB
- React Flow: ~150KB
- Zustand: ~2KB
- Other: ~15KB
- **Total: ~200KB** (before gzip: ~250KB)

### Future Optimizations

- Code splitting for modal components
- Lazy loading for large workflows
- Virtual scrolling for long node lists
- Worker thread for heavy validation

---

## Testing Strategy

### Unit Tests (Not Implemented)

```typescript
// types.test.ts
- Test type validation
- Test default values

// nodeUtils.test.ts
- Test generateId uniqueness
- Test createDefaultNode
- Test getNodeColor
- Test getNodeLabel

// workflowStore.test.ts
- Test state creation
- Test mutations
- Test action correctness
```

### Integration Tests (Not Implemented)

```typescript
// workflow.integration.test.ts
- Test create → configure → test flow
- Test error scenarios
- Test state persistence
- Test API calls
```

### E2E Tests (Not Implemented)

```typescript
// workflow.e2e.test.ts
- Test complete workflow creation
- Test simulation execution
- Test error handling
- Test export/import
```

---

## Security Considerations

### Current Status (Development Only)

⚠️ **Not Production Ready For:**
- User authentication
- Data encryption
- Input validation (limited)
- CORS policies

### Required for Production

1. **Input Validation**
   - Sanitize node titles/descriptions
   - Validate node parameters
   - Limit string lengths

2. **Authentication**
   - JWT tokens
   - Role-based access
   - Session management

3. **Authorization**
   - Workflow ownership
   - Sharing controls
   - Permission levels

4. **Data Protection**
   - Encrypt sensitive fields
   - HTTPS enforcement
   - Secure API communication

---

## Debugging

### Browser DevTools

1. **React DevTools**
   - Inspect component tree
   - View Zustand state
   - Check props

2. **Network Tab**
   - Monitor API calls
   - Check request/response

3. **Console**
   - Check for errors
   - View logged data
   - Test commands

### Useful Console Commands

```javascript
// Access Zustand store
useWorkflowStore.getState()

// View workflow
useWorkflowStore.getState().workflow

// View selected node
useWorkflowStore.getState().selectedNodeId

// Test store mutation
useWorkflowStore.setState({ selectedNodeId: 'node_123' })
```

---

## Dependencies

### Core
- `react@19.2.0` - UI framework
- `react-dom@19.2.0` - DOM rendering
- `reactflow@11.11.4` - Workflow canvas

### State Management
- `zustand@5.0.9` - State store

### Utilities
- `axios@1.13.2` - HTTP client (unused, could be removed)
- `lucide-react@0.555.0` - Icons (unused, could be removed)
- `react-icons@5.5.0` - Icons (unused, could be removed)

### Build/Dev
- `vite@7.2.4` - Build tool
- `typescript@5.x` - Type checking
- `@vitejs/plugin-react@5.1.1` - React plugin

---

## Build & Deployment

### Development

```bash
npm run dev
# Starts Vite dev server on http://localhost:5173
```

### Production Build

```bash
npm run build
# Creates optimized build in dist/
# Size: ~60KB (gzipped)
# Build time: ~30 seconds
```

### Preview Build

```bash
npm run preview
# Serves dist/ locally for testing
```

### Deployment

1. Build: `npm run build`
2. Upload `dist/` to static host
3. Configure CORS for API
4. Set environment variables
5. Test workflows end-to-end

---

## Best Practices

### Code Organization

✅ One component per file  
✅ Related components in folders  
✅ Shared types in types/  
✅ Utilities in utils/  
✅ Constants at top of files  

### Naming Conventions

✅ Components: PascalCase  
✅ Functions: camelCase  
✅ Constants: UPPER_SNAKE_CASE  
✅ Files: match component name  
✅ CSS classes: kebab-case (BEM)  

### State Management

✅ Use Zustand for global state  
✅ Use useState for local UI state  
✅ Keep forms controlled  
✅ Immutable updates  

### TypeScript

✅ Avoid `any` type  
✅ Use interfaces for objects  
✅ Export types from types/  
✅ Type function parameters  
✅ Type return values  

---

## Troubleshooting Guide

### Issue: TypeScript Errors

**Solution:** Check tsconfig.json, ensure all types are imported

### Issue: State Not Updating

**Solution:** Verify Zustand setter is called, check React DevTools

### Issue: Nodes Not Rendering

**Solution:** Verify position (x, y) values, check React Flow position types

### Issue: Drag & Drop Not Working

**Solution:** Check dataTransfer setup, verify preventDefault() calls

### Issue: Forms Not Saving

**Solution:** Verify onChange callbacks, check updateNode dispatch

---

## Version History

### v1.0.0 (Current)
- Initial prototype
- 5 node types
- Mock API
- Workflow testing
- Full TypeScript support

### Future Versions
- v1.1.0: Undo/Redo
- v1.2.0: Database persistence
- v1.3.0: Authentication
- v2.0.0: Advanced features

---

## Resources

- [React Documentation](https://react.dev)
- [React Flow Documentation](https://reactflow.dev)
- [Zustand GitHub](https://github.com/pmndrs/zustand)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vitejs.dev)

---

**Last Updated:** December 3, 2025  
**Maintained By:** Development Team  
**Status:** Active Development
