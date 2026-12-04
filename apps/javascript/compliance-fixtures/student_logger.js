function logEnrollment(email, dateOfBirth, studentId) {
  console.info(`Student ${email} born ${dateOfBirth} enrolled as ${studentId}`);
}

module.exports = { logEnrollment };