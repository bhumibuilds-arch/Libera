import { NextRequest, NextResponse } from 'next/server';
import { LendingService } from '@/modules/lending/LendingService';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('filter'); // 'active' | 'overdue' | 'all'

    let loans;
    if (filter === 'active') {
      loans = await LendingService.getActiveLoans();
    } else if (filter === 'overdue') {
      loans = await LendingService.getOverdueLoans();
    } else {
      loans = await LendingService.getLendingHistory();
    }

    return NextResponse.json({ success: true, loans });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.memberId || !body.bookId) {
      return NextResponse.json({ success: false, error: 'Member ID and Book ID are required.' }, { status: 400 });
    }

    const result = await LendingService.issueBook({
      memberId: body.memberId,
      bookId: body.bookId,
      durationDays: body.durationDays ? Number(body.durationDays) : undefined,
    });

    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
