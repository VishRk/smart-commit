const LARGE_COMMIT_THRESHOLD = 800;

export function analyzeChanges(files, shortStat) {
  const analysis = {
    isLarge: false,
    touchesTests: false,
    touchesConfig: false,
    inferredScope: null,
  };

  if (shortStat) {
    const match = shortStat.match(/(\d+) insertions?\(\+\)/);

    if (match && parseInt(match[1], 10) > LARGE_COMMIT_THRESHOLD) {
      analysis.isLarge = true;
    }
  }

  analysis.touchesTests = files.some(f => f.includes("test"));
  analysis.touchesConfig = files.some(f => f.includes(".env") || f.includes("config"));

  // Infer scope from top-level folder
  const firstFile = files[0];
  if (firstFile) {
    analysis.inferredScope = firstFile.split("/")[0];
  }

  return analysis;
}