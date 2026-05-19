const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const bcrypt = require('bcryptjs');

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || 'file:./dev.db'
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // 1. Create Admin User
  const adminEmail = 'admin@academy.com';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  let adminUser;
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    adminUser = await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: 'Academy Admin',
      },
    });
    console.log('Admin user created:', adminEmail);
  } else {
    adminUser = existingAdmin;
    console.log('Admin user already exists');
  }

  // 2. Create Courses and Modules
  const courses = [
    {
      title: 'Introduction to AI/ML',
      description: 'Master the fundamentals of Artificial Intelligence and Machine Learning.',
      modules: [
        { title: 'Module 1: Introduction to Neurons', isLocked: false },
        { title: 'Module 2: Regression and Classification', isLocked: false },
        { title: 'Module 3: Neural Networks Deep Dive (Advanced)', isLocked: true },
        { title: 'Module 4: Reinforcement Learning (Advanced)', isLocked: true },
      ],
    },
    {
      title: 'Full-Stack Web Development',
      description: 'Build modern responsive web applications from scratch.',
      modules: [
        { title: 'Module 1: HTML & CSS Basics', isLocked: false },
        { title: 'Module 2: JavaScript and DOM Manipulation', isLocked: false },
        { title: 'Module 3: Next.js Framework & API Routes', isLocked: true },
        { title: 'Module 4: Database Integrations & Prisma', isLocked: true },
      ],
    },
    {
      title: 'Advanced Python Programming',
      description: 'Explore decorators, generators, concurrency, and OOP in Python.',
      modules: [
        { title: 'Module 1: Python Advanced Features', isLocked: false },
        { title: 'Module 2: Concurrency & Asyncio', isLocked: true },
        { title: 'Module 3: Meta-programming in Python', isLocked: true },
      ],
    },
  ];

  const dbCourses = [];
  for (const c of courses) {
    let course = await prisma.course.findFirst({
      where: { title: c.title },
    });

    if (!course) {
      course = await prisma.course.create({
        data: {
          title: c.title,
          description: c.description,
          modules: {
            create: c.modules,
          },
        },
      });
      console.log(`Course '${c.title}' created.`);
    } else {
      console.log(`Course '${c.title}' already exists.`);
    }
    dbCourses.push(course);
  }

  // 3. Create Students and Enrollments, Quiz Submissions, Attendance
  const students = [
    {
      name: 'Alice Smith',
      email: 'alice@academy.com',
      enrollments: [
        { courseIndex: 0, completed: false },
        { courseIndex: 1, completed: false },
      ],
      quizzes: [
        { quizTitle: 'AI/ML Basics Quiz', score: 95.5 },
        { quizTitle: 'HTML/CSS Basics Quiz', score: 88.0 },
      ],
      attendance: [
        { status: 'PRESENT', daysAgo: 1 },
        { status: 'PRESENT', daysAgo: 2 },
        { status: 'PRESENT', daysAgo: 3 },
      ],
    },
    {
      name: 'Bob Jones',
      email: 'bob@academy.com',
      enrollments: [{ courseIndex: 1, completed: false }],
      quizzes: [{ quizTitle: 'HTML/CSS Basics Quiz', score: 72.0 }],
      attendance: [
        { status: 'PRESENT', daysAgo: 1 },
        { status: 'ABSENT', daysAgo: 2 },
        { status: 'PRESENT', daysAgo: 3 },
      ],
    },
    {
      name: 'Charlie Brown',
      email: 'charlie@academy.com',
      enrollments: [{ courseIndex: 2, completed: false }],
      quizzes: [{ quizTitle: 'Python Basics Quiz', score: 89.0 }],
      attendance: [
        { status: 'PRESENT', daysAgo: 1 },
        { status: 'PRESENT', daysAgo: 2 },
        { status: 'LATE', daysAgo: 3 },
      ],
    },
  ];

  for (const s of students) {
    let student = await prisma.student.findUnique({
      where: { email: s.email },
    });

    if (!student) {
      student = await prisma.student.create({
        data: {
          name: s.name,
          email: s.email,
        },
      });
      console.log(`Student '${s.name}' created.`);

      // Add enrollments
      for (const e of s.enrollments) {
        const course = dbCourses[e.courseIndex];
        await prisma.enrollment.create({
          data: {
            studentId: student.id,
            courseId: course.id,
            completed: e.completed,
          },
        });
      }

      // Add quizzes
      for (const q of s.quizzes) {
        await prisma.quizSubmission.create({
          data: {
            studentId: student.id,
            quizTitle: q.quizTitle,
            score: q.score,
          },
        });
      }

      // Add attendance
      for (const a of s.attendance) {
        const date = new Date();
        date.setDate(date.getDate() - a.daysAgo);
        await prisma.attendance.create({
          data: {
            studentId: student.id,
            status: a.status,
            date: date,
          },
        });
      }
    } else {
      console.log(`Student '${s.name}' already exists.`);
    }
  }

  // 4. Create Workflows
  // Workflow 1: High score congratulations workflow
  const w1Name = 'Reward High Performers';
  const existingW1 = await prisma.workflow.findFirst({
    where: { name: w1Name, userId: adminUser.id },
  });

  if (!existingW1) {
    const defaultNodes = [
      {
        id: 'trigger-1',
        type: 'triggerNode',
        position: { x: 250, y: 50 },
        data: { label: 'Quiz Score Submitted', type: 'QUIZ_SUBMITTED', config: { quizTitle: 'All Quizzes' } },
      },
      {
        id: 'condition-1',
        type: 'conditionNode',
        position: { x: 250, y: 180 },
        data: { label: 'Score > 90%', field: 'score', operator: 'GREATER_THAN', value: '90' },
      },
      {
        id: 'action-1',
        type: 'actionNode',
        position: { x: 100, y: 320 },
        data: { label: 'Send Congrats Email', type: 'SEND_EMAIL', config: { subject: 'Congratulations!', body: 'Awesome job on scoring high!' } },
      },
      {
        id: 'action-2',
        type: 'actionNode',
        position: { x: 400, y: 320 },
        data: { label: 'Unlock Module 3', type: 'UNLOCK_MODULE', config: { courseName: 'Introduction to AI/ML', moduleNumber: 3 } },
      },
    ];

    const defaultEdges = [
      { id: 'e-t-c', source: 'trigger-1', target: 'condition-1', sourceHandle: 'output', targetHandle: 'input' },
      { id: 'e-c-a1', source: 'condition-1', target: 'action-1', sourceHandle: 'true', targetHandle: 'input' },
      { id: 'e-c-a2', source: 'condition-1', target: 'action-2', sourceHandle: 'true', targetHandle: 'input' },
    ];

    const workflow = await prisma.workflow.create({
      data: {
        userId: adminUser.id,
        name: w1Name,
        description: 'Auto congrats email and module unlock when score exceeds 90%',
        isActive: true,
        nodes: JSON.stringify(defaultNodes),
        edges: JSON.stringify(defaultEdges),
        trigger: {
          create: {
            type: 'QUIZ_SUBMITTED',
            config: JSON.stringify({ quizTitle: 'All Quizzes' }),
          },
        },
        conditions: {
          create: [
            { field: 'score', operator: 'GREATER_THAN', value: '90' },
          ],
        },
        actions: {
          create: [
            { type: 'SEND_EMAIL', config: JSON.stringify({ subject: 'Congratulations!', body: 'Awesome job on scoring high!' }), order: 0 },
            { type: 'UNLOCK_MODULE', config: JSON.stringify({ courseName: 'Introduction to AI/ML', moduleNumber: 3 }), order: 1 },
          ],
        },
      },
    });

    console.log('Sample workflow 1 created.');

    // Create execution runs for Workflow 1
    const run1 = await prisma.workflowRun.create({
      data: {
        workflowId: workflow.id,
        status: 'SUCCESS',
        triggerPayload: JSON.stringify({ studentEmail: 'alice@academy.com', studentName: 'Alice Smith', score: 95.5, quizTitle: 'AI/ML Basics Quiz' }),
        startedAt: new Date(Date.now() - 3600000 * 2),
        completedAt: new Date(Date.now() - 3600000 * 2 + 1500),
      },
    });

    await prisma.log.createMany({
      data: [
        { runId: run1.id, level: 'INFO', message: 'Trigger QUIZ_SUBMITTED detected for alice@academy.com (95.5%)' },
        { runId: run1.id, level: 'INFO', message: 'Condition: score (95.5) > 90 evaluated as TRUE' },
        { runId: run1.id, level: 'INFO', message: 'Action SEND_EMAIL executed: Congratulatory email sent to alice@academy.com' },
        { runId: run1.id, level: 'INFO', message: 'Action UNLOCK_MODULE executed: Module 3 unlocked for course Introduction to AI/ML' },
        { runId: run1.id, level: 'INFO', message: 'Workflow run completed successfully in 1500ms' },
      ],
    });

    const run2 = await prisma.workflowRun.create({
      data: {
        workflowId: workflow.id,
        status: 'SUCCESS',
        triggerPayload: JSON.stringify({ studentEmail: 'bob@academy.com', studentName: 'Bob Jones', score: 72.0, quizTitle: 'HTML/CSS Basics Quiz' }),
        startedAt: new Date(Date.now() - 3600000 * 4),
        completedAt: new Date(Date.now() - 3600000 * 4 + 400),
      },
    });

    await prisma.log.createMany({
      data: [
        { runId: run2.id, level: 'INFO', message: 'Trigger QUIZ_SUBMITTED detected for bob@academy.com (72.0%)' },
        { runId: run2.id, level: 'INFO', message: 'Condition: score (72.0) > 90 evaluated as FALSE' },
        { runId: run2.id, level: 'INFO', message: 'Workflow run terminated: Conditions not met' },
      ],
    });

    const run3 = await prisma.workflowRun.create({
      data: {
        workflowId: workflow.id,
        status: 'FAILED',
        triggerPayload: JSON.stringify({ studentEmail: 'charlie@academy.com', studentName: 'Charlie Brown', score: 92.0, quizTitle: 'Python Basics Quiz' }),
        startedAt: new Date(Date.now() - 60000),
        completedAt: new Date(Date.now() - 59000),
        error: 'SMTP Connection Timeout during SEND_EMAIL action',
      },
    });

    await prisma.log.createMany({
      data: [
        { runId: run3.id, level: 'INFO', message: 'Trigger QUIZ_SUBMITTED detected for charlie@academy.com (92.0%)' },
        { runId: run3.id, level: 'INFO', message: 'Condition: score (92.0) > 90 evaluated as TRUE' },
        { runId: run3.id, level: 'ERROR', message: 'Action SEND_EMAIL failed: SMTP Connection Timeout' },
        { runId: run3.id, level: 'INFO', message: 'Workflow execution aborted with errors' },
      ],
    });
  } else {
    console.log('Sample workflows already exist.');
  }

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
