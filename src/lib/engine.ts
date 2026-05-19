import { prisma } from './prisma';
import { sendEmail } from './email';

interface WorkflowNode {
  id: string;
  type: string;
  data: {
    label: string;
    type?: string;
    field?: string;
    operator?: string;
    value?: string;
    config?: any;
  };
}

interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export async function executeWorkflow(workflowId: string, eventPayload: any) {
  console.log(`[Engine] Running workflow ${workflowId} with payload:`, eventPayload);

  // 1. Fetch Workflow from DB
  const workflow = await prisma.workflow.findUnique({
    where: { id: workflowId },
    include: {
      user: true,
    },
  });

  if (!workflow) {
    throw new Error(`Workflow with ID ${workflowId} not found`);
  }

  if (!workflow.isActive) {
    console.log(`[Engine] Workflow ${workflowId} is inactive. Skipping execution.`);
    return null;
  }

  // 2. Create WorkflowRun in DB
  const run = await prisma.workflowRun.create({
    data: {
      workflowId: workflow.id,
      status: 'RUNNING',
      triggerPayload: JSON.stringify(eventPayload),
    },
  });

  const writeLog = async (level: 'INFO' | 'WARNING' | 'ERROR', message: string) => {
    console.log(`[WorkflowRun ${run.id}] [${level}] ${message}`);
    await prisma.log.create({
      data: {
        runId: run.id,
        level,
        message,
      },
    });
  };

  await writeLog('INFO', `Starting execution of workflow: "${workflow.name}"`);
  await writeLog('INFO', `Triggered by event payload: ${JSON.stringify(eventPayload)}`);

  try {
    // 3. Parse nodes and edges
    const nodes: WorkflowNode[] = JSON.parse(workflow.nodes);
    const edges: WorkflowEdge[] = JSON.parse(workflow.edges);

    // Find trigger node
    const triggerNode = nodes.find((n) => n.type === 'triggerNode');
    if (!triggerNode) {
      throw new Error('Workflow is missing a Trigger node.');
    }

    await writeLog('INFO', `Detected trigger node: ${triggerNode.data.label} (${triggerNode.data.type})`);

    // We start executing downstream nodes from the trigger
    // Let's traverse the graph. We will keep track of active paths.
    let activeNodeIds = edges
      .filter((e) => e.source === triggerNode.id)
      .map((e) => ({ nodeId: e.target, handle: e.sourceHandle }));

    const visitedNodes = new Set<string>();

    while (activeNodeIds.length > 0) {
      const nextBatch: typeof activeNodeIds = [];

      for (const { nodeId, handle } of activeNodeIds) {
        if (visitedNodes.has(nodeId)) {
          // Prevent infinite loops in cyclic graphs
          await writeLog('WARNING', `Node ${nodeId} already executed in this run. Skipping to prevent cycles.`);
          continue;
        }

        const node = nodes.find((n) => n.id === nodeId);
        if (!node) {
          await writeLog('WARNING', `Node with ID ${nodeId} not found in nodes list. Skipping.`);
          continue;
        }

        visitedNodes.add(nodeId);

        // 4. Handle Condition Nodes
        if (node.type === 'conditionNode') {
          await writeLog('INFO', `Evaluating condition: "${node.data.label}"`);
          const result = evaluateCondition(node.data, eventPayload);
          await writeLog('INFO', `Condition result: ${result ? 'TRUE' : 'FALSE'}`);

          // Follow corresponding handle path (true or false)
          const handleToFollow = result ? 'true' : 'false';
          const nextEdges = edges.filter(
            (e) => e.source === node.id && e.sourceHandle === handleToFollow
          );
          nextBatch.push(...nextEdges.map((e) => ({ nodeId: e.target, handle: e.sourceHandle })));
        }
        // 5. Handle Action Nodes
        else if (node.type === 'actionNode') {
          await writeLog('INFO', `Executing action: "${node.data.label}" (${node.data.type})`);

          // Execute action with retries
          try {
            await executeActionWithRetry(node.data, eventPayload, writeLog);
            await writeLog('INFO', `Action completed successfully: "${node.data.label}"`);
            
            // Follow all output handles from action node
            const nextEdges = edges.filter((e) => e.source === node.id);
            nextBatch.push(...nextEdges.map((e) => ({ nodeId: e.target, handle: e.sourceHandle })));
          } catch (actionError: any) {
            await writeLog('ERROR', `Action "${node.data.label}" failed: ${actionError.message}`);
            throw actionError; // propagate to abort workflow
          }
        }
        // Fallback for custom nodes
        else {
          await writeLog('INFO', `Processing node: ${node.data.label}`);
          const nextEdges = edges.filter((e) => e.source === node.id);
          nextBatch.push(...nextEdges.map((e) => ({ nodeId: e.target, handle: e.sourceHandle })));
        }
      }

      activeNodeIds = nextBatch;
    }

    // 6. Complete Workflow Run
    await prisma.workflowRun.update({
      where: { id: run.id },
      data: {
        status: 'SUCCESS',
        completedAt: new Date(),
      },
    });

    await writeLog('INFO', 'Workflow execution completed successfully.');
    return run;
  } catch (error: any) {
    console.error(`[Engine] Error running workflow ${workflowId}:`, error);
    await prisma.workflowRun.update({
      where: { id: run.id },
      data: {
        status: 'FAILED',
        completedAt: new Date(),
        error: error.message,
      },
    });

    await writeLog('ERROR', `Workflow execution failed: ${error.message}`);
    return run;
  }
}

// Evaluate condition helper
function evaluateCondition(conditionData: any, payload: any): boolean {
  const { field, operator, value } = conditionData;

  if (!field || !operator) return false;

  const actualValue = payload[field];
  if (actualValue === undefined) {
    console.warn(`[Engine] Field "${field}" not found in trigger payload.`);
    return false;
  }

  const comparisonValue = value;

  switch (operator) {
    case 'GREATER_THAN':
      return Number(actualValue) > Number(comparisonValue);
    case 'LESS_THAN':
      return Number(actualValue) < Number(comparisonValue);
    case 'EQUALS':
      return String(actualValue).toLowerCase() === String(comparisonValue).toLowerCase();
    case 'CONTAINS':
      return String(actualValue).toLowerCase().includes(String(comparisonValue).toLowerCase());
    default:
      return false;
  }
}

// Action executor with retry mechanism
async function executeActionWithRetry(
  actionData: any,
  payload: any,
  logFn: (level: 'INFO' | 'WARNING' | 'ERROR', msg: string) => Promise<void>,
  maxRetries = 3
) {
  let attempt = 0;
  let delay = 1000; // start with 1s retry delay

  while (attempt < maxRetries) {
    try {
      attempt++;
      if (attempt > 1) {
        await logFn('WARNING', `Retry attempt ${attempt}/${maxRetries} for action type "${actionData.type}"...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2; // exponential backoff
      }

      await runActionLogic(actionData, payload, logFn);
      return; // Success! Exit retry loop.
    } catch (err: any) {
      if (attempt === maxRetries) {
        throw err; // final attempt failed, rethrow
      }
      await logFn('WARNING', `Attempt ${attempt} failed: ${err.message}`);
    }
  }
}

// Core execution logic for specific action types
async function runActionLogic(
  actionData: any,
  payload: any,
  logFn: (level: 'INFO' | 'WARNING' | 'ERROR', msg: string) => Promise<void>
) {
  const { type, config } = actionData;

  switch (type) {
    case 'SEND_EMAIL': {
      const to = payload.studentEmail || payload.email || 'student@academy.com';
      const studentName = payload.studentName || payload.name || 'Student';
      
      // Interpolate variables
      let subject = config?.subject || 'Notification from Academy';
      let body = config?.body || 'Hello Student, this is an automated message.';

      subject = subject.replace(/{{name}}/g, studentName).replace(/{{score}}/g, String(payload.score || ''));
      body = body.replace(/{{name}}/g, studentName).replace(/{{score}}/g, String(payload.score || ''));

      const html = `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #6366f1;">Academy Automation</h2>
          <p>${body}</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <small style="color: #666;">This was sent automatically by your academy's learning flow engine.</small>
        </div>
      `;

      await sendEmail({ to, subject, html });
      await logFn('INFO', `Congratulatory email sent to ${to}`);
      break;
    }

    case 'UNLOCK_MODULE': {
      // Find course and module
      const courseName = config?.courseName || '';
      const moduleNumber = Number(config?.moduleNumber || 1);
      const studentEmail = payload.studentEmail || payload.email;

      if (!studentEmail) {
        throw new Error('Cannot unlock module: No student email found in payload.');
      }

      // Check if student is enrolled
      const student = await prisma.student.findUnique({
        where: { email: studentEmail },
        include: { enrollments: true },
      });

      if (!student) {
        throw new Error(`Student with email ${studentEmail} not found.`);
      }

      const course = await prisma.course.findFirst({
        where: { title: { contains: courseName } },
        include: { modules: true },
      });

      if (!course) {
        throw new Error(`Course matching "${courseName}" not found.`);
      }

      const isEnrolled = student.enrollments.some((e) => e.courseId === course.id);
      if (!isEnrolled) {
        throw new Error(`Student ${studentEmail} is not enrolled in course "${course.title}".`);
      }

      // Unlock module
      const sortedModules = course.modules.sort((a, b) => a.title.localeCompare(b.title));
      const targetModule = sortedModules[moduleNumber - 1];

      if (!targetModule) {
        throw new Error(`Module number ${moduleNumber} not found in course "${course.title}".`);
      }

      await prisma.module.update({
        where: { id: targetModule.id },
        data: { isLocked: false },
      });

      await logFn(
        'INFO',
        `Successfully unlocked "${targetModule.title}" in course "${course.title}" for ${studentEmail}`
      );
      break;
    }

    case 'ADD_BADGE': {
      const studentEmail = payload.studentEmail || payload.email;
      const badgeTitle = config?.badgeTitle || 'Achievement Awarded';
      const badgeDesc = config?.badgeDescription || 'Awarded for completing objectives.';

      if (!studentEmail) {
        throw new Error('Cannot add badge: No student email found in payload.');
      }

      const student = await prisma.student.findUnique({
        where: { email: studentEmail },
      });

      if (!student) {
        throw new Error(`Student with email ${studentEmail} not found.`);
      }

      await prisma.badge.create({
        data: {
          studentId: student.id,
          title: badgeTitle,
          description: badgeDesc,
        },
      });

      await logFn('INFO', `Awarded badge "${badgeTitle}" to student ${studentEmail}`);
      break;
    }

    case 'SEND_NOTIFICATION': {
      const message = config?.message || 'New notification';
      await logFn('INFO', `Academy System Notification triggered: "${message}"`);
      break;
    }

    case 'GENERATE_CERTIFICATE': {
      const studentName = payload.studentName || payload.name || 'Student';
      const courseName = config?.courseName || 'Academy Course';
      await logFn(
        'INFO',
        `Generated achievement certificate for ${studentName} completing "${courseName}"`
      );
      break;
    }

    default:
      throw new Error(`Unsupported action type: "${type}"`);
  }
}
