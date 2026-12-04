import { expect } from "chai";
import { readFileSync } from "fs";
import { join } from "path";
import { logEnrollment } from "../compliance-fixtures/student_logger";

describe("compliance PSC partial fixtures", () => {
  it("loads fake student sample json", () => {
    const raw = readFileSync(join(__dirname, "../compliance-fixtures/students.sample.json"), "utf8");
    const rows = JSON.parse(raw) as Array<{ studentId: string }>;
    expect(rows[0]?.studentId).to.be.a("string");
  });

  it("exposes PII logging helper", () => {
    expect(logEnrollment).to.be.a("function");
  });
});