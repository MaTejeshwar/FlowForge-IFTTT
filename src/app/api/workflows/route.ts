import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET all workflows for current user
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const workflows = await prisma.workflow.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: {
          select: { runs: true },
        },
        trigger: true,
        conditions: true,
        actions: true,
      },
    });

    return NextResponse.json(workflows);
  } catch (error: any) {
    console.error('Workflows GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST create new workflow
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await request.json();
    const { name, description } = body;

    if (!name) {
      return NextResponse.json({ error: 'Workflow name is required' }, { status: 400 });
    }

    // Default visual nodes for React Flow
    const defaultNodes = [
      {
        id: 'node-trigger',
        type: 'triggerNode',
        position: { x: 250, y: 100 },
        data: {
          label: 'Student Enrolled',
          type: 'STUDENT_ENROLLED',
          config: {},
        },
      },
    ];

    const defaultEdges: any[] = [];

    const workflow = await prisma.workflow.create({
      data: {
        userId,
        name,
        description: description || 'New automation rules for academy events',
        isActive: false, // default disabled
        nodes: JSON.stringify(defaultNodes),
        edges: JSON.stringify(defaultEdges),
        trigger: {
          create: {
            type: 'STUDENT_ENROLLED',
            config: '{}',
          },
        },
      },
      include: {
        trigger: true,
        conditions: true,
        actions: true,
      },
    });

    return NextResponse.json(workflow, { status: 201 });
  } catch (error: any) {
    console.error('Workflows POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
