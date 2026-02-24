
export function buildPrompt(diff, metadata) {
  return `
You are a senior software engineer writing a conventional commit message.

Rules:
- Format: type(scope): subject
- Subject max 72 characters
- Use imperative mood
- Choose correct type (feat, fix, refactor, chore, docs, test)

Metadata:
- Inferred scope: ${metadata.inferredScope}
- Large commit: ${metadata.isLarge}
- Touches tests: ${metadata.touchesTests}
- Touches config: ${metadata.touchesConfig}

Diff:
${diff}
`;
}