import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

    // Fetch original workflow
    const original = await prisma.workflow.findFirst({
      where: { id, userId },
      include: {
        trigger: true,
        conditions: true,
        actions: true,
      },
    });

    if (!original) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    // Duplicate
    const copy = await prisma.$transaction(async (tx) => {
      const duplicatedWf = await tx.workflow.create({
        data: {
          userId,
          name: `${original.name} (Copy)`,
          description: original.description ? `${original.description} (Copy)` : '',
          isActive: false, // Default copy to disabled
          nodes: original.nodes,
          edges: original.edges,
        },
      });

      // Clone trigger
      if (original.trigger) {
        await tx.trigger.create({
          data: {
            workflowId: duplicatedWf.id,
            type: original.trigger.type,
            config: original.trigger.config,
          },
        });
      }

      // Clone conditions
      if (original.conditions.length > 0) {
        await tx.condition.createMany({
          data: original.conditions.map((c) => ({
            workflowId: duplicatedWf.id,
            field: c.field,
            operator: c.operator,
            value: c.value,
          })),
        });
      }

      // Clone actions
      if (original.actions.length > 0) {
        await tx.action.createMany({
          data: original.actions.map((a) => ({
            workflowId: duplicatedWf.id,
            type: a.type,
            config: a.config,
            order: a.order,
          })),
        });
      }

      return duplicatedWf;
    });

    return NextResponse.json(copy, { status: 201 });
  } catch (error: any) {
    console.error('Workflow duplicate error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
