import { NextRequest, NextResponse } from 'next/server';
import { LegacyMonolithService } from '@/legacy/LegacyMonolithService';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { operation, params = {} } = body;

    // Instantiate legacy monolith with current db state
    const books = db.getBooks();
    const members = db.getMembers();
    const loans = db.getLoans();

    const monolith = new LegacyMonolithService(
      books as any,
      members as any,
      loans as any
    );

    let receipt;
    switch (operation) {
      case 'issueBook':
        receipt = monolith.issueBook(params.memberId, params.bookId, params.durationDays);
        break;

      case 'returnBook':
        receipt = monolith.returnBook(params.loanId);
        break;

      case 'addBook':
        receipt = monolith.addBook(params.book);
        break;

      case 'registerMember':
        receipt = monolith.registerMember(params.member);
        break;

      default:
        return NextResponse.json({ success: false, error: `Unknown monolithic operation: ${operation}` }, { status: 400 });
    }

    db.logInvocation({
      module: 'LendingModule',
      operation: `[MONOLITH_BASELINE] ${receipt.operation}`,
      executionMode: 'local',
      transport: 'IN_PROCESS',
      durationMs: receipt.durationMs,
      status: 'SUCCESS',
      details: receipt.architecturalCouplingWarning || 'Monolith in-process execution',
      payload: receipt.data,
    });

    return NextResponse.json({
      success: true,
      receipt,
      comparison: {
        architecture: 'Monolithic In-Process Heap',
        coupling: 'Tightly coupled - zero interface boundary',
        independentDeployment: false,
        resilience: 'Single point of failure: uncaught error in catalog crashes lending',
        remoteExecutionSupported: false,
      }
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
      architecturalCouplingError: true,
    }, { status: 400 });
  }
}
