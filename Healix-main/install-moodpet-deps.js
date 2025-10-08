#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🐾 Enhanced MoodPet Companion - Dependency Installation');
console.log('=' .repeat(60));

// Check if we're in the right directory
const packageJsonPath = path.join(process.cwd(), 'package.json');
if (!fs.existsSync(packageJsonPath)) {
  console.error('❌ package.json not found. Please run this from the project root directory.');
  process.exit(1);
}

try {
  // Read package.json to check current dependencies
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  console.log('✅ Found package.json');

  // Required dependencies for Enhanced MoodPet
  const requiredDeps = {
    'face-api.js': '^0.22.2',
    '@tensorflow/tfjs': '^4.13.0',
    '@tensorflow/tfjs-backend-webgl': '^4.13.0'
  };

  const missingDeps = [];
  const outdatedDeps = [];

  // Check which dependencies are missing or outdated
  for (const [dep, version] of Object.entries(requiredDeps)) {
    if (!packageJson.dependencies || !packageJson.dependencies[dep]) {
      missingDeps.push(`${dep}@${version}`);
    } else if (packageJson.dependencies[dep] !== version) {
      outdatedDeps.push(`${dep}@${version}`);
    }
  }

  // Install missing dependencies
  if (missingDeps.length > 0) {
    console.log('\n📦 Installing missing dependencies...');
    missingDeps.forEach(dep => console.log(`   - ${dep}`));

    const installCmd = `npm install ${missingDeps.join(' ')}`;
    console.log(`\n🔄 Running: ${installCmd}`);

    execSync(installCmd, { stdio: 'inherit' });
    console.log('✅ Missing dependencies installed successfully!');
  }

  // Update outdated dependencies
  if (outdatedDeps.length > 0) {
    console.log('\n🔄 Updating outdated dependencies...');
    outdatedDeps.forEach(dep => console.log(`   - ${dep}`));

    const updateCmd = `npm install ${outdatedDeps.join(' ')}`;
    console.log(`\n🔄 Running: ${updateCmd}`);

    execSync(updateCmd, { stdio: 'inherit' });
    console.log('✅ Dependencies updated successfully!');
  }

  if (missingDeps.length === 0 && outdatedDeps.length === 0) {
    console.log('✅ All required dependencies are already installed and up to date!');
  }

  // Create models directory
  const modelsDir = path.join(process.cwd(), 'public', 'models');
  if (!fs.existsSync(modelsDir)) {
    fs.mkdirSync(modelsDir, { recursive: true });
    console.log('✅ Created /public/models directory');
  }

  // Create rive directory
  const riveDir = path.join(process.cwd(), 'public', 'rive');
  if (!fs.existsSync(riveDir)) {
    fs.mkdirSync(riveDir, { recursive: true });
    console.log('✅ Created /public/rive directory');
  }

  // Check if face-api.js models exist
  const requiredModels = [
    'tiny_face_detector_model-weights_manifest.json',
    'face_expression_model-weights_manifest.json'
  ];

  const missingModels = requiredModels.filter(model =>
    !fs.existsSync(path.join(modelsDir, model))
  );

  if (missingModels.length > 0) {
    console.log('\n⚠️  Face-api.js models not found!');
    console.log('📥 To download AI models, run:');
    console.log('   node scripts/download-face-models.js');
    console.log('\nOr manually download from:');
    console.log('   https://github.com/justadudewhohacks/face-api.js/tree/master/weights');
  } else {
    console.log('✅ Face-api.js models are available');
  }

  // Final status
  console.log('\n' + '='.repeat(60));
  console.log('🎉 Installation Complete!');
  console.log('='.repeat(60));
  console.log('');
  console.log('📋 Next Steps:');
  console.log('1. Download AI models (if not already done):');
  console.log('   node scripts/download-face-models.js');
  console.log('');
  console.log('2. Start the development server:');
  console.log('   npm run dev');
  console.log('');
  console.log('3. Navigate to Enhanced MoodPet:');
  console.log('   http://localhost:3000/Therapy → MoodPet Companion');
  console.log('');
  console.log('4. Test the features:');
  console.log('   - Select an animal companion');
  console.log('   - Allow camera permissions');
  console.log('   - Make facial expressions');
  console.log('   - Watch your pet mirror your emotions!');
  console.log('');
  console.log('🔧 Troubleshooting:');
  console.log('   - Ensure HTTPS for camera access');
  console.log('   - Check browser console for errors');
  console.log('   - Good lighting improves emotion detection');
  console.log('');
  console.log('📚 Documentation:');
  console.log('   - See ENHANCED_MOODPET_SETUP_GUIDE.md');
  console.log('   - Check /public/models/README.md');
  console.log('   - Review /public/rive/README.md');

} catch (error) {
  console.error('\n❌ Installation failed:');
  console.error(error.message);
  console.log('\n💡 Manual installation:');
  console.log('   npm install face-api.js @tensorflow/tfjs @tensorflow/tfjs-backend-webgl');
  process.exit(1);
}
