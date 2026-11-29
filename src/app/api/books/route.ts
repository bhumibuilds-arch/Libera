import { NextRequest, NextResponse } from 'next/server';
import { BookService } from '@/modules/books/BookService';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';
    const category = searchParams.get('category') || undefined;

    const books = await BookService.searchBooks(query, category);
    return NextResponse.json({ success: true, books });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.title || !body.author || !body.isbn) {
      return NextResponse.json({ success: false, error: 'Title, Author, and ISBN are required.' }, { status: 400 });
    }

    const newBook = await BookService.addBook(body);
    return NextResponse.json({ success: true, book: newBook }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
