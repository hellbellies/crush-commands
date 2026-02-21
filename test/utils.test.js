import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  expandHome,
  getTargetDirectory,
  validateRepoFormat,
  stripMdExtension,
} from '../lib/utils.js';

describe('utils', () => {
  describe('expandHome', () => {
    it('should expand ~ to home directory', () => {
      const result = expandHome('~/test');
      assert.ok(result.includes('/test'));
      assert.ok(!result.startsWith('~'));
    });

    it('should not modify paths without ~', () => {
      const result = expandHome('/test/path');
      assert.strictEqual(result, '/test/path');
    });
  });

  describe('getTargetDirectory', () => {
    it('should return ~/.crush/commands with ~ expanded', () => {
      const result = getTargetDirectory();
      assert.ok(result.endsWith('.crush/commands'));
      assert.ok(!result.includes('~'));
    });
  });

  describe('validateRepoFormat', () => {
    it('should validate correct owner/repo format', () => {
      const result = validateRepoFormat('owner/repo');
      assert.deepStrictEqual(result, { owner: 'owner', repo: 'repo' });
    });

    it('should validate format with hyphens', () => {
      const result = validateRepoFormat('my-user/my-repo');
      assert.deepStrictEqual(result, { owner: 'my-user', repo: 'my-repo' });
    });

    it('should throw error for missing owner', () => {
      assert.throws(() => {
        validateRepoFormat('/repo');
      }, /Invalid repository format/);
    });

    it('should throw error for missing repo', () => {
      assert.throws(() => {
        validateRepoFormat('owner/');
      }, /Invalid repository format/);
    });

    it('should throw error for single component', () => {
      assert.throws(() => {
        validateRepoFormat('owner');
      }, /Invalid repository format/);
    });

    it('should throw error for too many components', () => {
      assert.throws(() => {
        validateRepoFormat('owner/repo/extra');
      }, /Invalid repository format/);
    });
  });

  describe('stripMdExtension', () => {
    it('should strip .md extension', () => {
      assert.strictEqual(stripMdExtension('command.md'), 'command');
    });

    it('should not modify name without .md', () => {
      assert.strictEqual(stripMdExtension('command'), 'command');
    });

    it('should handle uppercase .MD', () => {
      assert.strictEqual(stripMdExtension('command.MD'), 'command');
    });

    it('should handle mixed case', () => {
      assert.strictEqual(stripMdExtension('command.Md'), 'command');
    });
  });
});
