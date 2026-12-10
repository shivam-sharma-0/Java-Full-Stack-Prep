export interface ModuleDef {
  slug: string;
  title: string;
  desc: string;
  lessons: string[];
}

export interface LessonMeta {
  title: string;
  desc: string;
  level: string;
}

export const MODULES: ModuleDef[] = [
  {
    slug: 'get-the-call',
    title: 'Get the Call',
    desc: 'HR calls first and decides if the interview happens. Notice period, CTC, why you are leaving, and the stories that make HR say yes.',
    lessons: ['01'],
  },
  {
    slug: 'core-java',
    title: 'Core Java',
    desc: 'OOP, Strings and memory, Java 8 streams, how HashMap works inside, threads that do not step on each other, and design patterns.',
    lessons: ['02', '03', '04', '05', '06', '07'],
  },
  {
    slug: 'databases',
    title: 'Databases and SQL',
    desc: 'Joins, indexes, window functions and transactions, plus the queries every interviewer asks you to write on the spot.',
    lessons: ['08'],
  },
  {
    slug: 'spring',
    title: 'Spring Boot',
    desc: 'Beans and dependency injection, JPA and Hibernate, REST APIs, and security with JWT, the way real services use them.',
    lessons: ['09', '10', '11', '12'],
  },
  {
    slug: 'distributed',
    title: 'Distributed Systems',
    desc: 'Microservices, Kafka, Redis caching, system design basics, and Spring AI with RAG.',
    lessons: ['13', '14', '15', '16', '17'],
  },
  {
    slug: 'devops-frontend',
    title: 'DevOps and Frontend',
    desc: 'Docker, Kubernetes, Git and Linux for shipping, and the React a full stack developer is expected to know.',
    lessons: ['18', '19'],
  },
  {
    slug: 'practice',
    title: 'Practice',
    desc: 'Tricky questions you know but still get wrong, 115 coding problems, and the DSA patterns behind them.',
    lessons: ['20', '21', '22'],
  },
  {
    slug: 'interview-day',
    title: 'Interview Day',
    desc: 'Explain your project with confidence, then rehearse the whole flow with two full mock interviews.',
    lessons: ['23', '24'],
  },
];

export const LESSON_META: Record<string, LessonMeta> = {
  '01': { title: 'HR and Behavioural', desc: 'The HR call that decides if you get the interview: notice period, CTC, why you are leaving, and STAR stories.', level: 'Essential' },
  '02': { title: 'Core Java', desc: 'OOP, String and immutability, static and final, exceptions, JVM memory and garbage collection.', level: 'Foundation' },
  '03': { title: 'Java 8 Features', desc: 'Lambdas, functional interfaces, streams, collectors, Optional and the new Date and Time API.', level: 'Foundation' },
  '04': { title: 'Java 8 to 25', desc: 'Which feature came in which version, and the problem each one solved.', level: 'Foundation' },
  '05': { title: 'Collections', desc: 'List, Set and Map, how HashMap works inside, ConcurrentHashMap, and which collection to use when.', level: 'Foundation' },
  '06': { title: 'Multithreading', desc: 'Threads, locks, volatile, thread pools and CompletableFuture, and how they fail under load.', level: 'Intermediate' },
  '07': { title: 'SOLID and Patterns', desc: 'SOLID principles, Singleton, Factory, Builder, Strategy and Proxy, and how Spring uses them.', level: 'Intermediate' },
  '08': { title: 'SQL and Database', desc: 'Joins, indexes, window functions, ACID and isolation, and the queries every interview asks for.', level: 'Core' },
  '09': { title: 'Spring Core and Boot', desc: 'IoC and dependency injection, beans, auto-configuration, AOP, @Transactional and @Async.', level: 'Core' },
  '10': { title: 'JPA and Hibernate', desc: 'Entities and relationships, lazy and eager loading, the N+1 problem, dirty checking and locking.', level: 'Core' },
  '11': { title: 'REST API', desc: 'REST rules, HTTP methods and status codes, idempotency, versioning, and calling other services.', level: 'Core' },
  '12': { title: 'Security and JWT', desc: 'The Spring Security filter chain, the JWT flow, refresh tokens, CORS, CSRF and password storage.', level: 'Core' },
  '13': { title: 'Microservices', desc: 'Gateway, service discovery, circuit breakers, Saga and the outbox pattern.', level: 'Advanced' },
  '14': { title: 'Kafka', desc: 'Topics, partitions, offsets and consumer groups, delivery guarantees and request-reply.', level: 'Advanced' },
  '15': { title: 'Redis and Caching', desc: 'Redis data types, caching patterns, distributed locks, rate limiting and WebSockets.', level: 'Advanced' },
  '16': { title: 'System Design', desc: 'Scaling, load balancing, caching, CAP and consistency, and how to approach a design round.', level: 'Advanced' },
  '17': { title: 'Spring AI and RAG', desc: 'Calling LLMs from Spring Boot, embeddings, vector stores, RAG and function calling.', level: 'Advanced' },
  '18': { title: 'Docker, Kubernetes and Git', desc: 'Images and containers, Kubernetes basics, CI/CD, Git workflows and Linux commands.', level: 'Tools' },
  '19': { title: 'React', desc: 'Hooks, state and re-renders, useEffect, Context, React Query and performance.', level: 'Frontend' },
  '20': { title: 'Tricky Questions', desc: '130 questions you know but still get wrong, from String immutability to @Transactional.', level: 'Practice' },
  '21': { title: 'Coding Problems', desc: '115 problems with the patterns behind them: strings, arrays, streams, linked lists and predict the output.', level: 'Practice' },
  '22': { title: 'DSA Patterns', desc: 'Linked lists, trees, graphs, topological sort, dynamic programming, greedy and backtracking.', level: 'Practice' },
  '23': { title: 'Project Walkthrough', desc: 'How to explain your project: the architecture, the request flow, and the deep-dive questions.', level: 'Essential' },
  '24': { title: 'Mock Interviews', desc: 'Two full mock interviews, technical and HR, to rehearse the real flow.', level: 'Essential' },
};
