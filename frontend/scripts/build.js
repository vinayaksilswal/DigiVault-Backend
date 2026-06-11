import { execSync } from 'child_process';
import { existsSync, renameSync, mkdirSync } from 'fs';
import { join } from 'path';

const rootDir = process.cwd();
const distDir = join(rootDir, 'dist');
const gitBackupDir = join(rootDir, '.git_dist_backup');

let gitExisted = false;

// 1. If dist/.git exists, back it up to prevent Vite build from deleting it
if (existsSync(join(distDir, '.git'))) {
  console.log('Backing up dist/.git folder...');
  try {
    renameSync(join(distDir, '.git'), gitBackupDir);
    gitExisted = true;
  } catch (err) {
    console.error('Warning: Failed to back up dist/.git directory:', err.message);
  }
}

try {
  // 2. Run compile and build commands
  console.log('Compiling TypeScript...');
  execSync('tsc -b', { stdio: 'inherit' });

  console.log('Building assets with Vite...');
  const nodeBin = existsSync(join(rootDir, '..', '.node-x64', 'node.exe'))
    ? '..\\.node-x64\\node.exe'
    : 'node';
  execSync(`${nodeBin} node_modules\\vite\\bin\\vite.js build`, { stdio: 'inherit' });
} catch (buildError) {
  console.error('Build failed, aborting restore.');
  
  // Restore git backup if build failed
  if (gitExisted && existsSync(gitBackupDir)) {
    console.log('Restoring backed up dist/.git after build failure...');
    try {
      renameSync(gitBackupDir, join(distDir, '.git'));
    } catch (restoreError) {
      console.error('Error: Failed to restore dist/.git directory:', restoreError.message);
    }
  }
  process.exit(1);
}

// 3. Restore the backed up git folder
if (gitExisted && existsSync(gitBackupDir)) {
  console.log('Restoring dist/.git folder...');
  try {
    renameSync(gitBackupDir, join(distDir, '.git'));
  } catch (err) {
    console.error('Error: Failed to restore dist/.git directory:', err.message);
  }
} else if (!existsSync(join(distDir, '.git'))) {
  // 4. Initialize Git in dist if it does not exist
  console.log('Initializing git repository in dist/ for production deployment...');
  try {
    mkdirSync(distDir, { recursive: true });
    process.chdir(distDir);
    execSync('git init', { stdio: 'ignore' });
    
    // Set default branch to main
    try {
      execSync('git checkout -b main', { stdio: 'ignore' });
    } catch (e) {
      execSync('git branch -m main', { stdio: 'ignore' });
    }
    
    // Configure remote
    try {
      execSync('git remote add origin https://github.com/surendraprasad-commits/DigiVault.git', { stdio: 'ignore' });
    } catch (e) {
      execSync('git remote set-url origin https://github.com/surendraprasad-commits/DigiVault.git', { stdio: 'ignore' });
    }
    
    console.log('Successfully initialized Git in dist/ with remote pointing to https://github.com/surendraprasad-commits/DigiVault.git');
  } catch (err) {
    console.error('Failed to initialize Git in dist/:', err.message);
  } finally {
    process.chdir(rootDir);
  }
}
