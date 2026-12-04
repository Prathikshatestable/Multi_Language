const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { logEnrollment } = require("../compliance-fixtures/student_logger");

describe("compliance partial PSC fixtures", () => {
  it("loads fake student sample json", () => {
    const raw = fs.readFileSync(
      path.join(__dirname, "../compliance-fixtures/students.sample.json"),
      "utf8",
    );
    const rows = JSON.parse(raw);
    assert.ok(rows[0].studentId);
  });

  it("exposes PII logging helper", () => {
    assert.equal(typeof logEnrollment, "function");
  });
});