function buildReport(rows) {
  const chunks = [];
  for (let i = 0; i < rows; i += 1) {
    chunks.push("x".repeat(256) + i);
  }
  return chunks.join(",");
}

module.exports = { buildReport };