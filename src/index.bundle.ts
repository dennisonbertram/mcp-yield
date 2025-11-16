// src/index.bundle.ts
// Bundle entry point - creates a single-file executable MCP server
// This file manually imports and registers all tools, resources, and prompts

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { performance } from 'node:perf_hooks';
import { Logger, logger } from './utils/logger.js';
import './config.js';

// Import registration functions
import { registerYieldTools } from './tools/yields.js';
import { registerChainTools } from './tools/chains.js';
import { registerResources } from './resources/index.js';
import { registerPrompts } from './prompts/index.js';

// Create server with metadata
const server = new McpServer({
  name: 'mcp-yield',
  version: '1.0.0'
});

// Register all tools
registerYieldTools(server);
registerChainTools(server);

// Register all resources
registerResources(server);

// Register all prompts
registerPrompts(server);

// Create transport and connect
const transport = new StdioServerTransport();

const start = async () => {
  const requestLogger = logger.child({ transport: 'stdio', requestId: Logger.createRequestId() });
  const startTime = performance.now();
  try {
    await server.connect(transport);
    requestLogger.info('MCP yield server started (stdio transport).', {
      durationMs: Math.round(performance.now() - startTime)
    });
  } catch (error) {
    requestLogger.error('Failed to start MCP yield server', {
      error: (error as Error).message
    });
    process.exitCode = 1;
  }
};

const shutdown = async (signal: string) => {
  const shutdownLogger = logger.child({ signal, transport: 'stdio', requestId: Logger.createRequestId() });
  shutdownLogger.info('Received shutdown signal');
  try {
    await transport.close();
    await server.close();
    shutdownLogger.info('Stdio transport closed successfully');
  } catch (error) {
    shutdownLogger.error('Error during shutdown', { error: (error as Error).message });
  } finally {
    process.exit(0);
  }
};

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

// Add global error handlers
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection', {
    reason: reason instanceof Error ? reason.message : String(reason)
  });
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', {
    error: error.message,
    stack: error.stack
  });
  process.exit(1);
});

// Start the server (wrap in async IIFE for CommonJS compatibility)
(async () => {
  await start();
})().catch((error) => {
  logger.error('Fatal error during startup', {
    error: error instanceof Error ? error.message : String(error)
  });
  process.exit(1);
});
