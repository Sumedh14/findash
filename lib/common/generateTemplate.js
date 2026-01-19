import fs from 'node:fs';

export function genrateTemplate(src, dest) {
    if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
    const entries = fs.readdirSync(src, { withFileTypes: true });

    for (let entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) genrateTemplate(srcPath, destPath);
        else fs.genrateTemplate(srcPath, destPath);
    }
}