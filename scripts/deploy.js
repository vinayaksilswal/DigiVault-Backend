import { execSync } from 'child_process';
import { existsSync, rmSync } from 'fs';
import { join } from 'path';

const rootDir = process.cwd();
const distDir = join(rootDir, 'dist');

console.log('Building project...');
try {
  execSync('npm run build', { stdio: 'inherit' });
} catch (buildError) {
  console.error('Build failed, aborting deployment.');
  process.exit(1);
}

if (!existsSync(distDir)) {
  console.error('Build directory (dist/) not found!');
  process.exit(1);
}

console.log('Deploying build to origin/main...');
process.chdir(distDir);

try {
  // Clean up any existing git repo in dist
  if (existsSync('.git')) {
    rmSync('.git', { recursive: true, force: true });
  }

  execSync('git init', { stdio: 'inherit' });
  execSync('git checkout -b main', { stdio: 'inherit' });
  execSync('git add -A', { stdio: 'inherit' });
  execSync('git commit -m "deploy: update build files"', { stdio: 'inherit' });
  execSync('git remote add origin https://github.com/surendraprasad-commits/DigiVault.git', { stdio: 'inherit' });
  execSync('git push origin main --force', { stdio: 'inherit' });
  
  console.log('Deployment successful!');
} catch (error) {
  console.error('Deployment failed:', error);
} finally {
  // Always clean up the local .git directory in dist to ensure it stays untracked
  process.chdir(rootDir);
  if (existsSync(join(distDir, '.git'))) {
    rmSync(join(distDir, '.git'), { recursive: true, force: true });
  }
}
