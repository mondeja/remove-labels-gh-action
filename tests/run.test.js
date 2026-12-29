import * as core from "@actions/core";
import * as github from "@actions/github";
import { beforeEach, expect, test, vi } from "vitest";
import { run } from "../index.js";

vi.mock("@actions/core");
vi.mock("@actions/github", () => ({
  context: {
    payload: {},
    repo: { owner: "owner", repo: "repo" },
  },
  getOctokit: vi.fn(),
}));

const listLabelsOnIssue = vi.fn();
const removeLabel = vi.fn();
const paginate = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  github.getOctokit.mockReturnValue({
    rest: { issues: { listLabelsOnIssue, removeLabel } },
    paginate,
  });
  removeLabel.mockResolvedValue({ status: 200 });
});

test.each([
  ["issue", false, "prio:*", ["prio:1", "prio:*", "other"], ["prio:*"]],
  [
    "pull_request",
    true,
    "prio:*\nprio:?\nneeds review",
    ["prio:2", "prio:1", "needs review", "other", "not-prio:1"],
    ["needs review", "prio:1", "prio:2"],
  ],
  [
    "issue",
    true,
    "prio:\\*\nhelp\\?",
    ["prio:*", "prio:1", "help!", "help?"],
    ["help?", "prio:*"],
  ],
  [
    "issue",
    true,
    "area:*\n!keep",
    ["area:a/b", "!keep", "keep"],
    ["!keep", "area:a/b"],
  ],
  ["issue", true, "bug-?", ["bug-1", "bug-12", "Bug-3"], ["bug-1"]],
  ["issue", true, "a\\\\b", ["a\\b", "ab"], ["a\\b"]],
  ["pull_request", true, "missing:*", ["keep"], []],
])(
  "remove labels on %s (glob: %s, labels: %s)",
  async (event, glob, input, names, expected) => {
    github.context.payload = { [event]: { number: 42 } };
    core.getInput.mockImplementation((key) =>
      key === "labels" ? input : "token",
    );
    core.getBooleanInput.mockImplementation((key) => key === "glob" && glob);
    const labels = names.map((name) => ({ name }));
    paginate.mockResolvedValue(labels);

    await run();

    expect(paginate).toHaveBeenCalledWith(listLabelsOnIssue, {
      ...github.context.repo,
      issue_number: 42,
      per_page: 100,
    });
    expect(removeLabel.mock.calls.map(([params]) => params.name)).toEqual(
      expected,
    );
  },
);
