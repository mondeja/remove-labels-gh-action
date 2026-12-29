# Remove labels GitHub action

Remove labels from pull requests and issues.
If the issue or pull request does not contain the label/s, it does nothing.

The v3 runs on Node 24. On runners without support for Node 24 actions, use
the v2.

## Inputs

- **token**: GitHub token.
- **labels**: Labels to remove, one per line. Names match exactly by default.
- **glob**: Set to `true` to treat each line as a case-sensitive glob pattern.
  Defaults to `false`.

### Removing labels by pattern

This step removes all labels starting with `prio:` and the literal label `help?`.

```yaml
- uses: mondeja/remove-labels-gh-action@v3
  with:
    token: ${{ secrets.GITHUB_TOKEN }}
    glob: true
    labels: |
      prio:*
      help\?
```

Patterns use [wildcard-match](https://github.com/axtgr/wildcard-match) with
separators disabled. They match the whole label, including spaces and slashes.
`*` matches any number of characters and `?` matches one. Use `\*`, `\?` and
`\\` for a literal asterisk, question mark and backslash. A label matching
multiple patterns is removed only once.

## Usage

```yaml
name: Remove outdated labels

on:
  pull_request:
    types:
      - closed
  issues:
    types:
      - closed

permissions:
  issues: write
  pull-requests: write

jobs:
  remove-merged-pr-labels:
    name: Remove merged pull request labels
    if: github.event.pull_request.merged
    runs-on: ubuntu-latest
    steps:
      - uses: mondeja/remove-labels-gh-action@v3
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
          labels: |
            awaiting reply
            changes requested
            duplicate
            in discussion
            invalid
            out of scope
            pending
            won't add

  remove-closed-pr-labels:
    name: Remove closed pull request labels
    if: github.event_name == 'pull_request' && (! github.event.pull_request.merged)
    runs-on: ubuntu-latest
    steps:
      - uses: mondeja/remove-labels-gh-action@v3
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
          labels: in discussion

  remove-closed-issue-labels:
    name: Remove closed issue labels
    if: github.event.issue.state == 'closed'
    runs-on: ubuntu-latest
    steps:
      - uses: mondeja/remove-labels-gh-action@v3
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
          labels: |
            in discussion
            pending
```
