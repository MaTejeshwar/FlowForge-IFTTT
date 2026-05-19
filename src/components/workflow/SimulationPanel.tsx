import React, { useState, useEffect } from 'react';
import { Play, Loader2, CheckCircle2, XCircle, Terminal, HelpCircle, AlertTriangle } from 'lucide-react';

interface SimulationPanelProps {
  workflowId: string;
  triggerType: string;
}

export default function SimulationPanel({ workflowId, triggerType }: SimulationPanelProps) {
  const [students, setStudents] = useState<any[]>([]);
  const [selectedEmail, setSelectedEmail] = useState('');
  const [score, setScore] = useState(95);
  const [amount, setAmount] = useState(199);
  const [courseName, setCourseName] = useState('Introduction to AI/ML');
  const [quizTitle, setQuizTitle] = useState('AI/ML Basics Quiz');
  
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'FAILED'>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadStudents() {
      try {
        const res = await fetch('/api/academy');
        if (res.ok) {
          const data = await res.json();
          setStudents(data.students || []);
          if (data.students?.length > 0) {
            setSelectedEmail(data.students[0].email);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadStudents();
  }, []);

  const handleRunSimulation = async () => {
    setIsRunning(true);
    setStatus('IDLE');
    setLogs([]);
    setErrorMessage('');

    // Find student details
    const student = students.find((s) => s.email === selectedEmail) || {
      name: 'Alice Smith',
      email: 'alice@academy.com',
    };

    let payload: any = {};
    if (triggerType === 'QUIZ_SUBMITTED') {
      payload = {
        studentName: student.name,
        studentEmail: student.email,
        quizTitle: quizTitle,
        score: Number(score),
      };
    } else if (triggerType === 'STUDENT_ENROLLED') {
      payload = {
        studentName: student.name,
        studentEmail: student.email,
        courseName: courseName,
      };
    } else if (triggerType === 'ASSIGNMENT_COMPLETED') {
      payload = {
        studentName: student.name,
        studentEmail: student.email,
        assignmentTitle: 'Visual Builder Coding',
        score: Number(score),
      };
    } else if (triggerType === 'PAYMENT_SUCCESSFUL') {
      payload = {
        studentName: student.name,
        studentEmail: student.email,
        amount: Number(amount),
        courseName: courseName,
      };
    }

    try {
      // Small simulated delay for realistic feel
      await new Promise((resolve) => setTimeout(resolve, 600));

      const res = await fetch(`/api/workflows/${workflowId}/run`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ payload }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to simulate workflow');
      }

      const runResult = await res.json();
      setStatus(runResult.status);
      setLogs(runResult.logs || []);
      if (runResult.status === 'FAILED') {
        setErrorMessage(runResult.error || 'Execution aborted due to actions failure');
      }
    } catch (err: any) {
      console.error(err);
      setStatus('FAILED');
      setErrorMessage(err.message || 'Network error encountered during simulation');
      setLogs((prev) => [
        ...prev,
        { level: 'ERROR', message: `Engine connection error: ${err.message}`, timestamp: new Date() },
      ]);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="bg-slate-950/80 border border-slate-900 rounded-xl p-5 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Play className="h-4 w-4 text-indigo-400 fill-indigo-400/10" />
          Test Run Simulation
        </h3>
        <span className="text-[10px] bg-slate-900 text-indigo-300 border border-indigo-950/50 px-2 py-0.5 rounded font-mono">
          {triggerType}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Configuration Panel */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Select Test Student
            </label>
            <select
              value={selectedEmail}
              onChange={(e) => setSelectedEmail(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {students.map((student) => (
                <option key={student.id} value={student.email}>
                  {student.name} ({student.email})
                </option>
              ))}
              {students.length === 0 && <option value="">No students found (Seeding error)</option>}
            </select>
          </div>

          {triggerType === 'QUIZ_SUBMITTED' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Quiz Title
                </label>
                <input
                  type="text"
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  <span>Score Score</span>
                  <span className="text-white font-mono">{score}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </>
          )}

          {triggerType === 'STUDENT_ENROLLED' && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Target Course
              </label>
              <select
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Introduction to AI/ML">Introduction to AI/ML</option>
                <option value="Full-Stack Web Development">Full-Stack Web Development</option>
                <option value="Advanced Python Programming">Advanced Python Programming</option>
              </select>
            </div>
          )}

          {triggerType === 'PAYMENT_SUCCESSFUL' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Payment Amount
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Course Enrolling In
                </label>
                <select
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Introduction to AI/ML">Introduction to AI/ML</option>
                  <option value="Full-Stack Web Development">Full-Stack Web Development</option>
                  <option value="Advanced Python Programming">Advanced Python Programming</option>
                </select>
              </div>
            </div>
          )}

          <button
            onClick={handleRunSimulation}
            disabled={isRunning}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 font-medium text-sm text-white transition-all duration-200 border border-indigo-500/25 shadow-lg shadow-indigo-600/10 cursor-pointer"
          >
            {isRunning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Executing Traversal...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Run Mock Event Trigger
              </>
            )}
          </button>
        </div>

        {/* Live Terminal Log Panel */}
        <div className="flex flex-col h-[280px] bg-slate-950 border border-slate-900 rounded-lg overflow-hidden">
          <div className="flex items-center justify-between bg-slate-900/60 px-3 py-2 border-b border-slate-900">
            <div className="flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-indigo-400" />
              <span className="text-xs font-mono font-semibold text-slate-300">Live Execution Console</span>
            </div>
            
            {status === 'SUCCESS' && (
              <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">
                <CheckCircle2 className="h-2.5 w-2.5" />
                PASSED
              </span>
            )}
            
            {status === 'FAILED' && (
              <span className="flex items-center gap-1 text-[10px] text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded font-bold">
                <XCircle className="h-2.5 w-2.5" />
                FAILED
              </span>
            )}

            {isRunning && (
              <span className="flex items-center gap-1 text-[10px] text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded font-bold animate-pulse">
                RUNNING
              </span>
            )}

            {status === 'IDLE' && !isRunning && (
              <span className="text-[10px] text-slate-500 font-mono">STANDBY</span>
            )}
          </div>

          <div className="flex-1 p-3 overflow-y-auto font-mono text-[11px] leading-relaxed text-slate-300 space-y-1.5 scrollbar-thin">
            {logs.length === 0 && !isRunning && (
              <div className="flex flex-col items-center justify-center h-full text-slate-600">
                <HelpCircle className="h-8 w-8 mb-1" />
                <p>Waiting for simulation event...</p>
                <p className="text-[10px] text-slate-700">Configure parameters and click run.</p>
              </div>
            )}
            
            {isRunning && logs.length === 0 && (
              <div className="flex items-center justify-center h-full gap-2 text-indigo-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Traversing node graph paths...</span>
              </div>
            )}

            {logs.map((log, index) => (
              <div
                key={index}
                className={`flex gap-2 items-start border-l-2 pl-2 ${
                  log.level === 'ERROR'
                    ? 'border-rose-500 text-rose-300 bg-rose-500/5 py-0.5'
                    : log.level === 'WARNING'
                    ? 'border-amber-500 text-amber-300 bg-amber-500/5 py-0.5'
                    : 'border-indigo-500/40 text-slate-300'
                }`}
              >
                <span className="text-slate-600 select-none">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
                <span className="flex-1 whitespace-pre-wrap">{log.message}</span>
              </div>
            ))}

            {errorMessage && (
              <div className="text-rose-400 font-semibold bg-rose-500/10 border border-rose-500/20 rounded p-2.5 mt-2 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs">Fatal Execution Failure:</p>
                  <p className="text-[10px] font-normal leading-normal">{errorMessage}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
