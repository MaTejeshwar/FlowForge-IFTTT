import React, { useEffect, useState } from 'react';
import { Node } from '@xyflow/react';
import { Mail, Shield, BookOpen, Trash2, Award, Info, AlertTriangle } from 'lucide-react';

interface SidebarConfigProps {
  selectedNode: Node | null;
  onUpdateNode: (nodeId: string, data: any) => void;
  onDeleteNode: (nodeId: string) => void;
}

export default function SidebarConfig({
  selectedNode,
  onUpdateNode,
  onDeleteNode,
}: SidebarConfigProps) {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchAcademyData() {
      try {
        setLoading(true);
        const res = await fetch('/api/academy');
        if (res.ok) {
          const data = await res.json();
          setCourses(data.courses || []);
        }
      } catch (err) {
        console.error('Error fetching academy data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchAcademyData();
  }, []);

  if (!selectedNode) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center text-slate-500 bg-slate-950/30 border-l border-slate-900">
        <Info className="h-8 w-8 mb-2 text-slate-700" />
        <p className="text-sm font-medium">Select a node on the canvas to configure its settings.</p>
        <p className="text-xs text-slate-600 mt-1 max-w-[200px]">
          Triggers start the workflow, Conditions filter events, and Actions run tasks.
        </p>
      </div>
    );
  }

  const { id, type } = selectedNode;
  const data = selectedNode.data as any;

  // Handle local state change helpers
  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateNode(id, { label: e.target.value });
  };

  const handleConfigChange = (key: string, value: any) => {
    const currentConfig = data.config || {};
    onUpdateNode(id, {
      config: {
        ...currentConfig,
        [key]: value,
      },
    });
  };

  return (
    <div className="flex h-full flex-col bg-slate-950/90 text-slate-100 border-l border-slate-900 w-80 shadow-2xl overflow-y-auto">
      {/* Node Header */}
      <div className="p-4 border-b border-slate-900 flex justify-between items-center bg-slate-900/20">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/10">
            {type === 'triggerNode' ? 'Trigger' : type === 'conditionNode' ? 'Condition' : 'Action'}
          </span>
          <h3 className="text-sm font-semibold text-white mt-1.5 font-mono truncate max-w-[180px]">{id}</h3>
        </div>
        <button
          onClick={() => onDeleteNode(id)}
          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white hover:border-transparent transition-all duration-200"
          title="Delete Node"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="p-5 flex-1 space-y-5">
        {/* Node Label Title */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Display Name</label>
          <input
            type="text"
            value={data.label || ''}
            onChange={handleLabelChange}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
          />
        </div>

        {/* 1. TRIGGER NODE CONFIGURATIONS */}
        {type === 'triggerNode' && (
          <div className="space-y-4 border-t border-slate-900 pt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Event Source</label>
              <select
                value={data.type || 'QUIZ_SUBMITTED'}
                onChange={(e) => {
                  const val = e.target.value;
                  let label = 'Quiz Score Submitted';
                  if (val === 'STUDENT_ENROLLED') label = 'Student Enrolled';
                  if (val === 'ASSIGNMENT_COMPLETED') label = 'Assignment Completed';
                  if (val === 'PAYMENT_SUCCESSFUL') label = 'Payment Successful';
                  
                  onUpdateNode(id, {
                    type: val,
                    label,
                    config: {}, // Reset config
                  });
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="QUIZ_SUBMITTED">Quiz Score Submitted</option>
                <option value="STUDENT_ENROLLED">Student Enrolled</option>
                <option value="ASSIGNMENT_COMPLETED">Assignment Completed</option>
                <option value="PAYMENT_SUCCESSFUL">Payment Successful</option>
              </select>
            </div>

            {data.type === 'QUIZ_SUBMITTED' && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Quiz Filter</label>
                <input
                  type="text"
                  placeholder="e.g. AI/ML Basics Quiz (or empty for all)"
                  value={data.config?.quizTitle || ''}
                  onChange={(e) => handleConfigChange('quizTitle', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}
          </div>
        )}

        {/* 2. CONDITION NODE CONFIGURATIONS */}
        {type === 'conditionNode' && (
          <div className="space-y-4 border-t border-slate-900 pt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Evaluation Variable</label>
              <select
                value={data.field || 'score'}
                onChange={(e) => onUpdateNode(id, { field: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="score">Quiz/Assignment Score (%)</option>
                <option value="courseName">Course Name</option>
                <option value="attendanceRate">Attendance Rate (%)</option>
                <option value="amount">Payment Amount ($)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Operator</label>
              <select
                value={data.operator || 'GREATER_THAN'}
                onChange={(e) => onUpdateNode(id, { operator: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="GREATER_THAN">Is Greater Than (&gt;)</option>
                <option value="LESS_THAN">Is Less Than (&lt;)</option>
                <option value="EQUALS">Is Exactly Equal To (=)</option>
                <option value="CONTAINS">Contains Text</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Value to Compare</label>
              <input
                type="text"
                placeholder="e.g. 90, AI/ML, or PRESENT"
                value={data.value || ''}
                onChange={(e) => onUpdateNode(id, { value: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        )}

        {/* 3. ACTION NODE CONFIGURATIONS */}
        {type === 'actionNode' && (
          <div className="space-y-4 border-t border-slate-900 pt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Action Type</label>
              <select
                value={data.type || 'SEND_EMAIL'}
                onChange={(e) => {
                  const val = e.target.value;
                  let label = 'Send Congrats Email';
                  if (val === 'UNLOCK_MODULE') label = 'Unlock Module';
                  if (val === 'ADD_BADGE') label = 'Award Badge/Reward';
                  if (val === 'SEND_NOTIFICATION') label = 'System Notification';
                  if (val === 'GENERATE_CERTIFICATE') label = 'Generate Certificate';

                  onUpdateNode(id, {
                    type: val,
                    label,
                    config: {}, // Reset config
                  });
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="SEND_EMAIL">Send Congratulatory Email</option>
                <option value="UNLOCK_MODULE">Unlock Course Module</option>
                <option value="ADD_BADGE">Award Achievement Badge</option>
                <option value="SEND_NOTIFICATION">Send Admin System Alert</option>
                <option value="GENERATE_CERTIFICATE">Generate Completion PDF</option>
              </select>
            </div>

            {/* A. SEND EMAIL CONFIG */}
            {data.type === 'SEND_EMAIL' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Subject Line</label>
                  <input
                    type="text"
                    value={data.config?.subject || ''}
                    onChange={(e) => handleConfigChange('subject', e.target.value)}
                    placeholder="Congrats on {{score}}%!"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Email Body</label>
                  <textarea
                    value={data.config?.body || ''}
                    onChange={(e) => handleConfigChange('body', e.target.value)}
                    placeholder="Hi {{name}}, great job on scoring {{score}}% on your quiz!"
                    rows={4}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                  <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                    <Info className="h-3 w-3" />
                    Placeholders: {"{{name}}"}, {"{{score}}"}
                  </span>
                </div>
              </div>
            )}

            {/* B. UNLOCK MODULE CONFIG */}
            {data.type === 'UNLOCK_MODULE' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Target Course</label>
                  <select
                    value={data.config?.courseName || ''}
                    onChange={(e) => handleConfigChange('courseName', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">-- Select Course --</option>
                    {courses.map((course: any) => (
                      <option key={course.id} value={course.title}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Module Index to Unlock</label>
                  <select
                    value={data.config?.moduleNumber || '1'}
                    onChange={(e) => handleConfigChange('moduleNumber', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="1">Module 1 (Intro)</option>
                    <option value="2">Module 2</option>
                    <option value="3">Module 3 (Intermediate)</option>
                    <option value="4">Module 4 (Advanced)</option>
                  </select>
                </div>
              </div>
            )}

            {/* C. AWARD BADGE CONFIG */}
            {data.type === 'ADD_BADGE' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Badge Title</label>
                  <input
                    type="text"
                    value={data.config?.badgeTitle || ''}
                    onChange={(e) => handleConfigChange('badgeTitle', e.target.value)}
                    placeholder="AI/ML Mastermind"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
                  <input
                    type="text"
                    value={data.config?.badgeDescription || ''}
                    onChange={(e) => handleConfigChange('badgeDescription', e.target.value)}
                    placeholder="Scored over 90% on the final course exam."
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* D. SYSTEM NOTIFICATION CONFIG */}
            {data.type === 'SEND_NOTIFICATION' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Alert Message</label>
                <input
                  type="text"
                  value={data.config?.message || ''}
                  onChange={(e) => handleConfigChange('message', e.target.value)}
                  placeholder="Student {{name}} has achieved high marks!"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}

            {/* E. GENERATE CERTIFICATE CONFIG */}
            {data.type === 'GENERATE_CERTIFICATE' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Course Title on Certificate</label>
                <select
                  value={data.config?.courseName || ''}
                  onChange={(e) => handleConfigChange('courseName', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="">-- Select Course --</option>
                  {courses.map((course: any) => (
                    <option key={course.id} value={course.title}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-900 bg-slate-900/10">
        <p className="text-[10px] text-slate-500 flex items-center gap-1.5">
          <Info className="h-3 w-3" />
          Settings are saved instantly in-memory. Click save in the toolbar to commit to the server.
        </p>
      </div>
    </div>
  );
}
