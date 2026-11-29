import { db, BookRecord } from '../../lib/db';

export interface CreateBookDTO {
  isbn: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  availableCopies?: number;
  publishedYear: number;
  shelfLocation: string;
  coverColor?: string;
}

export interface BookAvailabilityDTO {
  bookId: string;
  isAvailable: boolean;
  availableCopies: number;
  totalCopies: number;
}

/**
 * BookService — Modernized Book Module
 * Exposes plain stateless static methods conforming to Graftcode architecture.
 * Public methods ARE the contract. No REST/HTTP wrappers required.
 */
export class BookService {
  /**
   * Add a new book to the library catalog
   */
  public static async addBook(bookData: CreateBookDTO): Promise<BookRecord> {
    const id = `book-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const coverColors = [
      'from-blue-600 to-indigo-800',
      'from-indigo-600 to-purple-800',
      'from-emerald-600 to-teal-800',
      'from-cyan-600 to-blue-800',
      'from-amber-600 to-orange-800',
      'from-violet-600 to-purple-900',
      'from-rose-600 to-pink-800'
    ];
    const newBook: BookRecord = {
      id,
      isbn: bookData.isbn.trim(),
      title: bookData.title.trim(),
      author: bookData.author.trim(),
      category: bookData.category.trim() || 'General',
      totalCopies: Number(bookData.totalCopies),
      availableCopies: bookData.availableCopies !== undefined ? Number(bookData.availableCopies) : Number(bookData.totalCopies),
      publishedYear: Number(bookData.publishedYear) || new Date().getFullYear(),
      shelfLocation: bookData.shelfLocation.trim() || 'General Stacks',
      coverColor: bookData.coverColor || coverColors[Math.floor(Math.random() * coverColors.length)],
    };

    db.saveBook(newBook);
    return newBook;
  }

  /**
   * Update book metadata
   */
  public static async updateBook(id: string, updates: Partial<BookRecord>): Promise<BookRecord> {
    const existing = db.getBook(id);
    if (!existing) {
      throw new Error(`Book with ID "${id}" was not found.`);
    }

    const updated: BookRecord = {
      ...existing,
      ...updates,
      id: existing.id, // Immutable ID
    };

    // Ensure available copies don't exceed total copies
    if (updated.availableCopies > updated.totalCopies) {
      updated.availableCopies = updated.totalCopies;
    }

    db.saveBook(updated);
    return updated;
  }

  /**
   * Retrieve a book by its identifier
   */
  public static async getBook(id: string): Promise<BookRecord | null> {
    return db.getBook(id);
  }

  /**
   * Search books with text query and optional category filter
   */
  public static async searchBooks(query: string = '', category?: string): Promise<BookRecord[]> {
    const q = query.toLowerCase().trim();
    const books = db.getBooks();

    return books.filter(b => {
      const matchQuery = !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q);
      const matchCat = !category || category === 'All' || b.category.toLowerCase() === category.toLowerCase();
      return matchQuery && matchCat;
    });
  }

  /**
   * Retrieve all books
   */
  public static async getAllBooks(): Promise<BookRecord[]> {
    return db.getBooks();
  }

  /**
   * Check book availability remotely or locally
   */
  public static async checkAvailability(bookId: string): Promise<BookAvailabilityDTO> {
    const book = db.getBook(bookId);
    if (!book) {
      throw new Error(`Book with ID "${bookId}" was not found.`);
    }

    return {
      bookId: book.id,
      isAvailable: book.availableCopies > 0,
      availableCopies: book.availableCopies,
      totalCopies: book.totalCopies,
    };
  }

  /**
   * Decrement available copies when a book is issued
   */
  public static async decrementAvailability(bookId: string): Promise<BookRecord> {
    const book = db.getBook(bookId);
    if (!book) {
      throw new Error(`Book with ID "${bookId}" was not found.`);
    }
    if (book.availableCopies <= 0) {
      throw new Error(`Cannot issue book "${book.title}" — 0 available copies remaining.`);
    }

    book.availableCopies -= 1;
    db.saveBook(book);
    return book;
  }

  /**
   * Increment available copies when a book is returned
   */
  public static async incrementAvailability(bookId: string): Promise<BookRecord> {
    const book = db.getBook(bookId);
    if (!book) {
      throw new Error(`Book with ID "${bookId}" was not found.`);
    }

    book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
    db.saveBook(book);
    return book;
  }
}
