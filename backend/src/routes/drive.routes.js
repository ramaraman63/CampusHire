import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { checkEligibility } from '../services/eligibility.service.js';

const router = Router();

// GET /api/drives
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const drives = await prisma.placementDrive.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { applications: true } },
      },
    });

    if (req.user.role === 'STUDENT') {
      const student = await prisma.studentProfile.findUnique({
        where: { userId: req.user.userId },
      });

      const enriched = drives.map((drive) => ({
        ...drive,
        eligibility: student
          ? checkEligibility(student, drive)
          : { eligible: false, reasons: ['Complete your student profile first.'] },
      }));

      return res.json(enriched);
    }

    res.json(drives);
  } catch (err) {
    next(err);
  }
});

// POST /api/drives (Admin or Recruiter)
router.post('/', requireAuth, requireRole('ADMIN', 'RECRUITER'), async (req, res, next) => {
  try {
    const {
      company,
      roleTitle,
      description,
      packageLpa,
      minCgpa,
      allowedBranches,
      maxBacklogs,
      minTenth,
      minTwelfth,
      deadline,
    } = req.body;

    const drive = await prisma.placementDrive.create({
      data: {
        company,
        roleTitle,
        description,
        packageLpa: Number(packageLpa),
        minCgpa: Number(minCgpa || 0),
        allowedBranches: Array.isArray(allowedBranches) ? allowedBranches : [],
        maxBacklogs: Number(maxBacklogs || 0),
        minTenth: Number(minTenth || 0),
        minTwelfth: Number(minTwelfth || 0),
        deadline: deadline ? new Date(deadline) : null,
        createdById: req.user.userId,
      },
    });

    res.status(201).json(drive);
  } catch (err) {
    next(err);
  }
});

export default router;