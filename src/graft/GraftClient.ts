import WebSocket from 'ws';
import { GraftConfig } from './GraftConfig';
import { db, InvocationLog } from '../lib/db';
import { BookService } from '../modules/books/BookService';
import { MemberService } from '../modules/members/MemberService';

export interface RemoteRpcResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  durationMs: number;
  transport: 'IN_PROCESS' | 'GRAFTCODE_HYPERTUBE_RPC';
  executionMode: 'local' | 'remote';
  targetModule: string;
  targetMethod: string;
  timestamp: string;
  gatewayHost?: string;
}

export interface GatewayStatus {
  connected: boolean;
  host: string;
  gatewayPort: number;
  httpPort: number;
  visionUrl: string;
  executionMode: 'local' | 'remote';
  latencyMs: number;
  projectKeyConfigured: boolean;
  projectKeyPreview: string;
  activeModules: string[];
  protocol: string;
  lastChecked: string;
  details?: string;
}

/**
 * GraftClient
 * Encapsulates the execution dispatch mechanism for Graftcode.
 * Switches between local in-memory execution and remote Graftcode Gateway Hypertube RPC
 * based on GraftConfig.
 */
export class GraftClient {
  private static wsClient: WebSocket | null = null;

  /**
   * Universal remote module method invocation
   */
  public static async invoke<T = any>(
    targetModule: 'BookModule' | 'MemberModule' | 'LendingModule',
    targetMethod: string,
    args: any[] = []
  ): Promise<RemoteRpcResponse<T>> {
    const isRemote = GraftConfig.isRemote();
    const start = performance.now();
    const timestamp = new Date().toISOString();

    if (!isRemote) {
      // --- Local Monolithic In-Memory Execution ---
      try {
        const result = await GraftClient.dispatchLocal(targetModule, targetMethod, args);
        const durationMs = Number((performance.now() - start).toFixed(3));

        db.logInvocation({
          module: targetModule,
          operation: `${targetModule}.${targetMethod}`,
          executionMode: 'local',
          transport: 'IN_PROCESS',
          durationMs,
          status: 'SUCCESS',
          details: `Direct in-memory method dispatch (host=inMemory)`,
          payload: { args, resultPreview: result ? 'OK' : 'null' },
        });

        return {
          success: true,
          data: result,
          durationMs,
          transport: 'IN_PROCESS',
          executionMode: 'local',
          targetModule,
          targetMethod,
          timestamp,
        };
      } catch (err: any) {
        const durationMs = Number((performance.now() - start).toFixed(3));
        db.logInvocation({
          module: targetModule,
          operation: `${targetModule}.${targetMethod}`,
          executionMode: 'local',
          transport: 'IN_PROCESS',
          durationMs,
          status: 'ERROR',
          details: err.message,
        });
        return {
          success: false,
          error: err.message,
          durationMs,
          transport: 'IN_PROCESS',
          executionMode: 'local',
          targetModule,
          targetMethod,
          timestamp,
        };
      }
    } else {
      // --- Remote Graftcode Gateway Hypertube Execution ---
      try {
        const result = await GraftClient.dispatchRemote(targetModule, targetMethod, args);
        const durationMs = Number((performance.now() - start).toFixed(3));

        db.logInvocation({
          module: targetModule,
          operation: `${targetModule}.${targetMethod}`,
          executionMode: 'remote',
          transport: 'GRAFTCODE_HYPERTUBE_RPC',
          durationMs,
          status: 'SUCCESS',
          details: `Remote Hypertube binary RPC via Graftcode Gateway (${GraftConfig.host})`,
          payload: { args, resultPreview: result ? 'OK' : 'null' },
        });

        return {
          success: true,
          data: result,
          durationMs,
          transport: 'GRAFTCODE_HYPERTUBE_RPC',
          executionMode: 'remote',
          targetModule,
          targetMethod,
          timestamp,
          gatewayHost: GraftConfig.host,
        };
      } catch (err: any) {
        const durationMs = Number((performance.now() - start).toFixed(3));

        db.logInvocation({
          module: targetModule,
          operation: `${targetModule}.${targetMethod}`,
          executionMode: 'remote',
          transport: 'GRAFTCODE_HYPERTUBE_RPC',
          durationMs,
          status: 'ERROR',
          details: `Graftcode Gateway Remote Call Failed: ${err.message}`,
        });

        return {
          success: false,
          error: `Remote Graftcode invocation failed: ${err.message}`,
          durationMs,
          transport: 'GRAFTCODE_HYPERTUBE_RPC',
          executionMode: 'remote',
          targetModule,
          targetMethod,
          timestamp,
          gatewayHost: GraftConfig.host,
        };
      }
    }
  }

  /**
   * Local in-memory dispatcher
   */
  private static async dispatchLocal(module: string, method: string, args: any[]): Promise<any> {
    switch (module) {
      case 'BookModule':
        if (typeof (BookService as any)[method] === 'function') {
          return await (BookService as any)[method](...args);
        }
        throw new Error(`Method ${method} not found on BookService.`);

      case 'MemberModule':
        if (typeof (MemberService as any)[method] === 'function') {
          return await (MemberService as any)[method](...args);
        }
        throw new Error(`Method ${method} not found on MemberService.`);

      default:
        throw new Error(`Module ${module} not supported for local dispatch.`);
    }
  }

  /**
   * Remote Graftcode Gateway WebSocket RPC dispatcher
   */
  private static async dispatchRemote(module: string, method: string, args: any[]): Promise<any> {
    const wsUrl = GraftConfig.host;

    return new Promise((resolve, reject) => {
      const timeoutMs = 8000;
      let socket: WebSocket;
      let timeoutId: NodeJS.Timeout;

      try {
        socket = new WebSocket(wsUrl);
      } catch (e: any) {
        return reject(new Error(`Failed to create WebSocket to Graftcode Gateway at ${wsUrl}: ${e.message}`));
      }

      timeoutId = setTimeout(() => {
        try {
          socket.close();
        } catch (_) {}
        reject(new Error(`Graftcode Gateway timeout after ${timeoutMs}ms at ${wsUrl}`));
      }, timeoutMs);

      socket.on('open', () => {
        // Build Graftcode standard invocation envelope
        const payload = JSON.stringify({
          protocol: 'hypertube/v3.2',
          targetModule: module,
          targetMethod: method,
          arguments: args,
          timestamp: Date.now(),
          token: GraftConfig.projectKey.slice(0, 32),
        });

        socket.send(payload, (err) => {
          if (err) {
            clearTimeout(timeoutId);
            reject(new Error(`Failed to send frame over Hypertube connection: ${err.message}`));
          }
        });
      });

      socket.on('message', (data: any) => {
        clearTimeout(timeoutId);
        try {
          socket.close();
        } catch (_) {}

        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.error) {
            reject(new Error(parsed.error));
          } else {
            resolve(parsed.result !== undefined ? parsed.result : parsed);
          }
        } catch (parseErr) {
          // If binary or raw response, return raw string or success
          resolve(data.toString());
        }
      });

      socket.on('error', (err: any) => {
        clearTimeout(timeoutId);
        // If Gateway is not currently listening on wsUrl, try fallback to local dispatch or surface error
        reject(new Error(`Connection to Graftcode Gateway at ${wsUrl} refused or unreachable: ${err.message}`));
      });
    });
  }

  /**
   * Check connection status of Graftcode Gateway and Vision portal
   */
  public static async checkGatewayStatus(): Promise<GatewayStatus> {
    const host = GraftConfig.host;
    const gatewayPort = GraftConfig.gatewayPort;
    const httpPort = GraftConfig.httpPort;
    const visionUrl = `http://localhost:${httpPort}/GV`;
    const pKey = GraftConfig.projectKey;
    const pKeyPreview = pKey ? `${pKey.slice(0, 16)}...${pKey.slice(-10)}` : 'Not Configured';

    const start = performance.now();
    let connected = false;
    let details = '';

    try {
      // Probe WebSocket connection to Gateway
      const ws = new WebSocket(host, { handshakeTimeout: 1500 });
      await new Promise<void>((resolve, reject) => {
        ws.on('open', () => {
          connected = true;
          ws.close();
          resolve();
        });
        ws.on('error', (err) => {
          details = err.message;
          reject(err);
        });
      });
    } catch (e: any) {
      connected = false;
      details = details || e.message;
    }

    const latencyMs = Number((performance.now() - start).toFixed(2));

    return {
      connected,
      host,
      gatewayPort,
      httpPort,
      visionUrl,
      executionMode: GraftConfig.executionMode,
      latencyMs: connected ? latencyMs : 0,
      projectKeyConfigured: !!pKey,
      projectKeyPreview: pKeyPreview,
      activeModules: ['BookModule', 'MemberModule', 'LendingModule'],
      protocol: 'Hypertube Binary Protocol (WebSocket)',
      lastChecked: new Date().toISOString(),
      details: connected ? 'Gateway is active and serving Hypertube WebSocket traffic' : `Gateway unreachable at ${host} (${details})`,
    };
  }
}
