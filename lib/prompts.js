import inquirer from 'inquirer';

/**
 * Ask user for confirmation to overwrite a file
 */
export async function confirmOverwrite(commandName, yesToAll, noToAll) {
  if (yesToAll) {
    return true;
  }
  if (noToAll) {
    return false;
  }

  const answer = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'overwrite',
      message: `Overwrite existing command '${commandName}'?`,
      default: false,
    },
  ]);

  return answer.overwrite;
}

/**
 * Ask user for overwrite preference (yes, no, yes to all, no to all)
 */
export async function askOverwritePreference(fileCount) {
  const answer = await inquirer.prompt([
    {
      type: 'list',
      name: 'preference',
      message: `${fileCount} command(s) already exist. How would you like to proceed?`,
      choices: [
        { name: 'Ask for each file individually', value: 'ask' },
        { name: 'Overwrite all', value: 'all' },
        { name: 'Skip all', value: 'none' },
      ],
    },
  ]);

  return answer.preference;
}
