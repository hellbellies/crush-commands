import { describe, it, mock } from 'node:test';
import assert from 'node:assert';
import {
  findCommandFile,
  getAvailableCommands,
} from '../lib/github.js';

describe('github', () => {
  describe('findCommandFile', () => {
    const mockFiles = [
      { name: 'command1.md', path: 'crush/commands/command1.md', size: 100 },
      { name: 'command2.md', path: 'crush/commands/command2.md', size: 200 },
      { name: 'MyCommand.md', path: 'crush/commands/MyCommand.md', size: 150 },
    ];

    it('should find command by name (case-insensitive)', () => {
      const result = findCommandFile(mockFiles, 'command1');
      assert.ok(result);
      assert.strictEqual(result.name, 'command1.md');
    });

    it('should find command with different case', () => {
      const result = findCommandFile(mockFiles, 'COMMAND1');
      assert.ok(result);
      assert.strictEqual(result.name, 'command1.md');
    });

    it('should find command with mixed case', () => {
      const result = findCommandFile(mockFiles, 'mycommand');
      assert.ok(result);
      assert.strictEqual(result.name, 'MyCommand.md');
    });

    it('should return undefined for non-existent command', () => {
      const result = findCommandFile(mockFiles, 'nonexistent');
      assert.strictEqual(result, undefined);
    });
  });

  describe('getAvailableCommands', () => {
    const mockFiles = [
      { name: 'command1.md', path: 'crush/commands/command1.md', size: 100 },
      { name: 'command2.md', path: 'crush/commands/command2.md', size: 200 },
    ];

    it('should return command names without .md extension', () => {
      const result = getAvailableCommands(mockFiles);
      assert.deepStrictEqual(result, ['command1', 'command2']);
    });

    it('should return empty array for no files', () => {
      const result = getAvailableCommands([]);
      assert.deepStrictEqual(result, []);
    });
  });
});
