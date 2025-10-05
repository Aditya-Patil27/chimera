import { PrismaClient, AgentRunStatus, TaskPriority, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Chimera sample data...');

  // Clean up existing demo data (keeps any other data intact)
  await prisma.$transaction([
    prisma.collaborationParticipant.deleteMany({}),
    prisma.collaborationSession.deleteMany({}),
    prisma.fileAsset.deleteMany({}),
    prisma.agentRun.deleteMany({}),
    prisma.task.deleteMany({ where: { title: { contains: 'Chimera Demo' } } }),
    prisma.threadParticipant.deleteMany({ where: { email: { contains: '@chimera.dev' } } }),
    prisma.email.deleteMany({ where: { subject: { contains: 'Chimera Demo' } } }),
    prisma.alias.deleteMany({ where: { alias: { contains: '@chimera.dev' } } }),
    prisma.auditLog.deleteMany({ where: { action: { contains: 'Chimera Demo' } } }),
    prisma.thread.deleteMany({ where: { subject: { contains: 'Chimera Demo' } } }),
    prisma.user.deleteMany({ where: { email: { contains: '@chimera.dev' } } }),
  ]);

  const alice = await prisma.user.create({
    data: {
      email: 'alice@chimera.dev',
      displayName: 'Alice Chen',
      avatarUrl: 'https://i.pravatar.cc/150?img=47',
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: 'bob@chimera.dev',
      displayName: 'Bob Patel',
      avatarUrl: 'https://i.pravatar.cc/150?img=12',
    },
  });

  const thread = await prisma.thread.create({
    data: {
      subject: 'Chimera Demo Launch Plan',
      description: 'Coordinating the go-live checklist for the Chimera AI workspace.',
      createdById: alice.id,
      emails: {
        create: [
          {
            subject: 'Chimera Demo Kickoff',
            body: 'Hi team,\n\nLet\'s align on the demo objectives, timeline, and success metrics.\n\nThanks,\nAlice',
            senderEmail: alice.email,
            senderName: 'Alice Chen',
            sentAt: new Date('2025-09-29T09:00:00Z'),
          },
          {
            subject: 'Re: Chimera Demo Kickoff',
            body: 'Thanks Alice! I\'ll prepare the live coding segment and collect feedback questions.\n\nCheers,\nBob',
            senderEmail: bob.email,
            senderName: 'Bob Patel',
            sentAt: new Date('2025-09-29T11:15:00Z'),
          },
        ],
      },
      participants: {
        create: [
          {
            email: alice.email,
            role: 'owner',
            user: { connect: { id: alice.id } },
            joinedAt: new Date('2025-09-28T16:00:00Z'),
          },
          {
            email: bob.email,
            role: 'contributor',
            user: { connect: { id: bob.id } },
            joinedAt: new Date('2025-09-28T17:30:00Z'),
          },
        ],
      },
      collabSession: {
        create: {
          title: 'Demo Live Notes',
          documentId: 'chimera-demo-live-notes',
          active: true,
          participants: {
            create: [
              {
                displayName: 'Alice Chen',
                user: { connect: { id: alice.id } },
              },
              {
                displayName: 'Bob Patel',
                user: { connect: { id: bob.id } },
              },
            ],
          },
        },
      },
      files: {
        create: [
          {
            filename: 'demo-agenda.pdf',
            mimeType: 'application/pdf',
            storageKey: 'demo/demo-agenda.pdf',
            sizeBytes: 128000,
            owner: { connect: { id: alice.id } },
          },
        ],
      },
    },
  });

  await prisma.task.createMany({
    data: [
      {
        threadId: thread.id,
        assigneeId: alice.id,
        title: 'Chimera Demo - Final checklist',
        description: 'Validate integrations, update slides, and confirm hosting logistics.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        dueDate: new Date('2025-10-06T18:00:00Z'),
      },
      {
        threadId: thread.id,
        assigneeId: bob.id,
        title: 'Chimera Demo - Collect attendee Q&A',
        description: 'Aggregate expected questions for the AI agents segment.',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        dueDate: new Date('2025-10-07T12:00:00Z'),
      },
    ],
  });

  await prisma.agentRun.create({
    data: {
      threadId: thread.id,
      requestedById: alice.id,
      requestedAgents: ['summarizer', 'qa'],
      status: AgentRunStatus.COMPLETED,
      startedAt: new Date('2025-09-30T10:00:00Z'),
      completedAt: new Date('2025-09-30T10:00:12Z'),
      summary: 'Summarized kickoff thread and extracted audience questions.',
      result: {
        summarizer: {
          summary: 'Kickoff thread centers on demo objectives, timeline, and Q&A preparation.',
        },
        qa: {
          questions_found: ['What are the success metrics?', 'Who leads the live coding segment?'],
        },
      },
    },
  });

  await prisma.alias.create({
    data: {
      alias: 'demo@chimera.dev',
      targetEmail: alice.email,
      description: 'Forward incoming demo inquiries to Alice',
      user: { connect: { id: alice.id } },
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        actorId: alice.id,
        action: 'Chimera Demo - Created kickoff thread',
        entityType: 'thread',
        entityId: thread.id,
        details: {
          status: 'created',
        },
      },
      {
        actorId: bob.id,
        action: 'Chimera Demo - Added agenda file',
        entityType: 'file',
        entityId: thread.id,
        details: {
          filename: 'demo-agenda.pdf',
        },
      },
    ],
  });

  console.log('✅ Seed data inserted successfully.');
}

main()
  .catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
