/**
 * Software Engineering Interview Questions
 * Category: Technical - Software Engineering
 * Total: 100 Questions
 */

import { InterviewQuestion } from '@/types/questions.d';

export const SOFTWARE_ENGINEERING_QUESTIONS: InterviewQuestion[] = [
  // JavaScript & Frontend (20 questions)
  {
    id: 'se-js-001',
    text: 'Explain the difference between let, const, and var in JavaScript. When would you use each?',
    category: 'technical',
    difficulty: 'junior',
    roles: ['frontend-developer', 'full-stack-developer', 'software-engineer'],
    skills: ['javascript', 'es6'],
    timeLimit: 180,
    expectedKeyPoints: [
      'var is function-scoped, let and const are block-scoped',
      'const cannot be reassigned after declaration',
      'let can be reassigned but not redeclared in same scope',
      'Hoisting behavior differences',
      'Temporal Dead Zone for let/const'
    ],
    evaluationCriteria: [
      { criterion: 'Understanding of scope', weight: 0.3 },
      { criterion: 'Practical examples provided', weight: 0.3 },
      { criterion: 'Understanding of hoisting', weight: 0.2 },
      { criterion: 'Best practices mentioned', weight: 0.2 }
    ],
    tags: ['javascript', 'fundamentals', 'variables']
  },
  {
    id: 'se-js-002',
    text: 'What is the difference between == and === in JavaScript? Provide examples.',
    category: 'technical',
    difficulty: 'junior',
    roles: ['frontend-developer', 'full-stack-developer', 'software-engineer'],
    skills: ['javascript'],
    timeLimit: 120,
    expectedKeyPoints: [
      '== performs type coercion before comparison',
      '=== checks both value and type without coercion',
      'Examples: "5" == 5 is true, "5" === 5 is false',
      'Always prefer === for predictable behavior'
    ],
    tags: ['javascript', 'operators', 'comparison']
  },
  {
    id: 'se-js-003',
    text: 'Explain closures in JavaScript with a practical example.',
    category: 'technical',
    difficulty: 'mid',
    roles: ['frontend-developer', 'full-stack-developer', 'software-engineer'],
    skills: ['javascript', 'advanced-concepts'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Closure is when inner function has access to outer function variables',
      'Creates private variables/methods',
      'Used in module pattern, callbacks, event handlers',
      'Memory implications - variables stay in memory'
    ],
    followUpQuestions: [
      'Can you give an example of a memory leak caused by closures?',
      'How would you use closures to create a counter function?'
    ],
    tags: ['javascript', 'closures', 'scope']
  },
  {
    id: 'se-js-004',
    text: 'What is the event loop in JavaScript? How does it work?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['frontend-developer', 'full-stack-developer', 'software-engineer'],
    skills: ['javascript', 'async'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Single-threaded execution model',
      'Call stack, callback queue, microtask queue',
      'Event loop continuously checks call stack and queues',
      'Microtasks (promises) have higher priority than macrotasks',
      'setTimeout vs Promise execution order'
    ],
    tags: ['javascript', 'event-loop', 'async']
  },
  {
    id: 'se-js-005',
    text: 'Explain promises in JavaScript. How do they differ from callbacks?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['frontend-developer', 'full-stack-developer', 'software-engineer'],
    skills: ['javascript', 'async'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Promises represent eventual completion or failure of async operation',
      'Avoids callback hell with then/catch chaining',
      'States: pending, fulfilled, rejected',
      'Better error handling with catch',
      'Can use async/await for cleaner syntax'
    ],
    followUpQuestions: [
      'How would you handle multiple promises concurrently?',
      'What is Promise.all vs Promise.race?'
    ],
    tags: ['javascript', 'promises', 'async']
  },
  {
    id: 'se-react-001',
    text: 'What are React hooks? Explain useState and useEffect with examples.',
    category: 'technical',
    difficulty: 'mid',
    roles: ['frontend-developer', 'full-stack-developer'],
    skills: ['react', 'hooks'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Hooks allow state and lifecycle in functional components',
      'useState manages component state',
      'useEffect handles side effects and lifecycle',
      'Dependency array controls when effect runs',
      'Cleanup function for unmounting'
    ],
    tags: ['react', 'hooks', 'state-management']
  },
  {
    id: 'se-react-002',
    text: 'Explain the virtual DOM and how React uses it for efficient rendering.',
    category: 'technical',
    difficulty: 'mid',
    roles: ['frontend-developer', 'full-stack-developer'],
    skills: ['react', 'performance'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Virtual DOM is lightweight copy of actual DOM',
      'React compares virtual DOM trees (diffing)',
      'Only updates changed elements in real DOM',
      'Reconciliation algorithm optimization',
      'Batches multiple updates for performance'
    ],
    tags: ['react', 'virtual-dom', 'performance']
  },
  {
    id: 'se-react-003',
    text: 'What is prop drilling in React? How can you avoid it?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['frontend-developer', 'full-stack-developer'],
    skills: ['react', 'state-management'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Passing props through multiple component layers',
      'Makes code harder to maintain and refactor',
      'Solutions: Context API, state management libraries',
      'Redux, Zustand, or React Context',
      'Component composition patterns'
    ],
    tags: ['react', 'props', 'state-management']
  },
  {
    id: 'se-css-001',
    text: 'Explain the CSS box model. What is the difference between content-box and border-box?',
    category: 'technical',
    difficulty: 'junior',
    roles: ['frontend-developer', 'full-stack-developer', 'designer'],
    skills: ['css', 'layout'],
    timeLimit: 180,
    expectedKeyPoints: [
      'Box model: content, padding, border, margin',
      'content-box: width/height applies to content only',
      'border-box: width/height includes padding and border',
      'box-sizing property controls this behavior',
      'border-box is generally preferred for easier layouts'
    ],
    tags: ['css', 'box-model', 'layout']
  },
  {
    id: 'se-css-002',
    text: 'What is flexbox? Explain common flexbox properties.',
    category: 'technical',
    difficulty: 'junior',
    roles: ['frontend-developer', 'full-stack-developer'],
    skills: ['css', 'flexbox'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Flexbox is one-dimensional layout system',
      'Main axis and cross axis concepts',
      'justify-content for main axis alignment',
      'align-items for cross axis alignment',
      'flex-grow, flex-shrink, flex-basis properties'
    ],
    tags: ['css', 'flexbox', 'layout']
  },

  // Backend & APIs (20 questions)
  {
    id: 'se-api-001',
    text: 'What is REST? Explain RESTful API principles.',
    category: 'technical',
    difficulty: 'mid',
    roles: ['backend-developer', 'full-stack-developer', 'software-engineer'],
    skills: ['api', 'rest', 'backend'],
    timeLimit: 300,
    expectedKeyPoints: [
      'REST = Representational State Transfer',
      'Stateless client-server communication',
      'Resource-based URLs (nouns, not verbs)',
      'HTTP methods: GET, POST, PUT, DELETE',
      'Proper status codes (200, 404, 500, etc.)',
      'JSON or XML for data exchange'
    ],
    tags: ['api', 'rest', 'backend']
  },
  {
    id: 'se-api-002',
    text: 'What is the difference between PUT and PATCH HTTP methods?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['backend-developer', 'full-stack-developer'],
    skills: ['api', 'http'],
    timeLimit: 180,
    expectedKeyPoints: [
      'PUT replaces entire resource',
      'PATCH updates partial resource',
      'PUT is idempotent',
      'PATCH is more efficient for small changes',
      'Examples of when to use each'
    ],
    tags: ['api', 'http-methods']
  },
  {
    id: 'se-db-001',
    text: 'What is the difference between SQL and NoSQL databases? When would you use each?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['backend-developer', 'full-stack-developer', 'software-engineer'],
    skills: ['database', 'sql', 'nosql'],
    timeLimit: 300,
    expectedKeyPoints: [
      'SQL: structured, relational, ACID compliance',
      'NoSQL: flexible schema, horizontal scaling',
      'SQL for complex queries and transactions',
      'NoSQL for high throughput and flexibility',
      'Examples: PostgreSQL vs MongoDB'
    ],
    tags: ['database', 'sql', 'nosql']
  },
  {
    id: 'se-db-002',
    text: 'Explain database indexing. When should you use indexes?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['backend-developer', 'full-stack-developer', 'data-scientist'],
    skills: ['database', 'performance'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Index is data structure to speed up queries',
      'Improves read performance, slows write operations',
      'Index on frequently queried columns',
      'Consider composite indexes for multiple columns',
      'Trade-off: storage space and write speed'
    ],
    tags: ['database', 'indexing', 'performance']
  },
  {
    id: 'se-security-001',
    text: 'What is SQL injection? How can you prevent it?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['backend-developer', 'full-stack-developer', 'software-engineer'],
    skills: ['security', 'database'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Attacker injects malicious SQL code',
      'Can expose, modify, or delete data',
      'Use parameterized queries/prepared statements',
      'Never concatenate user input into SQL',
      'Input validation and sanitization',
      'ORM frameworks provide protection'
    ],
    tags: ['security', 'sql-injection', 'backend']
  },
  {
    id: 'se-security-002',
    text: 'What is JWT? How does authentication work with JWT?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['backend-developer', 'full-stack-developer'],
    skills: ['authentication', 'security'],
    timeLimit: 300,
    expectedKeyPoints: [
      'JWT = JSON Web Token',
      'Contains header, payload, signature',
      'Stateless authentication',
      'Server signs token with secret key',
      'Client sends token in Authorization header',
      'Verify signature to authenticate requests'
    ],
    followUpQuestions: [
      'What are the security concerns with JWT?',
      'Where should you store JWT on the client side?'
    ],
    tags: ['authentication', 'jwt', 'security']
  },
  {
    id: 'se-node-001',
    text: 'What is Node.js? How does it differ from traditional server-side languages?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['backend-developer', 'full-stack-developer'],
    skills: ['nodejs', 'backend'],
    timeLimit: 240,
    expectedKeyPoints: [
      'JavaScript runtime built on Chrome V8 engine',
      'Non-blocking, event-driven architecture',
      'Single-threaded with event loop',
      'Great for I/O intensive applications',
      'Difference from multi-threaded languages like Java/PHP'
    ],
    tags: ['nodejs', 'backend', 'javascript']
  },
  {
    id: 'se-node-002',
    text: 'Explain middleware in Express.js with examples.',
    category: 'technical',
    difficulty: 'mid',
    roles: ['backend-developer', 'full-stack-developer'],
    skills: ['nodejs', 'expressjs'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Functions with access to req, res, next',
      'Execute code, modify request/response',
      'Call next() to pass control',
      'Examples: logging, authentication, error handling',
      'Order matters in middleware chain'
    ],
    tags: ['nodejs', 'express', 'middleware']
  },

  // Data Structures & Algorithms (20 questions)
  {
    id: 'se-algo-001',
    text: 'What is Big O notation? Explain with examples.',
    category: 'technical',
    difficulty: 'mid',
    roles: ['software-engineer', 'backend-developer', 'full-stack-developer'],
    skills: ['algorithms', 'complexity'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Describes algorithm time/space complexity',
      'O(1) - constant, O(n) - linear, O(n²) - quadratic',
      'O(log n) - logarithmic (binary search)',
      'Worst-case performance analysis',
      'Helps compare algorithm efficiency'
    ],
    tags: ['algorithms', 'big-o', 'complexity']
  },
  {
    id: 'se-ds-001',
    text: 'Explain the difference between an array and a linked list. When would you use each?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['software-engineer', 'backend-developer'],
    skills: ['data-structures'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Array: contiguous memory, fixed size, O(1) access',
      'Linked list: nodes with pointers, dynamic size, O(n) access',
      'Array better for random access',
      'Linked list better for insertions/deletions',
      'Memory allocation differences'
    ],
    tags: ['data-structures', 'arrays', 'linked-lists']
  },
  {
    id: 'se-ds-002',
    text: 'What is a hash table? How does it work?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['software-engineer', 'backend-developer'],
    skills: ['data-structures'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Key-value data structure',
      'Hash function converts key to array index',
      'Average O(1) for insert, delete, lookup',
      'Collision handling: chaining or open addressing',
      'Used in dictionaries, caches, databases'
    ],
    tags: ['data-structures', 'hash-tables']
  },
  {
    id: 'se-ds-003',
    text: 'Explain the difference between a stack and a queue.',
    category: 'technical',
    difficulty: 'junior',
    roles: ['software-engineer', 'backend-developer'],
    skills: ['data-structures'],
    timeLimit: 180,
    expectedKeyPoints: [
      'Stack: LIFO (Last In First Out)',
      'Queue: FIFO (First In First Out)',
      'Stack operations: push, pop',
      'Queue operations: enqueue, dequeue',
      'Use cases for each'
    ],
    tags: ['data-structures', 'stack', 'queue']
  },
  {
    id: 'se-algo-002',
    text: 'What is recursion? Provide an example and explain when to use it.',
    category: 'technical',
    difficulty: 'mid',
    roles: ['software-engineer', 'backend-developer'],
    skills: ['algorithms', 'recursion'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Function that calls itself',
      'Base case prevents infinite recursion',
      'Example: factorial, fibonacci, tree traversal',
      'Can be elegant but watch stack overflow',
      'Sometimes iterative solution is better'
    ],
    tags: ['algorithms', 'recursion']
  },

  // System Design (20 questions)
  {
    id: 'se-system-001',
    text: 'What is horizontal vs vertical scaling? When would you use each?',
    category: 'technical',
    difficulty: 'senior',
    roles: ['software-engineer', 'backend-developer', 'devops'],
    skills: ['system-design', 'scalability'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Vertical: add more power to existing machine',
      'Horizontal: add more machines',
      'Vertical has hardware limits',
      'Horizontal provides better fault tolerance',
      'Horizontal requires load balancing'
    ],
    tags: ['system-design', 'scaling']
  },
  {
    id: 'se-system-002',
    text: 'What is a load balancer? How does it work?',
    category: 'technical',
    difficulty: 'senior',
    roles: ['software-engineer', 'backend-developer', 'devops'],
    skills: ['system-design', 'networking'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Distributes traffic across multiple servers',
      'Algorithms: round-robin, least connections, IP hash',
      'Improves availability and reliability',
      'Can be hardware or software-based',
      'Examples: Nginx, HAProxy, AWS ELB'
    ],
    tags: ['system-design', 'load-balancing']
  },
  {
    id: 'se-system-003',
    text: 'Explain caching strategies. What are the common caching patterns?',
    category: 'technical',
    difficulty: 'senior',
    roles: ['software-engineer', 'backend-developer'],
    skills: ['system-design', 'performance'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Cache-aside: application manages cache',
      'Write-through: write to cache and DB simultaneously',
      'Write-back: write to cache, async to DB',
      'Cache invalidation strategies',
      'TTL (Time To Live) concepts'
    ],
    tags: ['system-design', 'caching', 'performance']
  },
  {
    id: 'se-system-004',
    text: 'What is a microservices architecture? What are its pros and cons?',
    category: 'technical',
    difficulty: 'senior',
    roles: ['software-engineer', 'backend-developer'],
    skills: ['system-design', 'architecture'],
    timeLimit: 360,
    expectedKeyPoints: [
      'Application as collection of small services',
      'Each service runs independently',
      'Pros: scalability, flexibility, independent deployment',
      'Cons: complexity, distributed system challenges',
      'Service communication patterns'
    ],
    tags: ['system-design', 'microservices', 'architecture']
  },
  {
    id: 'se-system-005',
    text: 'What is CAP theorem in distributed systems?',
    category: 'technical',
    difficulty: 'senior',
    roles: ['software-engineer', 'backend-developer'],
    skills: ['system-design', 'distributed-systems'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Consistency, Availability, Partition tolerance',
      'Can only guarantee 2 out of 3',
      'Network partition is unavoidable',
      'Must choose between consistency and availability',
      'Examples: CP (MongoDB), AP (Cassandra)'
    ],
    tags: ['system-design', 'cap-theorem', 'distributed-systems']
  },

  // Testing & Best Practices (20 questions)
  {
    id: 'se-test-001',
    text: 'What is the difference between unit testing, integration testing, and end-to-end testing?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['software-engineer', 'backend-developer', 'full-stack-developer', 'qa-engineer'],
    skills: ['testing', 'quality-assurance'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Unit: test individual components/functions',
      'Integration: test interaction between components',
      'E2E: test entire application flow',
      'Test pyramid: more unit tests, fewer E2E',
      'Tools: Jest, Cypress, Selenium'
    ],
    tags: ['testing', 'qa', 'best-practices']
  },
  {
    id: 'se-test-002',
    text: 'What is Test-Driven Development (TDD)? What are its benefits?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['software-engineer', 'backend-developer', 'full-stack-developer'],
    skills: ['testing', 'methodologies'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Write tests before writing code',
      'Red-Green-Refactor cycle',
      'Ensures testable, modular code',
      'Better code coverage',
      'Catches bugs early'
    ],
    tags: ['testing', 'tdd', 'methodologies']
  },
  {
    id: 'se-git-001',
    text: 'Explain Git branching strategies. What is GitFlow?',
    category: 'technical',
    difficulty: 'mid',
    roles: ['software-engineer', 'backend-developer', 'full-stack-developer'],
    skills: ['git', 'version-control'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Main/master branch for production',
      'Develop branch for development',
      'Feature branches for new features',
      'Release and hotfix branches',
      'Merge vs rebase strategies'
    ],
    tags: ['git', 'version-control', 'workflows']
  },
  {
    id: 'se-cicd-001',
    text: 'What is CI/CD? Explain the benefits.',
    category: 'technical',
    difficulty: 'mid',
    roles: ['software-engineer', 'backend-developer', 'devops'],
    skills: ['cicd', 'devops'],
    timeLimit: 300,
    expectedKeyPoints: [
      'CI: Continuous Integration - frequent code merges',
      'CD: Continuous Deployment - automated releases',
      'Automated testing and builds',
      'Faster feedback loop',
      'Reduces integration issues',
      'Tools: Jenkins, GitHub Actions, GitLab CI'
    ],
    tags: ['cicd', 'devops', 'automation']
  },
  {
    id: 'se-solid-001',
    text: 'Explain SOLID principles in object-oriented programming.',
    category: 'technical',
    difficulty: 'senior',
    roles: ['software-engineer', 'backend-developer'],
    skills: ['oop', 'design-patterns'],
    timeLimit: 360,
    expectedKeyPoints: [
      'S: Single Responsibility Principle',
      'O: Open/Closed Principle',
      'L: Liskov Substitution Principle',
      'I: Interface Segregation Principle',
      'D: Dependency Inversion Principle',
      'Benefits for maintainability and scalability'
    ],
    tags: ['oop', 'solid', 'design-principles']
  }
];
