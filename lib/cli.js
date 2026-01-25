import createProject from './common/createProject.js';
import { dev as runDev } from './server/commands/dev.js';

async function runCli(argv = []) {
    const command = argv[0];

    switch (command) {
        case 'create':
            const projectName = argv[1] || 'fin-dashboard';
            await createProject(projectName);
            break;

        case 'dev':
            await runDev();
            break;

        default:
            console.log(`
Usage: finDash <command>

Commands:
  create <project-name>   Create a new React dashboard project
  dev                     Start backend + frontend dev environment
            `);
            break;
    }
}

export default runCli;
