import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { checkEligibility } from '../services/eligibility.service.js';
import { generateApplicationsCSV } from '../services/export.service.js';

const router = Router();

// POST /api/applications (Student 1-click apply)
router.post('/', requireAuth, requireRole('STUDENT'), async (req, res, next) => {
  try {
    const { driveId } = req.body;

    const student = await prisma.studentProfile.findUnique({
      where: { userId: req.user.userId },
    });
    if (!student) {
      return res.status(400).json({ error: 'Please complete your student profile first.' });
    }

    const drive = await prisma.placementDrive.findUnique({ where: { id: driveId } });
    if (!drive || drive.status !== 'OPEN') {
      return res.status(404).json({ error: 'Placement drive is not open.' });
    }

    const eligibility = checkEligibility(student, drive);
    if (!eligibility.eligible) {
      return res.status(403).json({
        error: 'You are not eligible for this drive.',
        reasons: eligibility.reasons,
      });
    }

    const application = await prisma.application.create({
      data: {
        driveId,
        studentId: student.id,
        status: 'APPLIED',
        auditLogs: {
          create: {
            oldStatus: null,
            newStatus: 'APPLIED',
            changedById: req.user.userId,
            note: 'Initial application submitted',
          },
        },
      },
    });

    res.status(201).json(application);
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'You have already applied to this drive.' });
    }
    next(err);
  }
});

// GET /api/applications/mine (Student tracks their applications)
router.get('/mine', requireAuth, requireRole('STUDENT'), async (req, res, next) => {
  try {
    const student = await prisma.studentProfile.findUnique({
      where: { userId: req.user.userId },
    });
    if (!student) return res.json([]);

    const applications = await prisma.application.findMany({
      where: { studentId: student.id },
      include: { drive: true, auditLogs: { orderBy: { changedAt: 'desc' } } },
      orderBy: { appliedAt: 'desc' },
    });
    res.json(applications);
  } catch (err) {
    next(err);
  }
});

// GET /api/applications/drive/:driveId (Admin/Recruiter views applicants)
router.get('/drive/:driveId', requireAuth, requireRole('ADMIN', 'RECRUITER'), async (req, res, next) => {
  try {
    const applications = await prisma.application.findMany({
      where: { driveId: req.params.driveId },
      include: {
        student: { include: { user: { select: { name: true, email: true } } } },
      },
      orderBy: { appliedAt: 'asc' },
    });
    res.json(applications);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/applications/:id/status (Admin/Recruiter updates status + audit log)
router.patch('/:id/status', requireAuth, requireRole('ADMIN', 'RECRUITER'), async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    const existing = await prisma.application.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const updated = await prisma.application.update({
      where: { id: req.params.id },
      data: {
        status,
        auditLogs: {
          create: {
            oldStatus: existing.status,
            newStatus: status,
            changedById: req.user.userId,
            note: note || null,
          },
        },
      },
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// GET /api/applications/drive/:driveId/export (Admin exports CSV)
router.get('/drive/:driveId/export', requireAuth, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const applications = await prisma.application.findMany({
      where: { driveId: req.params.driveId },
      include: {
        student: { include: { user: { select: { name: true, email: true } } } },
      },
    });

    const csv = generateApplicationsCSV(applications);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="drive-${req.params.driveId}.csv"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

export default router;