import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/students/profile (logged-in student)
router.get('/profile', requireAuth, requireRole('STUDENT'), async (req, res, next) => {
  try {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: req.user.userId },
    });
    res.json(profile || null);
  } catch (err) {
    next(err);
  }
});

// PUT /api/students/profile (create or update student profile)
router.put('/profile', requireAuth, requireRole('STUDENT'), async (req, res, next) => {
  try {
    const { rollNo, branch, cgpa, backlogs, tenthScore, twelfthScore, resumeUrl } = req.body;

    const profile = await prisma.studentProfile.upsert({
      where: { userId: req.user.userId },
      update: {
        rollNo,
        branch,
        cgpa: Number(cgpa),
        backlogs: Number(backlogs || 0),
        tenthScore: Number(tenthScore),
        twelfthScore: Number(twelfthScore),
        ...(resumeUrl !== undefined ? { resumeUrl } : {}),
      },
      create: {
        userId: req.user.userId,
        rollNo,
        branch,
        cgpa: Number(cgpa),
        backlogs: Number(backlogs || 0),
        tenthScore: Number(tenthScore),
        twelfthScore: Number(twelfthScore),
        resumeUrl: resumeUrl || null,
      },
    });

    res.json(profile);
  } catch (err) {
    next(err);
  }
});

// GET /api/students (Admin lists all students)
router.get('/', requireAuth, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const students = await prisma.studentProfile.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { rollNo: 'asc' },
    });
    res.json(students);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/students/:id/verify (Admin verifies/unverifies a student)
router.patch('/:id/verify', requireAuth, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { isVerified } = req.body;
    const updated = await prisma.studentProfile.update({
      where: { id: req.params.id },
      data: { isVerified: Boolean(isVerified) },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;