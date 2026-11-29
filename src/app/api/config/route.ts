import { NextRequest, NextResponse } from 'next/server';
import { GraftConfig } from '@/graft/GraftConfig';
import { db } from '@/lib/db';

export async function GET() {
  return NextResponse.json({
    success: true,
    config: {
      executionMode: GraftConfig.executionMode,
      host: GraftConfig.host,
      stateless: GraftConfig.stateless,
      projectKeyConfigured: !!GraftConfig.projectKey,
      gatewayPort: GraftConfig.gatewayPort,
      httpPort: GraftConfig.httpPort,
      topologyString: GraftConfig.getTopologyString(),
    }
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body.executionMode && (body.executionMode === 'local' || body.executionMode === 'remote')) {
      GraftConfig.setExecutionMode(body.executionMode);
      db.updateConfig({ executionMode: body.executionMode });

      db.logInvocation({
        module: 'System',
        operation: 'GraftConfig.setExecutionMode',
        executionMode: body.executionMode,
        transport: body.executionMode === 'remote' ? 'GRAFTCODE_HYPERTUBE_RPC' : 'IN_PROCESS',
        durationMs: 0.5,
        status: 'SUCCESS',
        details: `Switched execution topology to ${body.executionMode.toUpperCase()} (Topology: ${GraftConfig.getTopologyString()})`,
      });

      return NextResponse.json({
        success: true,
        message: `Execution mode successfully switched to ${body.executionMode}`,
        config: {
          executionMode: GraftConfig.executionMode,
          host: GraftConfig.host,
          topologyString: GraftConfig.getTopologyString(),
        }
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid execution mode. Must be "local" or "remote".' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
