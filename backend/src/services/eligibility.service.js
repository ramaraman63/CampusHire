export const checkEligibility = (student, drive) => {
  const reasons = [];

  if (!student.isVerified) {
    reasons.push('Student profile is not yet verified by T&P Admin.');
  }

  if (student.cgpa < drive.minCgpa) {
    reasons.push(`CGPA ${student.cgpa} is below required minimum ${drive.minCgpa}.`);
  }

  if (student.backlogs > drive.maxBacklogs) {
    reasons.push(`Active backlogs (${student.backlogs}) exceed maximum allowed (${drive.maxBacklogs}).`);
  }

  if (student.tenthScore < drive.minTenth) {
    reasons.push(`10th score (${student.tenthScore}%) is below required ${drive.minTenth}%.`);
  }

  if (student.twelfthScore < drive.minTwelfth) {
    reasons.push(`12th score (${student.twelfthScore}%) is below required ${drive.minTwelfth}%.`);
  }

  if (
    Array.isArray(drive.allowedBranches) &&
    drive.allowedBranches.length > 0 &&
    !drive.allowedBranches.includes(student.branch)
  ) {
    reasons.push(`Branch '${student.branch}' is not in allowed branches (${drive.allowedBranches.join(', ')}).`);
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
};