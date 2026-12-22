export const generateApplicationsCSV = (applications) => {
  const headers = ['Roll No', 'Name', 'Email', 'Branch', 'CGPA', 'Backlogs', 'Status', 'Resume URL', 'Applied At'];

  const escapeCsv = (value) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = applications.map((app) => [
    app.student.rollNo,
    app.student.user.name,
    app.student.user.email,
    app.student.branch,
    app.student.cgpa,
    app.student.backlogs,
    app.status,
    app.student.resumeUrl || '',
    new Date(app.appliedAt).toISOString(),
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
};