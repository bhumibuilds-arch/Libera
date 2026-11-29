import fs from 'fs';
import path from 'path';

export interface BookRecord {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  publishedYear: number;
  shelfLocation: string;
  coverColor: string;
}

export interface MemberRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  membershipType: 'Student' | 'Faculty' | 'Standard' | 'Premium';
  status: 'Active' | 'Suspended' | 'Expired';
  registeredAt: string;
  maxBooksAllowed: number;
  department?: string;
}

export interface LoanRecord {
  id: string;
  bookId: string;
  memberId: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt?: string | null;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE';
  fineAmount: number;
  finePaid: boolean;
  bookTitle?: string;
  memberName?: string;
}

export interface InvocationLog {
  id: string;
  timestamp: string;
  operation: string;
  module: 'BookModule' | 'MemberModule' | 'LendingModule' | 'System';
  executionMode: 'local' | 'remote';
  transport: 'IN_PROCESS' | 'GRAFTCODE_HYPERTUBE_RPC';
  durationMs: number;
  status: 'SUCCESS' | 'ERROR';
  details?: string;
  payload?: any;
}

export interface SystemConfig {
  executionMode: 'local' | 'remote';
  graftHost: string;
  gatewayPort: number;
  httpPort: number;
  projectKey: string;
  dailyFineRate: number;
  maxDefaultDurationDays: number;
}

export interface DatabaseSchema {
  books: BookRecord[];
  members: MemberRecord[];
  loans: LoanRecord[];
  logs: InvocationLog[];
  config: SystemConfig;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'libera-store.json');

const INITIAL_BOOKS: BookRecord[] = [
  {
    id: 'book-101',
    isbn: '978-0132350884',
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    author: 'Robert C. Martin',
    category: 'Software Engineering',
    totalCopies: 4,
    availableCopies: 3,
    publishedYear: 2008,
    shelfLocation: 'A-12-04',
    coverColor: 'from-blue-600 to-indigo-800'
  },
  {
    id: 'book-102',
    isbn: '978-0201633610',
    title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
    author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
    category: 'Architecture',
    totalCopies: 5,
    availableCopies: 4,
    publishedYear: 1994,
    shelfLocation: 'A-14-02',
    coverColor: 'from-indigo-600 to-purple-800'
  },
  {
    id: 'book-103',
    isbn: '978-1491950357',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    category: 'Distributed Systems',
    totalCopies: 6,
    availableCopies: 4,
    publishedYear: 2017,
    shelfLocation: 'B-03-11',
    coverColor: 'from-emerald-600 to-teal-800'
  },
  {
    id: 'book-104',
    isbn: '978-1449373320',
    title: 'Designing Distributed Systems',
    author: 'Brendan Burns',
    category: 'Cloud Architecture',
    totalCopies: 3,
    availableCopies: 2,
    publishedYear: 2018,
    shelfLocation: 'B-04-09',
    coverColor: 'from-cyan-600 to-blue-800'
  },
  {
    id: 'book-105',
    isbn: '978-0262033848',
    title: 'Introduction to Algorithms (CLRS)',
    author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein',
    category: 'Computer Science',
    totalCopies: 8,
    availableCopies: 7,
    publishedYear: 2009,
    shelfLocation: 'C-01-01',
    coverColor: 'from-amber-600 to-orange-800'
  },
  {
    id: 'book-106',
    isbn: '978-0134494166',
    title: 'Clean Architecture: A Craftsman\'s Guide',
    author: 'Robert C. Martin',
    category: 'Software Engineering',
    totalCopies: 4,
    availableCopies: 4,
    publishedYear: 2017,
    shelfLocation: 'A-12-05',
    coverColor: 'from-violet-600 to-purple-900'
  },
  {
    id: 'book-107',
    isbn: '978-0596007126',
    title: 'Head First Design Patterns',
    author: 'Eric Freeman, Elisabeth Robson',
    category: 'Architecture',
    totalCopies: 3,
    availableCopies: 3,
    publishedYear: 2020,
    shelfLocation: 'A-15-08',
    coverColor: 'from-rose-600 to-pink-800'
  },
  {
    id: 'book-108',
    isbn: '978-0321125217',
    title: 'Domain-Driven Design: Tackling Complexity in Software',
    author: 'Eric Evans',
    category: 'Enterprise Architecture',
    totalCopies: 5,
    availableCopies: 5,
    publishedYear: 2003,
    shelfLocation: 'B-02-14',
    coverColor: 'from-slate-700 to-slate-900'
  }
];

const INITIAL_MEMBERS: MemberRecord[] = [
  {
    id: 'mem-1001',
    name: 'Dr. Sarah Connor',
    email: 'sarah.connor@university.edu',
    phone: '+1-555-0192',
    membershipType: 'Faculty',
    status: 'Active',
    registeredAt: '2024-01-15T09:00:00.000Z',
    maxBooksAllowed: 10,
    department: 'Computer Science & AI'
  },
  {
    id: 'mem-1002',
    name: 'Alex Rivera',
    email: 'arivera@student.edu',
    phone: '+1-555-0143',
    membershipType: 'Student',
    status: 'Active',
    registeredAt: '2024-02-10T11:30:00.000Z',
    maxBooksAllowed: 4,
    department: 'Software Systems'
  },
  {
    id: 'mem-1003',
    name: 'Elena Rostova',
    email: 'elena.rostova@lab.gov',
    phone: '+1-555-0188',
    membershipType: 'Premium',
    status: 'Active',
    registeredAt: '2024-03-01T14:15:00.000Z',
    maxBooksAllowed: 8,
    department: 'Distributed Systems Institute'
  },
  {
    id: 'mem-1004',
    name: 'Marcus Vance',
    email: 'mvance@grad.edu',
    phone: '+1-555-0167',
    membershipType: 'Student',
    status: 'Active',
    registeredAt: '2024-04-12T08:45:00.000Z',
    maxBooksAllowed: 4,
    department: 'Cybernetics'
  },
  {
    id: 'mem-1005',
    name: 'Prof. David K. Miller',
    email: 'dmiller@university.edu',
    phone: '+1-555-0129',
    membershipType: 'Faculty',
    status: 'Active',
    registeredAt: '2023-11-20T16:00:00.000Z',
    maxBooksAllowed: 10,
    department: 'Theoretical Mathematics'
  }
];

// 2 Active loans and 2 Overdue loans with calculated fines
const INITIAL_LOANS: LoanRecord[] = [
  {
    id: 'loan-201',
    bookId: 'book-101',
    memberId: 'mem-1002',
    borrowedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    returnedAt: null,
    status: 'ACTIVE',
    fineAmount: 0,
    finePaid: false,
    bookTitle: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    memberName: 'Alex Rivera'
  },
  {
    id: 'loan-202',
    bookId: 'book-103',
    memberId: 'mem-1001',
    borrowedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
    returnedAt: null,
    status: 'ACTIVE',
    fineAmount: 0,
    finePaid: false,
    bookTitle: 'Designing Data-Intensive Applications',
    memberName: 'Dr. Sarah Connor'
  },
  {
    id: 'loan-203',
    bookId: 'book-104',
    memberId: 'mem-1004',
    borrowedAt: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    returnedAt: null,
    status: 'OVERDUE',
    fineAmount: 8.0, // 8 days overdue * $1.00/day
    finePaid: false,
    bookTitle: 'Designing Distributed Systems',
    memberName: 'Marcus Vance'
  },
  {
    id: 'loan-204',
    bookId: 'book-105',
    memberId: 'mem-1002',
    borrowedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
    returnedAt: null,
    status: 'OVERDUE',
    fineAmount: 11.0, // 11 days overdue * $1.00/day
    finePaid: false,
    bookTitle: 'Introduction to Algorithms (CLRS)',
    memberName: 'Alex Rivera'
  }
];

export class Database {
  private static instance: Database;
  private data: DatabaseSchema;

  private constructor() {
    this.data = this.load();
  }

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  private load(): DatabaseSchema {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        return {
          books: parsed.books || INITIAL_BOOKS,
          members: parsed.members || INITIAL_MEMBERS,
          loans: parsed.loans || INITIAL_LOANS,
          logs: parsed.logs || [],
          config: parsed.config || this.getDefaultConfig(),
        };
      }
    } catch (err) {
      console.warn('Failed to read database file, initializing defaults:', err);
    }

    const initialData: DatabaseSchema = {
      books: INITIAL_BOOKS,
      members: INITIAL_MEMBERS,
      loans: INITIAL_LOANS,
      logs: [],
      config: this.getDefaultConfig(),
    };
    this.saveData(initialData);
    return initialData;
  }

  private getDefaultConfig(): SystemConfig {
    return {
      executionMode: (process.env.EXECUTION_MODE as 'local' | 'remote') || 'remote',
      graftHost: process.env.GRAFT_HOST || 'ws://localhost:8080/ws',
      gatewayPort: parseInt(process.env.GRAFT_GATEWAY_PORT || '8080', 10),
      httpPort: parseInt(process.env.GRAFT_HTTP_PORT || '8081', 10),
      projectKey: process.env.GC_PROJECT_KEY || '',
      dailyFineRate: 1.0,
      maxDefaultDurationDays: 14,
    };
  }

  private saveData(data: DatabaseSchema): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write database file:', err);
    }
  }

  public persist(): void {
    this.saveData(this.data);
  }

  // --- Books ---
  public getBooks(): BookRecord[] {
    return this.data.books;
  }

  public getBook(id: string): BookRecord | null {
    return this.data.books.find(b => b.id === id) || null;
  }

  public saveBook(book: BookRecord): void {
    const idx = this.data.books.findIndex(b => b.id === book.id);
    if (idx >= 0) {
      this.data.books[idx] = book;
    } else {
      this.data.books.push(book);
    }
    this.persist();
  }

  // --- Members ---
  public getMembers(): MemberRecord[] {
    return this.data.members;
  }

  public getMember(id: string): MemberRecord | null {
    return this.data.members.find(m => m.id === id) || null;
  }

  public saveMember(member: MemberRecord): void {
    const idx = this.data.members.findIndex(m => m.id === member.id);
    if (idx >= 0) {
      this.data.members[idx] = member;
    } else {
      this.data.members.push(member);
    }
    this.persist();
  }

  // --- Loans ---
  public getLoans(): LoanRecord[] {
    // Dynamic refresh of overdue status based on current date
    const now = new Date();
    this.data.loans.forEach(loan => {
      if (loan.status === 'ACTIVE' || loan.status === 'OVERDUE') {
        const due = new Date(loan.dueDate);
        if (now > due) {
          const diffDays = Math.ceil((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
          loan.status = 'OVERDUE';
          loan.fineAmount = diffDays * this.data.config.dailyFineRate;
        }
      }
    });
    return this.data.loans;
  }

  public getLoan(id: string): LoanRecord | null {
    return this.getLoans().find(l => l.id === id) || null;
  }

  public saveLoan(loan: LoanRecord): void {
    const idx = this.data.loans.findIndex(l => l.id === loan.id);
    if (idx >= 0) {
      this.data.loans[idx] = loan;
    } else {
      this.data.loans.push(loan);
    }
    this.persist();
  }

  // --- Invocation Logs ---
  public logInvocation(log: Omit<InvocationLog, 'id' | 'timestamp'>): InvocationLog {
    const entry: InvocationLog = {
      ...log,
      id: `log-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      timestamp: new Date().toISOString(),
    };
    this.data.logs.unshift(entry);
    if (this.data.logs.length > 200) {
      this.data.logs = this.data.logs.slice(0, 200);
    }
    this.persist();
    return entry;
  }

  public getLogs(): InvocationLog[] {
    return this.data.logs;
  }

  public clearLogs(): void {
    this.data.logs = [];
    this.persist();
  }

  // --- Config ---
  public getConfig(): SystemConfig {
    return this.data.config;
  }

  public updateConfig(updates: Partial<SystemConfig>): SystemConfig {
    this.data.config = { ...this.data.config, ...updates };
    this.persist();
    return this.data.config;
  }

  public resetToDefaults(): void {
    this.data = {
      books: JSON.parse(JSON.stringify(INITIAL_BOOKS)),
      members: JSON.parse(JSON.stringify(INITIAL_MEMBERS)),
      loans: JSON.parse(JSON.stringify(INITIAL_LOANS)),
      logs: [],
      config: this.getDefaultConfig(),
    };
    this.persist();
  }
}

export const db = Database.getInstance();
