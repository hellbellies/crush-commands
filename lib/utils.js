import os from 'os';
import path from 'path';

/**
 * Expand ~ to user home directory
 */
export function expandHome(filepath) {
  if (filepath.startsWith('~')) {
    return path.join(os.homedir(), filepath.slice(1));
  }
  return filepath;
}

/**
 * Get default target directory for commands
 */
export function getTargetDirectory() {
  return expandHome('~/.crush/commands');
}

/**
 * Validate repository format (owner/repo)
 */
export function validateRepoFormat(repo) {
  const parts = repo.split('/');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error(
      'Invalid repository format. Expected format: <owner>/<repo>'
    );
  }
  return { owner: parts[0], repo: parts[1] };
}

/**
 * Strip .md extension from command name
 */
export function stripMdExtension(name) {
  if (name.toLowerCase().endsWith('.md')) {
    return name.slice(0, -3);
  }
  return name;
}

/**
 * Check if file exists (basic check)
 */
export async function fileExists(filepath) {
  try {
    await import('fs').then((fs) =>
      fs.promises.access(filepath, fs.constants.F_OK)
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Ensure directory exists, create if not
 */
export async function ensureDirectory(dirpath) {
  const fs = await import('fs');
  await fs.promises.mkdir(dirpath, { recursive: true });
}
