import fs from 'fs/promises';
import chalk from 'chalk';
import path from 'path';

import {
  listCommandFiles,
  fetchFileContent,
  findCommandFile,
  getAvailableCommands,
} from './github.js';
import { getTargetDirectory, ensureDirectory, stripMdExtension } from './utils.js';
import { confirmOverwrite, askOverwritePreference } from './prompts.js';

/**
 * Install all commands from a repo
 */
export async function installAllCommands(
  owner,
  repo,
  options = {}
) {
  const { ref = null, yes = false, quiet = false } = options;

  log(quiet, chalk.blue(`Fetching commands from ${owner}/${repo}...`));

  // List all command files
  const files = await listCommandFiles(owner, repo, ref);

  if (files.length === 0) {
    log(quiet, chalk.yellow('No command files found in crush/commands/'));
    return { installed: [], skipped: [], failed: [] };
  }

  log(
    quiet,
    chalk.green(`Found ${files.length} command(s) to install`)
  );

  // Install each command
  return installCommands(owner, repo, files.map(f => f.name), { ref, yes, quiet });
}

/**
 * Install a specific command
 */
export async function installSpecificCommand(
  owner,
  repo,
  commandName,
  options = {}
) {
  const { ref = null, yes = false, quiet = false } = options;

  log(quiet, chalk.blue(`Fetching command '${commandName}' from ${owner}/${repo}...`));

  // List all command files
  const files = await listCommandFiles(owner, repo, ref);

  // Find the specific command
  const name = stripMdExtension(commandName);
  const file = findCommandFile(files, name);

  if (!file) {
    const available = getAvailableCommands(files);
    throw new Error(
      `Command '${commandName}' not found. ` +
      (available.length > 0
        ? `Available commands: ${available.join(', ')}`
        : 'No commands available in this repository.')
    );
  }

  return installCommands(owner, repo, [file.name], { ref, yes, quiet });
}

/**
 * Install commands by file names
 */
async function installCommands(
  owner,
  repo,
  fileNames,
  options = {}
) {
  const { ref = null, yes = false, quiet = false } = options;
  const targetDir = getTargetDirectory();

  await ensureDirectory(targetDir);

  const installed = [];
  const skipped = [];
  const failed = [];

  let overwritePreference = null;
  let yesToAll = yes;
  let noToAll = false;

  // Check for existing files
  const existingFiles = [];
  for (const fileName of fileNames) {
    const commandName = fileName.replace(/\.md$/, '');
    const targetPath = path.join(targetDir, fileName);
    try {
      await fs.access(targetPath);
      existingFiles.push(commandName);
    } catch {
      // File doesn't exist, that's fine
    }
  }

  // Ask about overwrites if needed
  if (existingFiles.length > 0 && !yes) {
    overwritePreference = await askOverwritePreference(existingFiles.length);
    if (overwritePreference === 'all') {
      yesToAll = true;
    } else if (overwritePreference === 'none') {
      noToAll = true;
    }
  }

  // Install each command
  for (const fileName of fileNames) {
    const commandName = fileName.replace(/\.md$/, '');
    const targetPath = path.join(targetDir, fileName);
    const sourcePath = `crush/commands/${fileName}`;

    try {
      // Check if file exists
      try {
        await fs.access(targetPath);
        if (noToAll) {
          log(quiet, chalk.gray(`  Skipped ${commandName} (already exists)`));
          skipped.push(commandName);
          continue;
        }
        if (!yesToAll) {
          const shouldOverwrite = await confirmOverwrite(
            commandName,
            yesToAll,
            noToAll
          );
          if (!shouldOverwrite) {
            log(quiet, chalk.gray(`  Skipped ${commandName}`));
            skipped.push(commandName);
            continue;
          }
        }
      } catch {
        // File doesn't exist, that's fine
      }

      // Fetch content
      const content = await fetchFileContent(owner, repo, sourcePath, ref);

      // Write file
      await fs.writeFile(targetPath, content, 'utf-8');

      log(quiet, chalk.green(`  ✓ Installed ${commandName}`));
      installed.push(commandName);
    } catch (error) {
      log(quiet, chalk.red(`  ✗ Failed to install ${commandName}: ${error.message}`));
      failed.push({ command: commandName, error: error.message });
    }
  }

  // Print summary
  if (!quiet) {
    console.log('');
    if (installed.length > 0) {
      console.log(chalk.green(`Installed ${installed.length} command(s):`));
      installed.forEach((name) => console.log(`  - ${name}`));
    }
    if (skipped.length > 0) {
      console.log(chalk.yellow(`Skipped ${skipped.length} command(s):`));
      skipped.forEach((name) => console.log(`  - ${name}`));
    }
    if (failed.length > 0) {
      console.log(chalk.red(`Failed to install ${failed.length} command(s):`));
      failed.forEach(({ command, error }) => console.log(`  - ${command}: ${error}`));
    }
    if (installed.length > 0) {
      console.log('');
      console.log(chalk.blue('Next steps:'));
      console.log('  Run `crush reload` to refresh your commands');
    }
  }

  return { installed, skipped, failed };
}

function log(quiet, message) {
  if (!quiet) {
    console.log(message);
  }
}
