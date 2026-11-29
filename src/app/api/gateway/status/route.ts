import { NextResponse } from 'next/server';
import { GraftClient } from '@/graft/GraftClient';

export async function GET() {
  try {
    const status = await GraftClient.checkGatewayStatus();
    return NextResponse.json({ success: true, status });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
