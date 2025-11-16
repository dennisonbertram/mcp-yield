#!/bin/bash
# Test script for the bundled MCP server

export STAKEKIT_API_KEY=test_key

(
# Initialize
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{"roots":{"listChanged":true},"sampling":{}},"clientInfo":{"name":"test-client","version":"1.0.0"}}}'

# List tools
echo '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'

# List resources
echo '{"jsonrpc":"2.0","id":3,"method":"resources/list","params":{}}'

# List prompts
echo '{"jsonrpc":"2.0","id":4,"method":"prompts/list","params":{}}'
) | node dist/yield-mcp.bundle.cjs 2>&1
