import createProject from './common/createProject.js';
import { dev as runDev } from './server/commands/dev.js';

async function runCli(argv = []) {
    const command = argv[0];
    let artifactPath = process.cwd();

    for (const arg of argv) {
        if (arg.startsWith('--artifactPath=')) artifactPath = arg.split('=')[1];
    }

    switch (command) {
        case 'create':
            const projectName = argv[1] || 'fin-dashboard';
            await createProject(projectName, artifactPath);
            break;

        case 'dev':
            await runDev();
            break;

        default:
            console.log(`
Usage: finDash <command>

Commands:
  create <project-name> --artifactPath="path_to_react_project"     Create a new React dashboard project
  dev                                                              Start backend + frontend dev environment
            `);
            break;
    }
}

export default runCli;
