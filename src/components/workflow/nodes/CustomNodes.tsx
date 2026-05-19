import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Play, GitFork, CheckSquare, Zap, AlertCircle } from 'lucide-react';

// TRIGGER NODE COMPONENT
export const TriggerNode = ({ data, selected }: any) => {
  const triggerType = data.type || 'QUIZ_SUBMITTED';

  const getDetails = () => {
    switch (triggerType) {
      case 'QUIZ_SUBMITTED':
        return `Quiz: ${data.config?.quizTitle || 'All Quizzes'}`;
      case 'STUDENT_ENROLLED':
        return `On Student Enrollment`;
      case 'ASSIGNMENT_COMPLETED':
        return `Assignment Completed`;
      case 'PAYMENT_SUCCESSFUL':
        return `Payment Success`;
      default:
        return 'Configure Trigger';
    }
  };

  return (
    <div
      className={`min-w-[220px] rounded-xl border bg-slate-950/85 backdrop-blur-md text-slate-100 shadow-xl transition-all duration-300 ${
        selected ? 'border-indigo-500 shadow-indigo-500/15 scale-[1.02]' : 'border-indigo-950/50 hover:border-indigo-800'
      }`}
    >
      <div className="flex items-center justify-between border-b border-indigo-950/40 bg-indigo-950/20 px-3 py-2.5 rounded-t-xl">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
            <Zap className="h-3.5 w-3.5 fill-indigo-400/20" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">Trigger</span>
        </div>
        <div className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
      </div>
      
      <div className="p-3">
        <h4 className="text-sm font-medium text-white">{data.label || 'Event Trigger'}</h4>
        <p className="mt-1 text-[11px] text-slate-400 bg-slate-900/50 px-2 py-1 rounded border border-slate-800/40 font-mono truncate">
          {getDetails()}
        </p>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        id="output"
        style={{
          background: '#6366f1',
          width: 8,
          height: 8,
          border: '2px solid #000',
        }}
      />
    </div>
  );
};

// CONDITION NODE COMPONENT
export const ConditionNode = ({ data, selected }: any) => {
  const getDetails = () => {
    const { field, operator, value } = data;
    if (!field) return 'Configure Condition';
    
    let opSymbol = '';
    switch (operator) {
      case 'GREATER_THAN': opSymbol = '>'; break;
      case 'LESS_THAN': opSymbol = '<'; break;
      case 'EQUALS': opSymbol = '='; break;
      case 'CONTAINS': opSymbol = 'contains'; break;
      default: opSymbol = '==';
    }

    return `${field} ${opSymbol} ${value || "''"}`;
  };

  return (
    <div
      className={`min-w-[220px] rounded-xl border bg-slate-950/85 backdrop-blur-md text-slate-100 shadow-xl transition-all duration-300 ${
        selected ? 'border-amber-500 shadow-amber-500/15 scale-[1.02]' : 'border-amber-950/50 hover:border-amber-800'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        id="input"
        style={{
          background: '#94a3b8',
          width: 8,
          height: 8,
          border: '2px solid #000',
        }}
      />

      <div className="flex items-center justify-between border-b border-amber-950/40 bg-amber-950/20 px-3 py-2.5 rounded-t-xl">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
            <GitFork className="h-3.5 w-3.5 rotate-90" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">Filter Logic</span>
        </div>
      </div>

      <div className="p-3">
        <h4 className="text-sm font-medium text-white">{data.label || 'Condition Check'}</h4>
        <p className="mt-1 text-[11px] text-slate-400 bg-slate-900/50 px-2 py-1 rounded border border-slate-800/40 font-mono truncate">
          {getDetails()}
        </p>
      </div>

      {/* True Branch Output (Left) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        style={{
          left: '30%',
          background: '#10b981', // green
          width: 8,
          height: 8,
          border: '2px solid #000',
        }}
      />
      <div className="absolute -bottom-5 left-[23%] text-[9px] font-bold text-emerald-400">TRUE</div>

      {/* False Branch Output (Right) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        style={{
          left: '70%',
          background: '#ef4444', // red
          width: 8,
          height: 8,
          border: '2px solid #000',
        }}
      />
      <div className="absolute -bottom-5 left-[61%] text-[9px] font-bold text-rose-500">FALSE</div>
    </div>
  );
};

// ACTION NODE COMPONENT
export const ActionNode = ({ data, selected }: any) => {
  const actionType = data.type || 'SEND_EMAIL';

  const getDetails = () => {
    switch (actionType) {
      case 'SEND_EMAIL':
        return `Email: ${data.config?.subject || 'Congrats Email'}`;
      case 'UNLOCK_MODULE':
        return `Unlock Mod ${data.config?.moduleNumber || '1'} of ${data.config?.courseName || 'Course'}`;
      case 'ADD_BADGE':
        return `Award Badge: "${data.config?.badgeTitle || 'Completed'}"`;
      case 'SEND_NOTIFICATION':
        return `Notify: "${data.config?.message || 'Update'}"`;
      case 'GENERATE_CERTIFICATE':
        return `Gen Certificate: ${data.config?.courseName || 'Course'}`;
      default:
        return 'Configure Action';
    }
  };

  return (
    <div
      className={`min-w-[220px] rounded-xl border bg-slate-950/85 backdrop-blur-md text-slate-100 shadow-xl transition-all duration-300 ${
        selected ? 'border-emerald-500 shadow-emerald-500/15 scale-[1.02]' : 'border-emerald-950/50 hover:border-emerald-800'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        id="input"
        style={{
          background: '#94a3b8',
          width: 8,
          height: 8,
          border: '2px solid #000',
        }}
      />

      <div className="flex items-center justify-between border-b border-emerald-950/40 bg-emerald-950/20 px-3 py-2.5 rounded-t-xl">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
            <CheckSquare className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">Action</span>
        </div>
      </div>

      <div className="p-3">
        <h4 className="text-sm font-medium text-white">{data.label || 'Action Step'}</h4>
        <p className="mt-1 text-[11px] text-slate-400 bg-slate-900/50 px-2 py-1 rounded border border-slate-800/40 font-mono truncate">
          {getDetails()}
        </p>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        id="output"
        style={{
          background: '#10b981',
          width: 8,
          height: 8,
          border: '2px solid #000',
        }}
      />
    </div>
  );
};
