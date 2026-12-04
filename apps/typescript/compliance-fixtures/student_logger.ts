export function logEnrollment(email: string, dateOfBirth: string, studentId: string): void {
  console.info(`Student ${email} born ${dateOfBirth} enrolled as ${studentId}`);
}