/**
 * GraftConfig — Official Graftcode Runtime Configuration
 * Controls execution topology: In-Process Monolith vs Remote Graftcode Gateway (Hypertube RPC)
 * Allows switching topologies by changing configuration with ZERO changes to business logic.
 */

export interface IGraftConfig {
  host: string;
  executionMode: 'local' | 'remote';
  stateless: boolean;
  projectKey: string;
  gatewayPort: number;
  httpPort: number;
  serviceName: string;
}

export class GraftConfig {
  public static host: string = process.env.GRAFT_HOST || 'ws://localhost:8080/ws';
  public static executionMode: 'local' | 'remote' = (process.env.EXECUTION_MODE as 'local' | 'remote') || 'remote';
  public static stateless: boolean = true;
  public static projectKey: string = process.env.GC_PROJECT_KEY || '';
  public static gatewayPort: number = parseInt(process.env.GRAFT_GATEWAY_PORT || '8080', 10);
  public static httpPort: number = parseInt(process.env.GRAFT_HTTP_PORT || '8081', 10);
  public static serviceName: string = '@graft/libera-modules';

  /**
   * Switch execution mode dynamically at runtime
   */
  public static setExecutionMode(mode: 'local' | 'remote'): void {
    GraftConfig.executionMode = mode;
    if (mode === 'local') {
      GraftConfig.host = 'inMemory';
    } else {
      GraftConfig.host = `ws://localhost:${GraftConfig.gatewayPort}/ws`;
    }
  }

  public static isRemote(): boolean {
    return GraftConfig.executionMode === 'remote' && GraftConfig.host !== 'inMemory';
  }

  public static getTopologyString(): string {
    if (GraftConfig.isRemote()) {
      return `name=${GraftConfig.serviceName};modules=libera-modules;runtime=nodejs;host=${GraftConfig.host}`;
    }
    return `name=${GraftConfig.serviceName};modules=src/modules/index.js;runtime=nodejs;host=inMemory`;
  }
}
