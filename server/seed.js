import { connectDB, disconnectDB } from './config/db.js';
import env from './config/env.js';
import Activity from './models/Activity.js';
import Comment from './models/Comment.js';
import Project from './models/Project.js';
import Task from './models/Task.js';
import User from './models/User.js';

/**
 * Seeds representative users (Admin, Project Manager, Team Members), projects,
 * tasks, comments, and activity records for local evaluation.
 */
async function seedDatabase() {
  await connectDB(env.mongodbUri);

  await Promise.all([
    Comment.deleteMany({}),
    Activity.deleteMany({}),
    Task.deleteMany({}),
    Project.deleteMany({}),
    User.deleteMany({})
  ]);

  const admin = await User.create({
    name: 'Aarav Mehta',
    email: 'admin@devtrack.io',
    password: 'Password@123',
    role: 'admin'
  });

  const manager = await User.create({
    name: 'Priya Sharma',
    email: 'manager@devtrack.io',
    password: 'Password@123',
    role: 'manager'
  });

  const devOne = await User.create({
    name: 'Rohan Verma',
    email: 'rohan@devtrack.io',
    password: 'Password@123',
    role: 'member'
  });

  const devTwo = await User.create({
    name: 'Sneha Nair',
    email: 'sneha@devtrack.io',
    password: 'Password@123',
    role: 'member'
  });

  const now = new Date();
  const daysFromNow = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const cloudPlatform = await Project.create({
    name: 'Frigga Cloud Console v2',
    description: 'Revamp cloud provisioning dashboard, RBAC permissions, and billing metrics.',
    owner: manager._id,
    members: [manager._id, devOne._id, devTwo._id],
    status: 'active',
    startDate: daysFromNow(-14),
    deadline: daysFromNow(18)
  });

  const authService = await Project.create({
    name: 'Identity & SSO Gateway',
    description: 'Centralized JWT auth, audit logging, and organization role sync.',
    owner: admin._id,
    members: [admin._id, manager._id, devOne._id],
    status: 'active',
    startDate: daysFromNow(-25),
    deadline: daysFromNow(7)
  });

  const docsPortal = await Project.create({
    name: 'Developer API Documentation',
    description: 'Interactive OpenAPI reference and onboarding guides for external teams.',
    owner: manager._id,
    members: [manager._id, devTwo._id],
    status: 'completed',
    startDate: daysFromNow(-40),
    deadline: daysFromNow(-3)
  });

  const t1 = await Task.create({
    title: 'Implement role-based route guards',
    description: 'Enforce admin, manager, and member checks across project and task APIs.',
    project: cloudPlatform._id,
    assignedTo: devOne._id,
    createdBy: manager._id,
    priority: 'high',
    status: 'in-progress',
    dueDate: daysFromNow(1)
  });

  const t2 = await Task.create({
    title: 'Build Recharts analytics widgets',
    description: 'Render project completion bars and priority distribution charts.',
    project: cloudPlatform._id,
    assignedTo: devTwo._id,
    createdBy: manager._id,
    priority: 'medium',
    status: 'todo',
    dueDate: daysFromNow(4)
  });

  const t3 = await Task.create({
    title: 'Fix overdue notification query index',
    description: 'Ensure compound index covers dueDate and status for fast notification checks.',
    project: authService._id,
    assignedTo: devOne._id,
    createdBy: admin._id,
    priority: 'high',
    status: 'todo',
    dueDate: daysFromNow(-1)
  });

  const t4 = await Task.create({
    title: 'Publish Postman collection v1',
    description: 'Export verified requests and environment variables for QA review.',
    project: docsPortal._id,
    assignedTo: devTwo._id,
    createdBy: manager._id,
    priority: 'low',
    status: 'completed',
    dueDate: daysFromNow(-5)
  });

  await Comment.create([
    {
      task: t1._id,
      user: devOne._id,
      content: 'Middleware checks are in place; adding Supertest coverage for 403 paths next.'
    },
    {
      task: t1._id,
      user: manager._id,
      content: 'Great! Make sure non-project members are blocked from task assignment too.'
    }
  ]);

  await Activity.create([
    {
      user: manager._id,
      project: cloudPlatform._id,
      action: 'project_created',
      description: `${manager.name} created project "${cloudPlatform.name}"`
    },
    {
      user: manager._id,
      project: cloudPlatform._id,
      task: t1._id,
      action: 'task_created',
      description: `${manager.name} created task "${t1.title}" and assigned it to ${devOne.name}`
    },
    {
      user: devOne._id,
      project: cloudPlatform._id,
      task: t1._id,
      action: 'comment_added',
      description: `${devOne.name} commented on task "${t1.title}"`
    },
    {
      user: devTwo._id,
      project: docsPortal._id,
      task: t4._id,
      action: 'task_status_changed',
      description: `${devTwo.name} changed "${t4.title}" status from in-progress to completed`
    }
  ]);

  console.log('Seeded DevTrack database successfully:');
  console.log('  Admin:   admin@devtrack.io / Password@123');
  console.log('  Manager: manager@devtrack.io / Password@123');
  console.log('  Member:  rohan@devtrack.io / Password@123');
  console.log('  Member:  sneha@devtrack.io / Password@123');

  await disconnectDB();
}

seedDatabase().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
