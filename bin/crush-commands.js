#!/usr/bin/env node

import { parseArgs } from 'util';
import chalk from 'chalk';
import { installAllCommands, installSpecificCommand } from '../lib/installer.js';
import { validateRepoFormat, stripMdExtension } from '../lib/utils.js';

const PACKAGE_VERSION = '1.0.0';

/**
 * Parse command line arguments
 */
function parseCliArgs() {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: {
      command: {
        type: 'string',
      },
      ref: {
        type: 'string',
      },
      yes: {
        type: 'boolean',
        short: 'y',
      },
      quiet: {
        type: 'boolean',
        short: 'q',
      },
      help: {
        type: 'boolean',
        short: 'h',
      },
      version: {
        type: 'boolean',
        short: 'v',
      },
    },
    allowPositionals: true,
  });

  return { values, positionals };
}

/**
 * Show help message
 */
function showHelp() {
  console.log(`
${chalk.bold('crush-commands')} - Install Crush commands from GitHub repositories

${chalk.bold('Usage:')}
  ${chalk.cyan('npx crush-commands add')} ${chalk.gray('<owner>/<repo>')}${chalk.dim('      ')}Install all commands
  ${chalk.cyan('npx crush-commands')} ${chalk.gray('<owner>/<repo> --command <name>')}${chalk.dim(' ')}Install specific command

${chalk.bold('Options:')}
  ${chalk.cyan('--command, -c <name>')} ${chalk.dim('Install a specific command (without .md extension)')}
  ${chalk.cyan('--ref <branch|tag>')} ${chalk.dim('Use specific branch or tag (default: default branch)')}
  ${chalk.cyan('--yes, -y')}         ${chalk.dim('Skip confirmation prompts')}
  ${chalk.cyan('--quiet, -q')}       ${chalk.dim('Suppress non-essential output')}
  ${chalk.cyan('--help, -h')}        ${chalk.dim('Show this help message')}
  ${chalk.cyan('--version, -v')}     ${chalk.dim('Show version number')}

${chalk.bold('Examples:')}
  ${chalk.cyan('npx crush-commands add')} ${chalk.gray('myusername/my-crush-commands')}
  ${chalk.cyan('npx crush-commands')} ${chalk.gray('myusername/my-crush-commands --command mycommand')}
  ${chalk.cyan('npx crush-commands')} ${chalk.gray('myusername/my-crush-commands --command mycommand --ref main')}

${chalk.bold('Notes:')}
  - Commands are installed from the ${chalk.cyan('crush/commands/')} directory in the target repository
  - Files are installed to ${chalk.cyan('~/.crush/commands')}
  - Only ${chalk.cyan('.md')} files are installed
  - Run ${chalk.cyan('crush reload')} after installing to refresh commands
`);
}

/**
 * Show version
 */
function showVersion() {
  console.log(`crush-commands v${PACKAGE_VERSION}`);
}

/**
 * Main entry point
 */
async function main() {
  const { values, positionals } = parseCliArgs();

  // Handle --help
  if (values.help) {
    showHelp();
    process.exit(0);
  }

  // Handle --version
  if (values.version) {
    showVersion();
    process.exit(0);
  }

  // Check if we have the required positional argument
  if (positionals.length === 0) {
    console.error(chalk.red('Error: Missing repository argument'));
    console.error('');
    console.error('Usage: npx crush-commands <owner>/<repo> [options]');
    console.error('   or: npx crush-commands add <owner>/<repo> [options]');
    console.error('');
    console.error('Run --help for more information');
    process.exit(1);
  }

  // Check if it's the 'add' command or direct repo specification
  let repo;
  let command = values.command;

  if (positionals[0] === 'add') {
    if (positionals.length < 2) {
      console.error(
        chalk.red('Error: Missing repository after "add" command')
      );
      process.exit(1);
    }
    repo = positionals[1];
  } else {
    repo = positionals[0];
  }

  // Validate repo format
  let owner, repoName;
  try {
    ({ owner, repo: repoName } = validateRepoFormat(repo));
  } catch (error) {
    console.error(chalk.red(`Error: ${error.message}`));
    process.exit(1);
  }

  // Strip .md extension from command name if provided
  if (command) {
    command = stripMdExtension(command);
  }

  // Install commands
  try {
    let result;
    if (command) {
      result = await installSpecificCommand(owner, repoName, command, {
        ref: values.ref,
        yes: values.yes,
        quiet: values.quiet,
      });
    } else {
      result = await installAllCommands(owner, repoName, {
        ref: values.ref,
        yes: values.yes,
        quiet: values.quiet,
      });
    }

    // Exit with error if any installations failed
    if (result.failed.length > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('');
    console.error(chalk.red(`Error: ${error.message}`));
    console.error('');
    
    // Provide helpful troubleshooting hints
    if (error.message.includes('Not found')) {
      console.error(chalk.yellow('Troubleshooting:'));
      console.error('  - Verify the repository exists and is public');
      console.error('  - Check that the repository has a crush/commands/ directory');
      console.error('  - Ensure the repository name and owner are spelled correctly');
    } else if (error.message.includes('Network error')) {
      console.error(chalk.yellow('Troubleshooting:'));
      console.error('  - Check your internet connection');
      console.error('  - Verify GitHub is accessible');
    } else if (error.message.includes('rate limit')) {
      console.error(chalk.yellow('Troubleshooting:'));
      console.error('  - GitHub API rate limit exceeded');
      console.error('  - Wait a while before trying again');
    }

    process.exit(1);
  }
}

main().catch((error) => {
  console.error(chalk.red(`Unexpected error: ${error.message}`));
  process.exit(1);
});
