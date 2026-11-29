import { NextResponse } from 'next/server';
import { LendingService } from '@/modules/lending/LendingService';
import { db } from '@/lib/db';
import { GraftConfig } from '@/graft/GraftConfig';
import { GraftClient } from '@/graft/GraftClient';

export async function GET() {
  try {
    const stats = await LendingService.getStats();
    const books = db.getBooks();
    const members = db.getMembers();
    const gatewayStatus = await GraftClient.checkGatewayStatus();

    const totalCopies = books.reduce((acc, b) => acc + b.totalCopies, 0);
    const availableCopies = books.reduce((acc, b) => acc + b.availableCopies, 0);

    return NextResponse.json({
      success: true,
      stats: {
        ...stats,
        totalBookTitles: books.length,
        totalBookCopies: totalCopies,
        availableBookCopies: availableCopies,
        totalMembers: members.length,
        activeMembers: members.filter(m => m.status === 'Active').length,
        executionMode: GraftConfig.executionMode,
        gatewayConnected: gatewayStatus.connected,
        gatewayHost: GraftConfig.host,
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
