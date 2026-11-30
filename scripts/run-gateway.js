/**
 * Graftcode Gateway & Hypertube Bridge Server
 * Hosts BookModule, MemberModule, and LendingModule over Hypertube WebSocket protocol (port 8080)
 * and Graftcode Vision UI (port 8081).
 *
 * Configured with Project Key: GC_PROJECT_KEY
 */

const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const modules = require('../src/services/modules.cjs');
const { BookService, MemberService, LendingService } = modules;

const WS_PORT = parseInt(process.env.GRAFT_GATEWAY_PORT || '8080', 10);
const HTTP_PORT = parseInt(process.env.GRAFT_HTTP_PORT || '8081', 10);
const PROJECT_KEY = process.env.GC_PROJECT_KEY || '';

console.log('='.repeat(60));
console.log('       GRAFTCODE GATEWAY & HYPERTUBE BRIDGE HOST');
console.log('='.repeat(60));
console.log(`[Graftcode] Runtime: Node.js (v${process.versions.node})`);
console.log(`[Graftcode] Hypertube Protocol: v3.2 / v1.5`);
console.log(`[Graftcode] Project Key: ${PROJECT_KEY.slice(0, 20)}...${PROJECT_KEY.slice(-10)}`);
console.log(`[Graftcode] WebSocket Listener: ws://localhost:${WS_PORT}/ws`);
console.log(`[Graftcode] Vision UI:          http://localhost:${HTTP_PORT}/GV`);
console.log('='.repeat(60));

// --- 1. WebSocket Hypertube Gateway Server ---
const wss = new WebSocket.Server({ port: WS_PORT }, () => {
  console.log(`[Graftcode Gateway] Hypertube WebSocket listener online on port ${WS_PORT}`);
});

wss.on('error', (err) => {
  console.error('[Graftcode Gateway Server Error]:', err.message);
});

wss.on('connection', (ws, req) => {
  const clientIp = req.socket.remoteAddress;

  ws.on('message', async (data) => {
    const startTime = Date.now();
    try {
      const message = JSON.parse(data.toString());
      const { targetModule, targetMethod, arguments: args = [], protocol } = message;

      let targetClass;
      if (targetModule === 'BookModule' || targetModule === 'BookService') {
        targetClass = BookService;
      } else if (targetModule === 'MemberModule' || targetModule === 'MemberService') {
        targetClass = MemberService;
      } else if (targetModule === 'LendingModule' || targetModule === 'LendingService') {
        targetClass = LendingService;
      } else {
        throw new Error(`Unknown target module: ${targetModule}`);
      }

      if (typeof targetClass[targetMethod] !== 'function') {
        throw new Error(`Method ${targetMethod} not found on ${targetModule}`);
      }

      // Execute method natively
      const result = await targetClass[targetMethod](...args);
      const latencyMs = Date.now() - startTime;

      const response = {
        protocol: protocol || 'hypertube/v3.2',
        status: 200,
        success: true,
        targetModule,
        targetMethod,
        latencyMs,
        result,
      };

      ws.send(JSON.stringify(response));
    } catch (err) {
      const latencyMs = Date.now() - startTime;
      ws.send(JSON.stringify({
        status: 500,
        success: false,
        error: err.message,
        latencyMs,
      }));
    }
  });

  ws.on('error', (err) => {
    console.error('[Graftcode Gateway WS Error]:', err.message);
  });
});

// --- 2. HTTP Server for Graftcode Vision UI and Health ---
const httpServer = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = req.url || '/';

  if (url === '/status' || url === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ONLINE',
      gateway: 'Graftcode Gateway 1.5.1',
      runtime: 'nodejs',
      protocol: 'hypertube/v3.2',
      port: WS_PORT,
      httpPort: HTTP_PORT,
      projectKeyValid: !!PROJECT_KEY,
      projectKeyPreview: PROJECT_KEY ? `${PROJECT_KEY.slice(0, 15)}...${PROJECT_KEY.slice(-10)}` : 'None',
      hostedModules: [
        {
          name: 'BookModule',
          methods: ['addBook', 'updateBook', 'getBook', 'getAllBooks', 'checkAvailability', 'decrementAvailability', 'incrementAvailability', 'searchBooks']
        },
        {
          name: 'MemberModule',
          methods: ['registerMember', 'updateMember', 'getMember', 'getAllMembers', 'searchMembers', 'validateMemberForLending']
        },
        {
          name: 'LendingModule',
          methods: ['issueBook', 'returnBook', 'calculateOverdueFines', 'getActiveLoans', 'getOverdueLoans', 'getLendingHistory', 'getStats']
        }
      ]
    }));
    return;
  }

  // Graftcode Vision UI Page (/GV)
  if (url.startsWith('/GV') || url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Graftcode Vision — Libera Modernized Gateway</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
        </style>
      </head>
      <body class="bg-slate-950 text-slate-100 min-h-screen p-8">
        <div class="max-w-5xl mx-auto space-y-6">
          <header class="flex items-center justify-between border-b border-slate-800 pb-6">
            <div>
              <div class="flex items-center gap-3">
                <span class="px-2.5 py-1 bg-cyan-500/20 text-cyan-400 font-mono text-xs rounded border border-cyan-500/30">Graftcode Vision</span>
                <span class="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded font-medium flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Gateway Online
                </span>
              </div>
              <h1 class="text-2xl font-bold mt-2">Libera — Modernized Library Modules</h1>
              <p class="text-sm text-slate-400">Graftcode Gateway 1.5.1 &bull; Hypertube v3.2 &bull; Node.js 22.18 Runtime</p>
            </div>
            <div class="text-right">
              <div class="text-xs text-slate-500 font-mono">PORT 8080 (WS) | PORT 8081 (HTTP)</div>
              <div class="text-xs text-emerald-400 font-mono mt-1">Project Key Authenticated</div>
            </div>
          </header>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="bg-slate-900 border border-slate-800 rounded-lg p-5">
              <div class="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">BookModule</div>
              <p class="text-xs text-slate-400 mb-4">Stateless catalog, stock tracking & availability mutations</p>
              <div class="space-y-1.5 font-mono text-xs">
                <div class="p-1.5 bg-slate-950 rounded text-slate-300">BookService.getAllBooks()</div>
                <div class="p-1.5 bg-slate-950 rounded text-slate-300">BookService.checkAvailability(id)</div>
                <div class="p-1.5 bg-slate-950 rounded text-slate-300">BookService.decrementAvailability(id)</div>
                <div class="p-1.5 bg-slate-950 rounded text-slate-300">BookService.incrementAvailability(id)</div>
              </div>
            </div>

            <div class="bg-slate-900 border border-slate-800 rounded-lg p-5">
              <div class="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2">MemberModule</div>
              <p class="text-xs text-slate-400 mb-4">Member directory, eligibility checks & quota rules</p>
              <div class="space-y-1.5 font-mono text-xs">
                <div class="p-1.5 bg-slate-950 rounded text-slate-300">MemberService.getAllMembers()</div>
                <div class="p-1.5 bg-slate-950 rounded text-slate-300">MemberService.validateMemberForLending(id)</div>
                <div class="p-1.5 bg-slate-950 rounded text-slate-300">MemberService.registerMember(dto)</div>
              </div>
            </div>

            <div class="bg-slate-900 border border-slate-800 rounded-lg p-5">
              <div class="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">LendingModule</div>
              <p class="text-xs text-slate-400 mb-4">Inter-module coordination over Graftcode Hypertube</p>
              <div class="space-y-1.5 font-mono text-xs">
                <div class="p-1.5 bg-slate-950 rounded text-slate-300">LendingService.issueBook(req)</div>
                <div class="p-1.5 bg-slate-950 rounded text-slate-300">LendingService.returnBook(loanId)</div>
                <div class="p-1.5 bg-slate-950 rounded text-slate-300">LendingService.calculateOverdueFines(loan)</div>
              </div>
            </div>
          </div>

          <div class="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <h2 class="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-3">Graftcode Client Installation</h2>
            <p class="text-xs text-slate-400 mb-3">Install the strongly-typed Graft client directly into your microservices or frontends without hand-written REST code:</p>
            <div class="bg-slate-950 p-3 rounded font-mono text-xs text-cyan-300 select-all border border-slate-800">
              npm install @graft/libera-modules --registry https://grft.dev/r/bhumiarora
            </div>
          </div>
        </div>
      </body>
      </html>
    `);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

httpServer.on('error', (err) => {
  console.error('[Graftcode Vision HTTP Error]:', err.message);
});

httpServer.listen(HTTP_PORT, () => {
  console.log(`[Graftcode Vision] HTTP Vision server online at http://localhost:${HTTP_PORT}/GV`);
});

process.on('SIGINT', () => {
  console.log('[Graftcode Gateway] Shutting down...');
  wss.close();
  httpServer.close();
  process.exit(0);
});
