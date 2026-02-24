
import { execSync } from "child_process";

export function getStagedDiff() {
  return execSync("git diff --cached", { encoding: "utf-8" });
}

export function getShortStat() {
  return execSync("git diff --cached --shortstat", { encoding: "utf-8" });
}

export function getChangedFiles() {
  const output = execSync("git diff --cached --name-only", { encoding: "utf-8" });
  return output.split("\n").filter(Boolean);
}