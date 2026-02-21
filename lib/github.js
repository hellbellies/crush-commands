import https from 'https';

const GITHUB_API_BASE = 'api.github.com';
const USER_AGENT = 'crush-commands/1.0.0';

/**
 * Fetch from GitHub API
 */
async function fetchGitHub(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: GITHUB_API_BASE,
      path: path,
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/vnd.github.v3+json',
      },
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(new Error('Failed to parse GitHub API response'));
          }
        } else if (res.statusCode === 404) {
          reject(new Error('Not found'));
        } else if (res.statusCode === 403) {
          reject(new Error('GitHub API rate limit exceeded'));
        } else {
          reject(
            new Error(
              `GitHub API returned status ${res.statusCode}: ${res.statusMessage}`
            )
          );
        }
      });
    });

    req.on('error', (error) => {
      reject(new Error(`Network error: ${error.message}`));
    });

    req.setTimeout(30000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

/**
 * List all .md files in crush/commands directory
 */
export async function listCommandFiles(owner, repo, ref = null) {
  let path = `/repos/${owner}/${repo}/contents/crush/commands`;
  if (ref) {
    path += `?ref=${encodeURIComponent(ref)}`;
  }

  try {
    const data = await fetchGitHub(path);
    
    if (!Array.isArray(data)) {
      throw new Error('Not a directory');
    }

    return data
      .filter((item) => item.type === 'file' && item.name.endsWith('.md'))
      .map((item) => ({
        name: item.name,
        path: item.path,
        size: item.size,
      }));
  } catch (error) {
    if (error.message === 'Not found') {
      throw new Error(
        `Could not find 'crush/commands' directory in ${owner}/${repo}. ` +
        'Make sure the repository exists and contains a crush/commands folder.'
      );
    }
    throw error;
  }
}

/**
 * Fetch content of a specific file
 */
export async function fetchFileContent(owner, repo, filepath, ref = null) {
  let path = `/repos/${owner}/${repo}/contents/${filepath}`;
  if (ref) {
    path += `?ref=${encodeURIComponent(ref)}`;
  }

  try {
    const data = await fetchGitHub(path);

    if (data.encoding === 'base64') {
      return Buffer.from(data.content, 'base64').toString('utf-8');
    }

    return data.content;
  } catch (error) {
    if (error.message === 'Not found') {
      throw new Error(
        `File not found: ${filepath} in ${owner}/${repo}`
      );
    }
    throw error;
  }
}

/**
 * Find command file by name (case-insensitive)
 */
export function findCommandFile(files, name) {
  const normalizedName = name.toLowerCase();
  return files.find(
    (f) => f.name.toLowerCase() === `${normalizedName}.md`
  );
}

/**
 * Get all command names available
 */
export function getAvailableCommands(files) {
  return files.map((f) => f.name.replace(/\.md$/, ''));
}
