import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    // 1. Total & Active Workflows
    const totalWorkflows = await prisma.workflow.count({
      where: { userId },
    });

    const activeWorkflows = await prisma.workflow.count({
      where: { userId, isActive: true },
    });

    // 2. Successful & Failed Runs
    const successfulRuns = await prisma.workflowRun.count({
      where: {
        workflow: { userId },
        status: 'SUCCESS',
      },
    });

    const failedRuns = await prisma.workflowRun.count({
      where: {
        workflow: { userId },
        status: 'FAILED',
      },
    });

    // 3. Recent Runs Activity
    const recentActivity = await prisma.workflowRun.findMany({
      where: {
        workflow: { userId },
      },
      orderBy: {
        startedAt: 'desc',
      },
      take: 8,
      include: {
        workflow: {
          select: {
            name: true,
          },
        },
      },
    });

    // 4. Chart Data (Past 7 Days)
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const startOfDay = new Date(date.setHours(0, 0, 0, 0));
      const endOfDay = new Date(date.setHours(23, 59, 59, 999));

      const daySuccess = await prisma.workflowRun.count({
        where: {
          workflow: { userId },
          status: 'SUCCESS',
          startedAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      });

      const dayFailed = await prisma.workflowRun.count({
        where: {
          workflow: { userId },
          status: 'FAILED',
          startedAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      });

      chartData.push({
        date: startOfDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        success: daySuccess,
        failed: dayFailed,
      });
    }

    return NextResponse.json({
      totalWorkflows,
      activeWorkflows,
      successfulRuns,
      failedRuns,
      recentActivity,
      chartData,
    });
  } catch (error: any) {
    console.error('Stats endpoint error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
