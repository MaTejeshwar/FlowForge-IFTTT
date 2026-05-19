import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { executeWorkflow } from '@/lib/engine';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const userId = (session.user as any).id;

    // Check ownership
    const workflow = await prisma.workflow.findFirst({
      where: { id, userId },
      include: { trigger: true },
    });

    if (!workflow) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    // Get event payload from request (optional)
    let payload: any = null;
    try {
      const body = await request.json();
      payload = body.payload;
    } catch (e) {
      // Body is empty or not JSON
    }

    // If payload is empty, generate mock data based on the trigger type
    if (!payload || Object.keys(payload).length === 0) {
      const triggerType = workflow.trigger?.type || 'QUIZ_SUBMITTED';

      switch (triggerType) {
        case 'QUIZ_SUBMITTED':
          payload = {
            studentName: 'Alice Smith',
            studentEmail: 'alice@academy.com',
            quizTitle: 'AI/ML Basics Quiz',
            score: 95.5,
          };
          break;
        case 'STUDENT_ENROLLED':
          payload = {
            studentName: 'Bob Jones',
            studentEmail: 'bob@academy.com',
            courseName: 'Full-Stack Web Development',
            enrolledAt: new Date().toISOString(),
          };
          break;
        case 'ASSIGNMENT_COMPLETED':
          payload = {
            studentName: 'Charlie Brown',
            studentEmail: 'charlie@academy.com',
            assignmentTitle: 'API Route Design',
            score: 85.0,
          };
          break;
        case 'PAYMENT_SUCCESSFUL':
          payload = {
            studentName: 'Alice Smith',
            studentEmail: 'alice@academy.com',
            amount: 199.0,
            courseName: 'Advanced Python Programming',
          };
          break;
        default:
          payload = {
            studentName: 'Demo Student',
            studentEmail: 'demo@academy.com',
            message: 'Manual automation test run',
          };
      }
    }

    // Run the engine
    const runResult = await executeWorkflow(id, payload);

    if (!runResult) {
      return NextResponse.json({ error: 'Failed to execute workflow. Is it active?' }, { status: 400 });
    }

    // Fetch the run with its logs
    const runWithLogs = await prisma.workflowRun.findUnique({
      where: { id: runResult.id },
      include: {
        logs: {
          orderBy: { timestamp: 'asc' },
        },
      },
    });

    return NextResponse.json(runWithLogs);
  } catch (error: any) {
    console.error('Workflow run simulation error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
