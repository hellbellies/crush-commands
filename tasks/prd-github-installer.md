# PRD: Crush Commands Installer

## Introduction

A Node.js CLI library called `crush-commands` that can be invoked via `npx` to install Crush command documentation files from a GitHub repository into `~/.crush/commands`. The tool provides a simple interface to either install all commands from a repo or install a specific command by name. Files are sourced from the `crush/commands/` directory in the target repository.

## Goals

- Enable installing all Crush commands from a repo via `npx crush-commands add <owner>/<repo>`
- Enable installing a specific command via `npx crush-commands <owner>/<repo> --command <name>`
- Provide a frictionless experience for extending Crush with custom commands
- Ensure safe file installation with confirmation before overwriting
- Source command files from `crush/commands/` directory in target repo
- Deliver clear, helpful error messages with troubleshooting guidance
- Require zero configuration for basic use cases

## User Stories

### US-001: Parse CLI arguments and commands

**Description:** As a user, I want to use a simple CLI format so that I can easily install commands.

**Acceptance Criteria:**

- [ ] Support `npx crush-commands add <owner>/<repo>` to install all commands
- [ ] Support `npx crush-commands <owner>/<repo> --command <name>` to install specific command
- [ ] Validate repo format (owner/repo)
- [ ] Show help message with `--help` flag
- [ ] Show version with `--version` flag
- [ ] Validate required arguments and provide clear error if missing
- [ ] Validate <name> doesn't include .md extension (strip if provided)
- [ ] Typecheck passes

### US-002: Fetch crush/commands directory from GitHub API

**Description:** As a system, I need to list all .md files in the crush/commands directory so that I can find command files.

**Acceptance Criteria:**

- [ ] Use GitHub REST API to fetch directory listing for `crush/commands/`
- [ ] Handle both default branch and specific branch/tag references (via optional `--ref` flag)
- [ ] Parse GitHub API response to extract file list
- [ ] Filter to only .md files
- [ ] Handle 404 errors if repo or directory doesn't exist
- [ ] Follow API rate limiting with proper error handling
- [ ] Handle 404 gracefully if crush/commands/ doesn't exist with helpful message
- [ ] Typecheck passes

### US-003: Resolve command files to install

**Description:** As a system, I need to determine which files to install based on the command used.

**Acceptance Criteria:**

- [ ] For `add` command: include all .md files in crush/commands/ directory
- [ ] For `--command <name>`: include only crush/commands/<name>.md
- [ ] Validate that specified command exists when using --command
- [ ] Return ordered list of files to install with full paths
- [ ] Handle case where no .md files found in directory
- [ ] Show list of available commands when --command specifies invalid name
- [ ] Typecheck passes

### US-004: Fetch file content from GitHub API

**Description:** As a system, I need to retrieve the actual content of each command file.

**Acceptance Criteria:**

- [ ] Use GitHub REST API to fetch raw content for each file
- [ ] Handle git blob content encoding (base64, utf-8)
- [ ] Parse content correctly with proper encoding
- [ ] Handle fetch failures for individual files with clear error messages
- [ ] Support fetching from specific branch/tag if --ref flag provided
- [ ] Typecheck passes

### US-005: Check for existing files and prompt for overwrite

**Description:** As a user, I want to be asked before overwriting existing commands so that I don't accidentally lose customizations.

**Acceptance Criteria:**

- [ ] Check if target files exist in ~/.crush/commands directory
- [ ] For each existing file, display command name and ask for confirmation
- [ ] Support "yes", "no", "yes to all", "no to all" responses
- [ ] Remember user's choice for remaining files
- [ ] Show count of commands that will be overwritten
- [ ] Allow `-y/--yes` flag to skip prompts for CI/automation
- [ ] Typecheck passes

### US-006: Write files to ~/.crush/commands

**Description:** As a system, I need to write command files with proper permissions so they're usable immediately.

**Acceptance Criteria:**

- [ ] Create ~/.crush/commands directory if it doesn't exist
- [ ] Write each command file to destination with proper permissions (644)
- [ ] Use the command name (without .md) as filename: ~/.crush/commands/<name>.md
- [ ] Show progress indicator for each command (verbose mode)
- [ ] Handle write failures gracefully with clear error messages
- [ ] Rollback partially installed files on critical failure
- [ ] Typecheck passes

### US-007: Display success summary and file locations

**Description:** As a user, I want to see what was installed so that I can verify and use the new commands.

**Acceptance Criteria:**

- [ ] Show list of installed commands with their names
- [ ] Display count of commands installed
- [ ] Show any skipped commands and reason
- [ ] Provide next steps (e.g., "Run `crush reload` to refresh commands")
- [ ] Format output clearly
- [ ] Support `--quiet` flag to suppress non-essential output
- [ ] Typecheck passes

### US-008: Handle errors with friendly messages and troubleshooting

**Description:** As a user, I want helpful error messages so that I can quickly diagnose and fix issues.

**Acceptance Criteria:**

- [ ] Network errors: suggest checking internet connection
- [ ] 404 errors: suggest verifying repo URL and that crush/commands/ exists
- [ ] Rate limiting: suggest waiting and retrying
- [ ] Permission errors: suggest checking write permissions on ~/.crush/commands
- [ ] Invalid command name: show list of available commands
- [ ] GitHub API errors: display error code and suggest checking if repo is public
- [ ] Exit with appropriate error codes (0=success, 1=error)
- [ ] Typecheck passes

### US-009: Package as npx-executable Node library

**Description:** As a user, I want to run the tool with `npx` without installation so that it's always available.

**Acceptance Criteria:**

- [ ] Package as executable npm package with proper bin entry named `crush-commands`
- [ ] Include Node.js engine requirement in package.json
- [ ] Set up proper file structure for npm publishing
- [ ] Test npx execution: `npx crush-commands add owner/repo`
- [ ] Test npx execution: `npx crush-commands owner/repo --command mycommand`
- [ ] Include README with usage examples
- [ ] Publish to npm registry (or provide install instructions)
- [ ] Typecheck passes

## Functional Requirements

- FR-1: Parse command format: `add <owner>/<repo>` for all commands, or `<owner>/<repo> --command <name>` for specific command
- FR-2: Validate repository format and extract owner/repo components
- FR-3: Fetch directory listing from GitHub API for `crush/commands/` path in target repo
- FR-4: Parse GitHub API response to extract all .md files from the directory
- FR-5: When `add` command is used: include all .md files from crush/commands/
- FR-6: When `--command <name>` flag is used: include only crush/commands/<name>.md
- FR-7: Strip .md extension from command name if user provides it
- FR-8: Validate that specified command exists when using --command flag
- FR-9: Fetch raw content of each file from GitHub API
- FR-10: Decode file content properly (handle base64 and utf-8 encodings)
- FR-11: Check for existing files in ~/.crush/commands directory before writing
- FR-12: Prompt user for confirmation before overwriting existing files
- FR-13: Support `-y/--yes` flag to skip all prompts
- FR-14: Create ~/.crush/commands directory if it doesn't exist
- FR-15: Write command files to ~/.crush/commands/<name>.md with appropriate permissions (644)
- FR-16: Display progress, success summary, and next steps to user
- FR-17: Provide friendly error messages with troubleshooting hints for all error cases
- FR-18: Exit with appropriate error codes (0 for success, non-zero for errors)
- FR-19: Support optional `--ref` flag to specify branch or tag (defaults to default branch)
- FR-20: Support `--help` and `--version` flags
- FR-21: Support `--quiet` flag to suppress non-essential output

## Non-Goals

- No support for private GitHub repositories (requires authentication tokens)
- No support for installing files outside of crush/commands/ directory
- No support for installing non-.md files
- No support for glob patterns or wildcards (must use specific command names or "add" for all)
- No support for other version control systems (GitLab, Bitbucket, etc.)
- No web UI or interactive prompts beyond overwrite confirmation
- No background monitoring or auto-update capabilities
- No command execution or testing of installed commands
- No support for installing commands from local directories
- No command aliasing or renaming during installation

## Design Considerations

- **CLI UX**: Follow common CLI conventions (flags, help text, exit codes)
- **User feedback**: Provide clear, human-readable messages at each step
- **Error recovery**: Continue installation if non-critical errors occur (e.g., skip one file, continue with others)
- **Progress indication**: Show what's happening during installation (especially for multiple files)
- **Backward compatibility**: Ensure default target directory (`~/.crush/commands`) works even if Crush changes structure

## Technical Considerations

- **Dependencies**: Minimal dependencies - use Node.js built-in modules where possible
  - Use native `https` or `fetch` (Node 18+) for HTTP requests
  - `inquirer` or native `readline` for user prompts
  - `chalk` for colored output (optional, enhance readability)
- **GitHub API**: Use `https://api.github.com` endpoints
  - Endpoint for directory listing: `GET /repos/{owner}/{repo}/contents/crush/commands/{path}`
  - Endpoint for file content: `GET /repos/{owner}/{repo}/contents/crush/commands/{file}`
  - Rate limit: 60 requests/hour for unauthenticated IP
  - Support `?ref={branch|tag|sha}` parameter for specific references
- **Target directory**: Always use `~/.crush/commands` (expand `~` to user home directory)
- **File naming**: Strip .md extension from source files, write as `<name>.md` in destination
- **Encoding**: All command files are markdown (UTF-8), decode base64 if API returns it
- **Node.js version**: Target Node 18+ for native fetch support
- **Package structure**:
  ```
  crush-commands/
  ├── package.json
  ├── README.md
  ├── bin/
  │   └── crush-commands.js
  ├── lib/
  │   ├── github.js (API client)
  │   ├── installer.js (core logic)
  │   ├── prompts.js (user interaction)
  │   └── utils.js (helpers)
  └── test/
      ├── github.test.js
      ├── installer.test.js
      └── e2e.test.js
  ```

## Success Metrics

- Users can install all commands with one command: `npx crush-commands add owner/repo`
- Users can install a specific command: `npx crush-commands owner/repo --command mycommand`
- Installation completes in under 5 seconds for typical command files
- Error messages successfully guide users to resolution in under 2 attempts
- Zero data loss incidents (overwrites always confirmed)
- Works with all public GitHub repos with crush/commands/ directory
- Command name matching is case-insensitive or matches exactly (needs decision)

## Open Questions

- Should command name matching be case-insensitive (e.g., `MyCommand` matches `mycommand.md`)?
- Should we add a `--list` flag to show available commands without installing?
- Should we support a `--dry-run` flag to preview changes without installing?
- Should command names with spaces be supported (e.g., `--command "my command"`)?
- Should we validate that installed .md files are valid markdown or Crush command format?
- What's the maximum number of commands we should allow in a single `add` operation?
