import { NextRequest, NextResponse } from 'next/server';
import { LendingService } from '@/modules/lending/LendingService';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const loan = await LendingService.payFine(params.id);
    return NextResponse.json({ success: true, loan });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
