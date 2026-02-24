#!/usr/bin/env node

import { execSync } from "child_process";
import inquirer from "inquirer";

import { analyzeChanges } from "../src/analyzer.js";
import { getChangedFiles, getShortStat, getStagedDiff } from "../src/git.js";
import { generateCommitMessage } from "../src/llm.js";
import { buildPrompt } from "../src/prompt.js";

const ACTIONS = Object.freeze({
  ACCEPT: "Accept",
  EDIT: "Edit",
  CANCEL: "Cancel",
});

function commitWithMessage(message) {
  const sanitized = message.replace(/"/g, '\\"');
  execSync(`git commit -m "${sanitized}"`);
  console.log("Committed successfully.");
}

function logSuggestedMessage(message) {
  console.log("\n--- Suggested Commit ---\n");
  console.log(message);
  console.log("\n------------------------\n");
}

async function promptAction() {
  const { action } = await inquirer.prompt([
    {
      type: "list",
      name: "action",
      message: "What do you want to do?",
      choices: [ACTIONS.ACCEPT, ACTIONS.EDIT, ACTIONS.CANCEL],
    },
  ]);

  return action;
}

async function promptEditedMessage(defaultMessage) {
  const { edited } = await inquirer.prompt([
    {
      type: "editor",
      name: "edited",
      message: "Edit commit message:",
      default: defaultMessage,
    },
  ]);

  return edited;
}

async function promptJiraTicket() {
  const { ticket } = await inquirer.prompt([
    {
      type: "input",
      name: "ticket",
      message: "Jira ticket (optional):",
    },
  ]);

  const normalized = String(ticket || "").trim();
  return normalized.length ? normalized : null;
}

function withJiraPrefix(message, jiraTicket) {
  if (!jiraTicket) {
    return message;
  }

  const prefix = `${jiraTicket} `;
  if (message.startsWith(prefix)) {
    return message;
  }

  return `${prefix}${message}`;
}

async function run() {
  const diff = getStagedDiff();
  if (!diff || !diff.trim()) {
    console.log("No staged changes found.");
    process.exit(0);
  }

  const metadata = analyzeChanges(getChangedFiles(), getShortStat());
  if (metadata.isLarge) {
    console.log("⚠️ Large commit detected. Consider splitting.");
  }

  const jiraTicket = await promptJiraTicket();
  const prompt = buildPrompt(diff, metadata);
  console.log("Generating commit message...\n");
  const suggestedMessage = withJiraPrefix(
    await generateCommitMessage(prompt),
    jiraTicket,
  );
  logSuggestedMessage(suggestedMessage);

  const action = await promptAction();
  if (action === ACTIONS.ACCEPT) {
    commitWithMessage(suggestedMessage);
    return;
  }

  if (action === ACTIONS.EDIT) {
    const editedMessage = await promptEditedMessage(suggestedMessage);
    commitWithMessage(withJiraPrefix(editedMessage, jiraTicket));
    return;
  }

  console.log("Commit cancelled.");
}

run().catch((error) => {
  console.error("smart-commit failed:", error?.message || error);
  process.exit(1);
});