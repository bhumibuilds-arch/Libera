import { NextRequest, NextResponse } from 'next/server';
import { LendingService } from '@/modules/lending/LendingService';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const result = await LendingService.returnBook(params.id);
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
