const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'libera-store.json');

const INITIAL_BOOKS = [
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

const INITIAL_MEMBERS = [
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

const INITIAL_LOANS = [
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
    fineAmount: 8.0,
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
    fineAmount: 11.0,
    finePaid: false,
    bookTitle: 'Introduction to Algorithms (CLRS)',
    memberName: 'Alex Rivera'
  }
];

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const seedData = {
  books: INITIAL_BOOKS,
  members: INITIAL_MEMBERS,
  loans: INITIAL_LOANS,
  logs: [],
  config: {
    executionMode: 'remote',
    graftHost: 'ws://localhost:8080/ws',
    gatewayPort: 8080,
    httpPort: 8081,
    projectKey: process.env.GC_PROJECT_KEY || '',
    dailyFineRate: 1.0,
    maxDefaultDurationDays: 14
  }
};

fs.writeFileSync(DB_FILE, JSON.stringify(seedData, null, 2), 'utf-8');
console.log('Database successfully seeded to', DB_FILE);
