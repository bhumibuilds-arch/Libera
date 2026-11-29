import { NextRequest, NextResponse } from 'next/server';
import { BookService } from '@/modules/books/BookService';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const book = await BookService.getBook(params.id);
    if (!book) {
      return NextResponse.json({ success: false, error: 'Book not found' }, { status: 404 });
    }
    const availability = await BookService.checkAvailability(params.id);
    return NextResponse.json({ success: true, book, availability });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const updated = await BookService.updateBook(params.id, body);
    return NextResponse.json({ success: true, book: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
