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

console.log('Testing MCP bundle:', bundlePath);
console.log('---');

// Test messages
const initializeRequest = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {
      roots: {
        listChanged: true
      },
      sampling: {}
    },
    clientInfo: {
      name: 'test-client',
      version: '1.0.0'
    }
  }
};

const listToolsRequest = {
  jsonrpc: '2.0',
  id: 2,
  method: 'tools/list',
  params: {}
};

const notificationInitialized = {
  jsonrpc: '2.0',
  method: 'notifications/initialized'
};

// Spawn the bundle with environment variables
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
let stderrData = '';
let responseCount = 0;
const expectedResponses = 2;

// Track test results
const results = {
  started: false,
  initialized: false,
  toolsListed: false,
  errors: [],
  serverInfo: null,
  tools: []
};

// Handle stdout (JSON-RPC responses)
child.stdout.on('data', (data) => {
  stdoutData += data.toString();

  // Try to parse complete JSON-RPC messages
  const lines = stdoutData.split('\n');
  stdoutData = lines.pop() || ''; // Keep incomplete line

  lines.forEach(line => {
    if (!line.trim()) return;

    try {
      const response = JSON.parse(line);
      console.log('📥 Received response:', JSON.stringify(response, null, 2));

      if (response.id === 1) {
        // Initialize response
        results.initialized = true;
        results.serverInfo = response.result?.serverInfo;
        console.log('✅ Initialize successful');
        console.log('   Server:', results.serverInfo?.name, results.serverInfo?.version);
        responseCount++;
      } else if (response.id === 2) {
        // List tools response
        results.toolsListed = true;
        results.tools = response.result?.tools || [];
        console.log('✅ Tools list received');
        console.log('   Tools:', results.tools.map(t => t.name).join(', '));
        responseCount++;
      }

      // If we got all expected responses, run final checks
      if (responseCount >= expectedResponses) {
        setTimeout(() => {
          printResults();
          child.kill('SIGTERM');
        }, 500);
      }
    } catch (e) {
      console.error('⚠️  Failed to parse JSON:', line);
    }
  });
});

// Handle stderr (logs)
child.stderr.on('data', (data) => {
  stderrData += data.toString();
  // Logs go to stderr, which is expected
  console.log('📋 Log:', data.toString().trim());
});

// Handle process events
child.on('spawn', () => {
  results.started = true;
  console.log('✅ Bundle started successfully\n');

  // Send initialize request
  console.log('📤 Sending initialize request...');
  child.stdin.write(JSON.stringify(initializeRequest) + '\n');

  // Wait a bit, then send initialized notification and list tools request
  setTimeout(() => {
    console.log('📤 Sending initialized notification...');
    child.stdin.write(JSON.stringify(notificationInitialized) + '\n');

    console.log('📤 Sending tools/list request...');
    child.stdin.write(JSON.stringify(listToolsRequest) + '\n');
  }, 100);
});

child.on('error', (error) => {
  results.errors.push(error.message);
  console.error('❌ Process error:', error.message);
});

child.on('exit', (code, signal) => {
  console.log('\n---');
  console.log('Process exited with code:', code, 'signal:', signal);

  if (responseCount < expectedResponses) {
    console.log('\n⚠️  Did not receive all expected responses');
    printResults();
  }

  process.exit(code || 0);
});

// Timeout after 10 seconds
setTimeout(() => {
  console.error('\n❌ Test timeout after 10 seconds');
  printResults();
  child.kill('SIGTERM');
  process.exit(1);
}, 10000);

function printResults() {
  console.log('\n=== TEST RESULTS ===');
  console.log('Bundle started:', results.started ? '✅' : '❌');
  console.log('Initialized:', results.initialized ? '✅' : '❌');
  console.log('Tools listed:', results.toolsListed ? '✅' : '❌');

  if (results.serverInfo) {
    console.log('\nServer Info:');
    console.log('  Name:', results.serverInfo.name);
    console.log('  Version:', results.serverInfo.version);
  }

  if (results.tools.length > 0) {
    console.log('\nAvailable Tools:');
    results.tools.forEach(tool => {
      console.log(`  - ${tool.name}: ${tool.description || 'No description'}`);
    });
  } else if (results.toolsListed) {
    console.log('\n⚠️  No tools found!');
  }

  if (results.errors.length > 0) {
    console.log('\nErrors:');
    results.errors.forEach(err => console.log('  -', err));
  }

  // Overall result
  const success = results.started && results.initialized && results.toolsListed && results.tools.length > 0;
  console.log('\n' + (success ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'));
}
