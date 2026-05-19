import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET workflow by ID
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const userId = (session.user as any).id;

    const workflow = await prisma.workflow.findFirst({
      where: { id, userId },
      include: {
        trigger: true,
        conditions: true,
        actions: true,
        runs: {
          orderBy: { startedAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!workflow) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    return NextResponse.json(workflow);
  } catch (error: any) {
    console.error('Workflow GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT update workflow
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const userId = (session.user as any).id;
    const body = await request.json();

    const { name, description, isActive, nodes, edges } = body;

    // Check ownership
    const existingWorkflow = await prisma.workflow.findFirst({
      where: { id, userId },
    });

    if (!existingWorkflow) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (nodes !== undefined) updateData.nodes = JSON.stringify(nodes);
    if (edges !== undefined) updateData.edges = JSON.stringify(edges);

    // Perform database updates
    const updatedWorkflow = await prisma.$transaction(async (tx) => {
      // 1. Update basic fields
      const wf = await tx.workflow.update({
        where: { id },
        data: updateData,
      });

      // 2. If nodes were updated, sync relations (triggers, conditions, actions)
      if (nodes !== undefined) {
        const parsedNodes = Array.isArray(nodes) ? nodes : JSON.parse(nodes);

        // SYNC TRIGGER
        const triggerNode = parsedNodes.find((n: any) => n.type === 'triggerNode');
        if (triggerNode) {
          const type = triggerNode.data?.type || 'QUIZ_SUBMITTED';
          const config = JSON.stringify(triggerNode.data?.config || {});

          await tx.trigger.upsert({
            where: { workflowId: id },
            update: { type, config },
            create: { workflowId: id, type, config },
          });
        }

        // SYNC CONDITIONS
        const conditionNodes = parsedNodes.filter((n: any) => n.type === 'conditionNode');
        // Delete current conditions
        await tx.condition.deleteMany({
          where: { workflowId: id },
        });
        // Create new conditions
        if (conditionNodes.length > 0) {
          await tx.condition.createMany({
            data: conditionNodes.map((cn: any) => ({
              workflowId: id,
              field: cn.data?.field || 'score',
              operator: cn.data?.operator || 'GREATER_THAN',
              value: String(cn.data?.value || '90'),
            })),
          });
        }

        // SYNC ACTIONS
        const actionNodes = parsedNodes.filter((n: any) => n.type === 'actionNode');
        // Delete current actions
        await tx.action.deleteMany({
          where: { workflowId: id },
        });
        // Create new actions
        if (actionNodes.length > 0) {
          await tx.action.createMany({
            data: actionNodes.map((an: any, index: number) => ({
              workflowId: id,
              type: an.data?.type || 'SEND_EMAIL',
              config: JSON.stringify(an.data?.config || {}),
              order: index,
            })),
          });
        }
      }

      return wf;
    });

    // Fetch final updated workflow with relations
    const finalWf = await prisma.workflow.findUnique({
      where: { id },
      include: {
        trigger: true,
        conditions: true,
        actions: true,
      },
    });

    return NextResponse.json(finalWf);
  } catch (error: any) {
    console.error('Workflow PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE workflow
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const userId = (session.user as any).id;

    // Check ownership
    const existingWorkflow = await prisma.workflow.findFirst({
      where: { id, userId },
    });

    if (!existingWorkflow) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    await prisma.workflow.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Workflow deleted successfully' });
  } catch (error: any) {
    console.error('Workflow DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
