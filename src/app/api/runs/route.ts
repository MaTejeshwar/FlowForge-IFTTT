import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    // Parse URL parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const workflowId = searchParams.get('workflowId');
    const search = searchParams.get('search');

    // Build Prisma query filter
    const whereClause: any = {
      workflow: {
        userId: userId,
      },
    };

    if (status) {
      whereClause.status = status;
    }

    if (workflowId) {
      whereClause.workflowId = workflowId;
    }

    if (search) {
      whereClause.OR = [
        {
          workflow: {
            name: {
              contains: search,
            },
          },
        },
        {
          error: {
            contains: search,
          },
        },
        {
          triggerPayload: {
            contains: search,
          },
        },
      ];
    }

    const runs = await prisma.workflowRun.findMany({
      where: whereClause,
      orderBy: {
        startedAt: 'desc',
      },
      include: {
        workflow: {
          select: {
            name: true,
            trigger: true,
          },
        },
        logs: {
          orderBy: {
            timestamp: 'asc',
          },
        },
      },
    });

    return NextResponse.json(runs);
  } catch (error: any) {
    console.error('Runs GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
