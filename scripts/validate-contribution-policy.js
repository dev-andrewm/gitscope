import { fileURLToPath } from "node:url";

const contributionTypes = [
  "feat",
  "fix",
  "refactor",
  "test",
  "docs",
  "chore",
  "ci",
  "build",
  "perf",
  "revert",
];
const typePattern = contributionTypes.join("|");
const branchSegmentPattern = "[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?";
const branchPattern = new RegExp(
  `^(?:${typePattern})/${branchSegmentPattern}(?:/${branchSegmentPattern})*$`
);
const pullRequestTitlePattern = new RegExp(
  `^(?:${typePattern})(?:\\([a-z0-9][a-z0-9._/-]*\\))?!?: \\S.*$`
);
const automationBranchPattern = /^(?:dependabot|renovate)\//;

export function validateContributionPolicy({ branch, title }) {
  const errors = [];

  if (!branchPattern.test(branch) && !automationBranchPattern.test(branch)) {
    errors.push(
      `Invalid branch "${branch}". Use <type>/short-description with one of: ${contributionTypes.join(", ")}.`
    );
  }

  if (!pullRequestTitlePattern.test(title)) {
    errors.push(
      `Invalid pull request title "${title}". Use Conventional Commits, for example: feat(filters): add age filter.`
    );
  }

  return errors;
}

function run() {
  const errors = validateContributionPolicy({
    branch: String(process.env.PR_BRANCH || ""),
    title: String(process.env.PR_TITLE || ""),
  });

  if (!errors.length) {
    console.log("Contribution policy passed.");
    return;
  }

  errors.forEach((error) => console.error(error));
  process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  run();
}
