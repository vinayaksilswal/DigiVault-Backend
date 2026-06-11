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

console.log('Deploying build to production repository (https://github.com/surendraprasad-commits/DigiVault.git)...');
process.chdir(distDir);

try {
  // Double-check Git is initialized (our build script should have done this)
  if (!existsSync('.git')) {
    console.log('Initializing git repository in dist/ (fallback)...');
    execSync('git init', { stdio: 'inherit' });
    try {
      execSync('git checkout -b main', { stdio: 'inherit' });
    } catch (e) {
      execSync('git branch -m main', { stdio: 'inherit' });
    }
    execSync('git remote add origin https://github.com/surendraprasad-commits/DigiVault.git', { stdio: 'inherit' });
  }

  // Configure user details if they aren't configured globally to avoid deploy failures
  try {
    execSync('git config user.name', { stdio: 'ignore' });
  } catch (e) {
    execSync('git config user.name "DigiVault Deployer"', { stdio: 'inherit' });
  }
  try {
    execSync('git config user.email', { stdio: 'ignore' });
  } catch (e) {
    execSync('git config user.email "deployer@digivault.local"', { stdio: 'inherit' });
  }

  execSync('git add -A', { stdio: 'inherit' });
  
  // Commit changes if any exist
  try {
    execSync('git commit -m "deploy: update build files"', { stdio: 'inherit' });
  } catch (commitErr) {
    console.log('No changes to commit. Proceeding to push...');
  }
  
  // Push to main branch on the production remote (force push to overwrite production build files)
  execSync('git push origin main --force', { stdio: 'inherit' });
  
  console.log('Deployment successful!');
} catch (error) {
  console.error('Deployment failed:', error);
} finally {
  // Go back to root, keeping dist/.git intact
  process.chdir(rootDir);
}
