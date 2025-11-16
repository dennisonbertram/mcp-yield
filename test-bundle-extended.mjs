#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { config } from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load test environment variables
config({ path: join(__dirname, '.env.test') });

const bundlePath = join(__dirname, 'dist', 'yield-mcp.bundle.cjs');

console.log('Extended MCP bundle test:', bundlePath);
console.log('---');

// Test messages
const initializeRequest = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {
      roots: { listChanged: true },
      sampling: {}
    },
    clientInfo: {
      name: 'test-client',
      version: '1.0.0'
    }
  }
};

const listResourcesRequest = {
  jsonrpc: '2.0',
  id: 2,
  method: 'resources/list',
  params: {}
};

const listPromptsRequest = {
  jsonrpc: '2.0',
  id: 3,
  method: 'prompts/list',
  params: {}
};

const notificationInitialized = {
  jsonrpc: '2.0',
  method: 'notifications/initialized'
};

// Spawn the bundle
const child = spawn('node', [bundlePath], {
  stdio: ['pipe', 'pipe', 'pipe'],
  env: {
    ...process.env,
    STAKEKIT_API_KEY: process.env.STAKEKIT_API_KEY,
    STAKEKIT_BASE_URL: process.env.STAKEKIT_BASE_URL,
    STAKEKIT_FALLBACK_URL: process.env.STAKEKIT_FALLBACK_URL,
    LOG_LEVEL: process.env.LOG_LEVEL
  }
});

let stdoutData = '';
let responseCount = 0;
const expectedResponses = 3;

const results = {
  initialized: false,
  resourcesListed: false,
  promptsListed: false,
  resources: [],
  prompts: [],
  errors: []
};

child.stdout.on('data', (data) => {
  stdoutData += data.toString();

  const lines = stdoutData.split('\n');
  stdoutData = lines.pop() || '';

  lines.forEach(line => {
    if (!line.trim()) return;

    try {
      const response = JSON.parse(line);

      if (response.id === 1) {
        results.initialized = true;
        console.log('✅ Initialized');
        responseCount++;
      } else if (response.id === 2) {
        results.resourcesListed = true;
        results.resources = response.result?.resources || [];
        console.log('✅ Resources listed:', results.resources.length, 'resources');
        responseCount++;
      } else if (response.id === 3) {
        results.promptsListed = true;
        results.prompts = response.result?.prompts || [];
        console.log('✅ Prompts listed:', results.prompts.length, 'prompts');
        responseCount++;
      }

      if (responseCount >= expectedResponses) {
        setTimeout(() => {
          printResults();
          child.kill('SIGTERM');
        }, 500);
      }
    } catch (e) {
      // Ignore parse errors for log lines
    }
  });
});

child.stderr.on('data', (data) => {
  // Suppress logs in extended test
});

child.on('spawn', () => {
  console.log('📤 Sending initialize request...');
  child.stdin.write(JSON.stringify(initializeRequest) + '\n');

  setTimeout(() => {
    child.stdin.write(JSON.stringify(notificationInitialized) + '\n');
    console.log('📤 Sending resources/list request...');
    child.stdin.write(JSON.stringify(listResourcesRequest) + '\n');
    console.log('📤 Sending prompts/list request...');
    child.stdin.write(JSON.stringify(listPromptsRequest) + '\n');
  }, 100);
});

child.on('error', (error) => {
  results.errors.push(error.message);
  console.error('❌ Process error:', error.message);
});

child.on('exit', (code, signal) => {
  if (responseCount < expectedResponses) {
    console.log('\n⚠️  Did not receive all expected responses');
    printResults();
  }
  process.exit(code || 0);
});

setTimeout(() => {
  console.error('\n❌ Test timeout after 10 seconds');
  printResults();
  child.kill('SIGTERM');
  process.exit(1);
}, 10000);

function printResults() {
  console.log('\n=== EXTENDED TEST RESULTS ===');
  console.log('Initialized:', results.initialized ? '✅' : '❌');
  console.log('Resources listed:', results.resourcesListed ? '✅' : '❌');
  console.log('Prompts listed:', results.promptsListed ? '✅' : '❌');

  if (results.resources.length > 0) {
    console.log('\nAvailable Resources:');
    results.resources.forEach(resource => {
      console.log(`  - ${resource.uri}: ${resource.name || 'No name'}`);
      if (resource.description) {
        console.log(`    ${resource.description}`);
      }
    });
  }

  if (results.prompts.length > 0) {
    console.log('\nAvailable Prompts:');
    results.prompts.forEach(prompt => {
      console.log(`  - ${prompt.name}: ${prompt.description || 'No description'}`);
    });
  }

  if (results.errors.length > 0) {
    console.log('\nErrors:');
    results.errors.forEach(err => console.log('  -', err));
  }

  const success = results.initialized && results.resourcesListed && results.promptsListed;
  console.log('\n' + (success ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'));
}
