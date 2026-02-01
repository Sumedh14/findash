import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import generateTemplate from './generateTemplate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default async function createProject(projectName = 'fin-dashboard', artifactPath) {
    const templateDir = path.join(__dirname, '..', '..', 'templates', 'react-dashboard');
    const targetDir = path.join(artifactPath, projectName);

    if (!fs.existsSync(templateDir)) {
        console.error(`Template not found at: ${templateDir}`);
        process.exit(1);
    }

    generateTemplate(templateDir, targetDir);

    console.log(`Project "${projectName}" created successfully at ${targetDir}`);
    console.log(`go to: ${targetDir} & Run: npm install && npm start`);
}
