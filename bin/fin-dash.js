#!/usr/bin/env node

runCli(process.argv.slice(2)).catch(err => {
    console.error('rbuild fatal:', err);
    process.exit(1);
});
