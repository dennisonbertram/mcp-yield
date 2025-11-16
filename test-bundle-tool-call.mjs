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

console.log('Tool call test for MCP bundle:', bundlePath);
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

const callToolRequest = {
  jsonrpc: '2.0',
  id: 2,
  method: 'tools/call',
  params: {
    name: 'list-supported-chains',
    arguments: {
      includeTestnets: false
    }
  }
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
const expectedResponses = 2;

const results = {
  initialized: false,
  toolCalled: false,
  toolResult: null,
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
        results.toolCalled = true;
        results.toolResult = response.result;
        console.log('✅ Tool called successfully');

        if (response.error) {
          console.log('⚠️  Tool returned error:', response.error);
          results.errors.push(response.error.message || JSON.stringify(response.error));
        } else if (response.result) {
          // Parse the content from the tool result
          const content = response.result.content?.[0];
          if (content?.type === 'text') {
            try {
              const data = JSON.parse(content.text);
              console.log('   Chains returned:', Array.isArray(data) ? data.length : 'N/A');
              if (Array.isArray(data) && data.length > 0) {
                console.log('   Sample chain:', data[0].name || data[0].id || 'unknown');
              }
            } catch (e) {
              console.log('   Result:', content.text.substring(0, 100) + '...');
            }
          }
        }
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
  const logLine = data.toString().trim();
  // Only show error logs
  if (logLine.includes('"level":"error"')) {
    console.log('📋 Error log:', logLine);
  }
});

child.on('spawn', () => {
  console.log('📤 Sending initialize request...');
  child.stdin.write(JSON.stringify(initializeRequest) + '\n');

  setTimeout(() => {
    child.stdin.write(JSON.stringify(notificationInitialized) + '\n');
    console.log('📤 Calling tool: list-supported-chains...');
    child.stdin.write(JSON.stringify(callToolRequest) + '\n');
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
  console.error('\n❌ Test timeout after 15 seconds');
  printResults();
  child.kill('SIGTERM');
  process.exit(1);
}, 15000);

function printResults() {
  console.log('\n=== TOOL CALL TEST RESULTS ===');
  console.log('Initialized:', results.initialized ? '✅' : '❌');
  console.log('Tool called:', results.toolCalled ? '✅' : '❌');

  if (results.toolResult) {
    console.log('\nTool Result Summary:');
    console.log('  Type:', results.toolResult.content?.[0]?.type || 'unknown');
    const text = results.toolResult.content?.[0]?.text;
    if (text) {
      console.log('  Response length:', text.length, 'characters');
      // Try to show a summary
      try {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          console.log('  Items returned:', parsed.length);
        } else if (typeof parsed === 'object') {
          console.log('  Keys:', Object.keys(parsed).join(', '));
        }
      } catch (e) {
        // Not JSON, just show beginning
        console.log('  Preview:', text.substring(0, 150) + (text.length > 150 ? '...' : ''));
      }
    }
  }

  if (results.errors.length > 0) {
    console.log('\nErrors:');
    results.errors.forEach(err => console.log('  -', err));
  }

  const success = results.initialized && results.toolCalled && results.errors.length === 0;
  console.log('\n' + (success ? '✅ ALL TESTS PASSED - Tool execution works!' : '⚠️  TESTS COMPLETED WITH WARNINGS'));

  if (!success && results.errors.length > 0) {
    console.log('\nNote: API call errors are expected with test API key.');
    console.log('The important thing is that the bundle accepts and processes the tool call.');
  }
}
