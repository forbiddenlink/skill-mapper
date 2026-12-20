import { Node, Edge } from 'reactflow';

export type SkillStatus = 'locked' | 'available' | 'in-progress' | 'mastered' | 'decayed';
export type SkillTier = 'foundation' | 'frontend-2' | 'backend-data' | 'ai-engineer' | 'systems';

/** Tiers in progression order, with their display names. */
export const SKILL_TIERS: { id: SkillTier; label: string }[] = [
    { id: 'foundation', label: 'Foundation' },
    { id: 'frontend-2', label: 'Frontend' },
    { id: 'backend-data', label: 'Backend + data' },
    { id: 'ai-engineer', label: 'AI engineer' },
    { id: 'systems', label: 'Systems' },
];

export const TIER_LABELS = Object.fromEntries(
    SKILL_TIERS.map((t) => [t.id, t.label])
) as Record<SkillTier, string>;
export type SkillCategory = 'frontend' | 'backend' | 'devops' | 'cs' | 'ml' | 'data';

export interface SkillQuiz {
    question: string;
    options: string[];
    correctIndex: number;
    /** Shown after the learner answers, to teach why the answer is right. */
    explanation?: string;
}

export interface SkillData {
    id: string;
    title: string;
    description: string;
    tier: SkillTier;
    category: SkillCategory;
    status: SkillStatus;
    prerequisites: string[]; // List of Skill IDs required
    xpReward: number;
    lastPracticedAt?: number;
    resources: {
        label: string;
        url: string;
        type: 'video' | 'article' | 'course' | 'paper' | 'lab';
    }[];
    quiz?: SkillQuiz[];
}

// React Flow Node structure
export type SkillNode = Node<SkillData>;

const RAW_SKILLS: Omit<SkillNode, 'position'>[] = [
    // --- TIER 1: FOUNDATION ---
    {
        id: 'web-standards',
        type: 'skill',
        data: {
            id: 'web-standards',
            title: 'Web Standards',
            description: 'Semantic HTML5, Accessibility (ARIA), and SEO basics. The bedrock of the web.',
            tier: 'foundation',
            category: 'frontend',
            status: 'available',
            prerequisites: [],
            xpReward: 100,
            resources: [
                { label: 'MDN Web Docs', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML', type: 'article' },
                { label: 'Web.dev Accessibility', url: 'https://web.dev/learn/accessibility/', type: 'course' },
                { label: 'web.dev Learn HTML', url: 'https://web.dev/learn/html/', type: 'course' }
            ],
            quiz: [
                {
                    question: "What tag is used for the main heading of a page?",
                    options: ["<header>", "<h1>", "<title>", "<head>"],
                    correctIndex: 1
                },
                {
                    question: "Which attribute provides alternative text for images?",
                    options: ["src", "title", "alt", "href"],
                    correctIndex: 2
                },
                {
                    question: "Why is a <nav> element preferable to a <div class=\"nav\"> for site navigation?",
                    options: ["It exposes the navigation landmark to assistive technology", "It loads faster than a div in browsers", "It applies a default horizontal menu layout", "It is required for search engines to crawl links"],
                    correctIndex: 0,
                    explanation: "Semantic elements like <nav> carry built-in meaning that screen readers use as a landmark, whereas a div has no meaning."
                },
                {
                    question: "When should you add an ARIA attribute to an element?",
                    options: ["On every element, to improve accessibility scores", "Only when no native HTML element provides the needed semantics", "Instead of writing any semantic HTML at all", "Only on elements that are styled with CSS"],
                    correctIndex: 1,
                    explanation: "The first rule of ARIA is to use native HTML semantics when possible and add ARIA only to fill gaps."
                },
                {
                    question: "Which choice best helps a search engine understand a page's topic and appears in search results?",
                    options: ["A unique, descriptive <title> element in the <head>", "A <title> repeated identically on every page", "Keywords hidden in white text on a white background", "A very long <h1> containing every keyword"],
                    correctIndex: 0,
                    explanation: "A unique descriptive title tells both users and crawlers what the page is about and is commonly shown as the result headline."
                }
            ]
        },
    },
    {
        id: 'git-ops',
        type: 'skill',
        data: {
            id: 'git-ops',
            title: 'GitOps Basics',
            description: 'Version control, GitHub Flow, and Pull Requests.',
            tier: 'foundation',
            category: 'devops',
            status: 'available',
            prerequisites: [],
            xpReward: 100,
            resources: [
                { label: 'Git SCM Book', url: 'https://git-scm.com/book/en/v2', type: 'article' },
                { label: 'GitHub Skills', url: 'https://skills.github.com/', type: 'course' },
                { label: 'GitHub Flow (GitHub Docs)', url: 'https://docs.github.com/en/get-started/using-github/github-flow', type: 'article' }
            ],
            quiz: [
                {
                    question: "What command creates a new branch and switches to it?",
                    options: ["git checkout -b feature", "git branch feature", "git switch feature", "git new feature"],
                    correctIndex: 0
                },
                {
                    question: "What is the folder name where Git stores project history?",
                    options: [".github", ".history", ".git", "git_data"],
                    correctIndex: 2
                },
                {
                    question: "In GitHub Flow, what is the main purpose of opening a pull request?",
                    options: ["To discuss and review changes before merging them into main", "To permanently delete the feature branch", "To download the repository to a local machine", "To rewrite the commit history of main"],
                    correctIndex: 0,
                    explanation: "A pull request proposes changes from a branch and gives collaborators a place to review and discuss before merging."
                },
                {
                    question: "What does `git commit` do?",
                    options: ["Uploads local commits to the remote repository", "Records the staged changes as a new snapshot in local history", "Merges another branch into the current one", "Downloads new changes from the remote"],
                    correctIndex: 1,
                    explanation: "Commit saves the staged snapshot to the local repository; pushing is a separate step that sends it to a remote."
                },
                {
                    question: "In GitHub Flow, what should the main branch always be?",
                    options: ["Empty until a release is planned", "A place for experimental unfinished work", "Deployable and containing reviewed, working code", "Locked so nobody can ever merge into it"],
                    correctIndex: 2,
                    explanation: "GitHub Flow treats main as always deployable, with all work done on short-lived branches and merged after review."
                }
            ]
        },
    },
    {
        id: 'es-next',
        type: 'skill',
        data: {
            id: 'es-next',
            title: 'JavaScript ESNext',
            description: 'Modern JS: Async/Await, Modules, DOM Manipulation, and functional patterns.',
            tier: 'foundation',
            category: 'cs',
            status: 'locked',
            prerequisites: ['web-standards'],
            xpReward: 150,
            resources: [
                { label: 'JavaScript.info', url: 'https://javascript.info/', type: 'course' },
                { label: 'You Don\'t Know JS', url: 'https://github.com/getify/You-Dont-Know-JS', type: 'article' },
                { label: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', type: 'article' }
            ],
            quiz: [
                {
                    question: "What keyword pauses the execution of an async function?",
                    options: ["stop", "await", "yield", "pause"],
                    correctIndex: 1
                },
                {
                    question: "Which method creates a new array by applying a function to every element?",
                    options: ["filter()", "reduce()", "map()", "forEach()"],
                    correctIndex: 2
                },
                {
                    question: "What does an async function always return?",
                    options: ["A Promise", "The raw value from its return statement", "A callback function", "An array of results"],
                    correctIndex: 0,
                    explanation: "An async function wraps its return value in a Promise, so callers use await or .then to get the result."
                },
                {
                    question: "What is the key difference between `const` and `var` for a variable declaration?",
                    options: ["const variables can be reassigned, var cannot", "const is block-scoped and cannot be reassigned, while var is function-scoped", "They behave identically in modern JavaScript", "const only works inside modules"],
                    correctIndex: 1,
                    explanation: "const is block-scoped and prevents rebinding, whereas var is function-scoped and can be reassigned and redeclared."
                },
                {
                    question: "What does the ES module statement `export default` allow another file to do?",
                    options: ["Import the exported value under any local name without braces", "Run the file automatically on page load", "Access every private variable in the module", "Replace the global window object"],
                    correctIndex: 0,
                    explanation: "A default export is imported without braces, and the importer can choose any local name for it."
                }
            ]
        },
    },
    {
        id: 'python-core',
        type: 'skill',
        data: {
            id: 'python-core',
            title: 'Python for AI',
            description: 'Data structures, NumPy, Pandas. The language of Machine Learning.',
            tier: 'foundation',
            category: 'cs',
            status: 'available',
            prerequisites: [],
            xpReward: 150,
            resources: [
                { label: 'Real Python', url: 'https://realpython.com/', type: 'course' },
                { label: 'NumPy Quickstart', url: 'https://numpy.org/doc/stable/user/quickstart.html', type: 'article' },
                { label: '10 Minutes to pandas', url: 'https://pandas.pydata.org/docs/user_guide/10min.html', type: 'article' }
            ],
            quiz: [
                {
                    question: "How do you select a column 'age' from a Pandas DataFrame 'df'?",
                    options: ["df.select('age')", "df['age']", "df.get('age')", "df -> age"],
                    correctIndex: 1
                },
                {
                    question: "Which library is the foundation for most scientific computing in Python?",
                    options: ["Pandas", "Scikit Level", "NumPy", "Matplotlib"],
                    correctIndex: 2
                },
                {
                    question: "What is the main advantage of a NumPy array over a plain Python list for numeric work?",
                    options: ["It can hold mixed types of any kind", "It stores uniform data compactly and supports fast vectorized operations", "It can grow without any copying", "It is the only type that supports indexing"],
                    correctIndex: 1,
                    explanation: "NumPy arrays hold homogeneous data in contiguous memory, enabling fast element-wise operations without Python loops."
                },
                {
                    question: "What does `df.dropna()` do on a Pandas DataFrame?",
                    options: ["Fills missing values with zero", "Counts the missing values per column", "Removes rows that contain missing values", "Sorts the rows by the first column"],
                    correctIndex: 2,
                    explanation: "dropna returns a DataFrame with rows (by default) that contain NaN values removed."
                },
                {
                    question: "Which Python data structure stores unique key-value pairs for fast lookup by key?",
                    options: ["list", "tuple", "set", "dict"],
                    correctIndex: 3,
                    explanation: "A dict maps unique keys to values and provides fast lookups by key."
                }
            ]
        },
    },
    {
        id: 'http-fundamentals',
        type: 'skill',
        data: {
            id: 'http-fundamentals',
            title: 'HTTP Fundamentals',
            description: 'Request/Response cycle, status codes, headers, and REST principles.',
            tier: 'foundation',
            category: 'backend',
            status: 'available',
            prerequisites: [],
            xpReward: 100,
            resources: [
                { label: 'MDN HTTP Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP', type: 'article' },
                { label: 'HTTP Crash Course', url: 'https://www.youtube.com/watch?v=iYM2zFP3Zn0', type: 'video' },
                { label: 'MDN HTTP Response Status Codes', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status', type: 'article' }
            ],
            quiz: [
                {
                    question: "What HTTP status code indicates a successful request?",
                    options: ["404", "500", "200", "301"],
                    correctIndex: 2
                },
                {
                    question: "Which HTTP method is typically used to update a resource?",
                    options: ["GET", "POST", "PUT", "DELETE"],
                    correctIndex: 2
                },
                {
                    question: "What does a 404 status code tell the client?",
                    options: ["The server crashed while handling the request", "The server cannot find the requested resource", "The client must authenticate first", "The request was redirected permanently"],
                    correctIndex: 1,
                    explanation: "404 Not Found means the server could not locate the resource at the requested URL."
                },
                {
                    question: "Which statement describes HTTP being stateless?",
                    options: ["Each request is independent and the server keeps no built-in memory of earlier ones", "The connection stays open until the user logs out", "Responses can never include a body", "Only one request can be sent per browser tab"],
                    correctIndex: 0,
                    explanation: "HTTP treats each request independently, so state such as sessions must be added via cookies or tokens."
                },
                {
                    question: "In REST, what does the URL of a resource primarily identify?",
                    options: ["The action the server should perform", "The resource itself, while the HTTP method says what to do with it", "The format of the response body", "The client's browser version"],
                    correctIndex: 1,
                    explanation: "REST URLs name resources (nouns), and methods like GET or DELETE express the action."
                }
            ]
        },
    },

    // --- TIER 2: FRONTEND ENGINEERING 2.0 ---
    {
        id: 'react-core',
        type: 'skill',
        data: {
            id: 'react-core',
            title: 'React Core',
            description: 'Components, JSX, Virtual DOM, and the "Thinking in React" mental model.',
            tier: 'frontend-2',
            category: 'frontend',
            status: 'locked',
            prerequisites: ['es-next'],
            xpReward: 200,
            resources: [
                { label: 'React.dev Docs', url: 'https://react.dev/learn', type: 'article' },
                { label: 'Thinking in React', url: 'https://react.dev/learn/thinking-in-react', type: 'article' },
                { label: 'Describing the UI', url: 'https://react.dev/learn/describing-the-ui', type: 'article' }
            ],
            quiz: [
                {
                    question: "What hook triggers a re-render when its value changes?",
                    options: ["useRef", "useEffect", "useState", "useMemo"],
                    correctIndex: 2
                },
                {
                    question: "Which of these is NOT a Rule of Hooks?",
                    options: ["Only call hooks at top level", "Only call hooks in React functions", "Only call hooks in class components", "Do not call hooks in loops"],
                    correctIndex: 2
                },
                {
                    question: "Why must each item in a rendered list have a stable, unique key?",
                    options: ["It lets React match items between renders and preserve their state", "It sets the CSS class that the browser uses for styling", "It makes the list render faster than a normal for loop", "It stops the list items from ever re-rendering at all"],
                    correctIndex: 0,
                    explanation: "Keys let React identify which item is which across renders so it can reorder, add, or remove items without mixing up their state."
                },
                {
                    question: "In 'Thinking in React', where should state live when two sibling components need to share it?",
                    options: ["In a global variable outside of React entirely", "In each sibling, kept in sync with useEffect", "In their closest common parent, passed down as props", "In the DOM, read back with document.querySelector"],
                    correctIndex: 2,
                    explanation: "Lifting state up to the closest common parent gives one source of truth that flows down to both children through props."
                },
                {
                    question: "What is the Virtual DOM used for in React?",
                    options: ["To replace the browser DOM with a faster native engine", "To compare the new and previous UI so only needed DOM changes are made", "To store component state between page reloads on disk", "To compile JSX into HTML on the server before sending it"],
                    correctIndex: 1,
                    explanation: "React builds a lightweight description of the UI, diffs it against the previous one, and applies only the minimal real DOM updates."
                }
            ]
        },
    },
    {
        id: 'tailwind',
        type: 'skill',
        data: {
            id: 'tailwind',
            title: 'Tailwind CSS',
            description: 'Utility-first CSS architecture and design systems.',
            tier: 'frontend-2',
            category: 'frontend',
            status: 'locked',
            prerequisites: ['web-standards'],
            xpReward: 150,
            resources: [
                { label: 'Tailwind Docs', url: 'https://tailwindcss.com/docs', type: 'article' },
                { label: 'Styling with utility classes', url: 'https://tailwindcss.com/docs/styling-with-utility-classes', type: 'article' },
                { label: 'Responsive design', url: 'https://tailwindcss.com/docs/responsive-design', type: 'article' }
            ],
            quiz: [
                {
                    question: "Which class would you use to making text red?",
                    options: ["text-red-500", "color-red", "font-red", "red-text"],
                    correctIndex: 0
                },
                {
                    question: "What is the directive to inject Tailwind styles in CSS?",
                    options: ["@include", "@tailwind", "@import", "@use"],
                    correctIndex: 1
                },
                {
                    question: "What does the 'md:' prefix in a class like md:flex do?",
                    options: ["Applies the flex utility only at the medium breakpoint and up", "Applies the flex utility only in dark mode", "Applies the flex utility only on mobile devices", "Applies the flex utility only on mouse hover"],
                    correctIndex: 0,
                    explanation: "Tailwind breakpoint prefixes are mobile-first, so md: applies the utility from the medium breakpoint upward."
                },
                {
                    question: "How do you style an element when the user hovers over it in Tailwind?",
                    options: ["Write a hover() function inside your config file", "Add a :hover rule in a separate stylesheet only", "Wrap the element in a <Hover> component first", "Add the hover: variant prefix, such as hover:bg-blue-600"],
                    correctIndex: 3,
                    explanation: "Variants such as hover: apply a utility only in that state, with no custom CSS needed."
                },
                {
                    question: "Why does Tailwind generate only a small CSS file in production?",
                    options: ["It minifies class names into single letters at runtime", "It scans your source files and emits only the classes you use", "It downloads styles from a CDN on every page load", "It removes all default browser styles from the page"],
                    correctIndex: 1,
                    explanation: "Tailwind scans your templates for class names and generates CSS only for the utilities it finds."
                }
            ]
        },
    },
    {
        id: 'typescript',
        type: 'skill',
        data: {
            id: 'typescript',
            title: 'TypeScript',
            description: 'Static typing, interfaces, and generics. Standard for enterprise web.',
            tier: 'frontend-2',
            category: 'cs',
            status: 'locked',
            prerequisites: ['es-next'],
            xpReward: 200,
            resources: [
                { label: 'Total TypeScript', url: 'https://www.totaltypescript.com/tutorials', type: 'course' },
                { label: 'TypeScript for JavaScript Programmers', url: 'https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html', type: 'article' },
                { label: 'TypeScript Handbook: Generics', url: 'https://www.typescriptlang.org/docs/handbook/2/generics.html', type: 'article' }
            ],
            quiz: [
                {
                    question: "Which symbol denotes an optional property in an interface?",
                    options: ["!", "?", "*", "#"],
                    correctIndex: 1
                },
                {
                    question: "What type represents 'any value' but is safer than 'any'?",
                    options: ["void", "never", "unknown", "object"],
                    correctIndex: 2
                },
                {
                    question: "What is the main benefit of generics like function identity<T>(x: T): T?",
                    options: ["They make the code run faster at runtime", "They let one function work with many types while keeping type safety", "They convert values to strings automatically", "They allow any value to be passed without checks"],
                    correctIndex: 1,
                    explanation: "Generics capture the input type so the output type stays precise instead of falling back to any."
                },
                {
                    question: "What does a union type like string | number mean?",
                    options: ["The value must be both a string and a number", "The value is always converted to a string", "The value can be either a string or a number", "The value must be an array of both types"],
                    correctIndex: 2,
                    explanation: "A union type allows a value to be any one of the listed types."
                },
                {
                    question: "When do TypeScript type errors get reported?",
                    options: ["At compile time, before the code runs", "Only when the code runs in the browser", "Only when the server restarts after a deploy", "Only when a user triggers the faulty code path"],
                    correctIndex: 0,
                    explanation: "TypeScript checks types statically during compilation or in the editor, and the types are erased before the code runs."
                }
            ]
        },
    },
    {
        id: 'testing-quality',
        type: 'skill',
        data: {
            id: 'testing-quality',
            title: 'Testing & Quality',
            description: 'Unit testing with Vitest and E2E with Playwright to ensure reliability.',
            tier: 'frontend-2',
            category: 'devops',
            status: 'locked',
            prerequisites: ['react-core', 'typescript'],
            xpReward: 200,
            resources: [
                { label: 'Vitest Guide', url: 'https://vitest.dev/guide/', type: 'article' },
                { label: 'Playwright Docs', url: 'https://playwright.dev/', type: 'article' },
                { label: 'React Testing Library intro', url: 'https://testing-library.com/docs/react-testing-library/intro/', type: 'article' }
            ],
            quiz: [
                {
                    question: "Which tool is primarily used for Unit Testing in this stack?",
                    options: ["Playwright", "Vitest", "Cypress", "Selenium"],
                    correctIndex: 1
                },
                {
                    question: "What kind of testing simulates a real user traversing the app?",
                    options: ["Unit Testing", "Integration Testing", "E2E (End-to-End)", "Static Analysis"],
                    correctIndex: 2
                },
                {
                    question: "What is the purpose of mocking a dependency in a unit test?",
                    options: ["To isolate the code under test from slow or unpredictable parts", "To make the test cover more lines of code automatically", "To run the test inside a real browser instead", "To skip the assertions when a test is slow"],
                    correctIndex: 0,
                    explanation: "Mocks replace external dependencies so the test checks only the unit's own logic, and it stays fast and deterministic."
                },
                {
                    question: "Which approach does Testing Library recommend for querying elements?",
                    options: ["By generated CSS class names in the stylesheet", "By internal component state and instance methods", "By role or visible text, as a user would find them", "By their position in the DOM tree structure"],
                    correctIndex: 2,
                    explanation: "Querying by role and text tests the app the way users experience it, so tests survive refactors."
                },
                {
                    question: "Why are flaky E2E tests a problem, and how does Playwright help?",
                    options: ["They never fail, and Playwright hides every error", "They fail randomly, and Playwright auto-waits for elements to be ready", "They run too quickly, and Playwright slows them down", "They only fail in CI, and Playwright skips CI runs"],
                    correctIndex: 1,
                    explanation: "Flaky tests erode trust; Playwright's auto-waiting actions reduce timing-related failures."
                }
            ]
        },
    },
    {
        id: 'async-state',
        type: 'skill',
        data: {
            id: 'async-state',
            title: 'Async State',
            description: 'Managing server state and caching with TanStack Query.',
            tier: 'frontend-2',
            category: 'frontend',
            status: 'locked',
            prerequisites: ['react-core', 'typescript'],
            xpReward: 200,
            resources: [
                { label: 'TanStack Query', url: 'https://tanstack.com/query/latest', type: 'article' },
                { label: 'TanStack Query React overview', url: 'https://tanstack.com/query/latest/docs/framework/react/overview', type: 'article' },
                { label: 'Practical React Query', url: 'https://tkdodo.eu/blog/practical-react-query', type: 'article' }
            ],
            quiz: [
                {
                    question: "What is the primary purpose of TanStack Query?",
                    options: ["Global State Management", "Form Handling", "Async State & Caching", "Routing"],
                    correctIndex: 2
                },
                {
                    question: "Which hook is used to fetch data?",
                    options: ["useMutation", "useQuery", "useFetch", "useGet"],
                    correctIndex: 1
                },
                {
                    question: "What does 'stale time' control in TanStack Query?",
                    options: ["How long cached data counts as fresh before a refetch is allowed", "How long a request can run before it times out", "How long the browser keeps the page in history", "How long a mutation waits before it is sent"],
                    correctIndex: 0,
                    explanation: "While data is within staleTime it is treated as fresh, so Query will not refetch it automatically."
                },
                {
                    question: "What should you do after a mutation changes server data so lists show the update?",
                    options: ["Reload the whole page with window.location", "Copy the data into a global variable by hand", "Delete the QueryClient and create a new one", "Invalidate the related queries so they refetch"],
                    correctIndex: 3,
                    explanation: "invalidateQueries marks the cached data stale and triggers a refetch, keeping the UI in sync with the server."
                },
                {
                    question: "Why is a query key important in TanStack Query?",
                    options: ["It encrypts the data stored in the cache", "It identifies and caches each query, and changing it triggers a new fetch", "It sets the URL that the request is sent to", "It limits how many components can read the data"],
                    correctIndex: 1,
                    explanation: "The query key is the cache identity, and a changed key means a different query that is fetched and cached separately."
                }
            ]
        },
    },
    {
        id: 'zustand',
        type: 'skill',
        data: {
            id: 'zustand',
            title: 'Zustand State',
            description: 'Lightweight, fast state management with minimal boilerplate.',
            tier: 'frontend-2',
            category: 'frontend',
            status: 'locked',
            prerequisites: ['react-core'],
            xpReward: 150,
            resources: [
                { label: 'Zustand Docs', url: 'https://zustand.docs.pmnd.rs/', type: 'article' },
                { label: 'Zustand on GitHub', url: 'https://github.com/pmndrs/zustand', type: 'lab' }
            ],
            quiz: [
                {
                    question: "How do you create a Zustand store?",
                    options: ["createStore()", "create()", "useState()", "makeStore()"],
                    correctIndex: 1
                },
                {
                    question: "Does Zustand require Context providers?",
                    options: ["Yes, always", "No, stores are modular", "Only for SSR", "Only for TypeScript"],
                    correctIndex: 1
                },
                {
                    question: "Why should components select a slice, like useStore(s => s.count), rather than the whole store?",
                    options: ["So the component only re-renders when that slice changes", "So the store can be saved to local storage", "So the state becomes immutable by default", "So the store works without TypeScript"],
                    correctIndex: 0,
                    explanation: "Selectors let Zustand skip re-renders when unrelated parts of the state change."
                },
                {
                    question: "How do you update state inside a Zustand store?",
                    options: ["Mutate the state object directly from any component", "Call set() inside an action defined in the store", "Dispatch an action to a separate reducer file", "Wrap the store in a Context provider first"],
                    correctIndex: 1,
                    explanation: "Actions defined in create() call set() to merge a new partial state and notify subscribers."
                },
                {
                    question: "Which statement best describes Zustand compared to Redux?",
                    options: ["It needs reducers and action types for every update", "It can only store a single primitive value", "It uses a small hook-based API with far less boilerplate", "It requires a provider at the root of the app"],
                    correctIndex: 2,
                    explanation: "Zustand stores are plain hooks created with create(), so there are no reducers, action types, or required providers."
                }
            ]
        },
    },
    {
        id: 'framer-motion',
        type: 'skill',
        data: {
            id: 'framer-motion',
            title: 'Framer Motion',
            description: 'Production-ready animations and gestures for React.',
            tier: 'frontend-2',
            category: 'frontend',
            status: 'locked',
            prerequisites: ['react-core'],
            xpReward: 150,
            resources: [
                { label: 'Motion for React', url: 'https://motion.dev/docs/react', type: 'article' },
                { label: 'Motion for React animation', url: 'https://motion.dev/docs/react-animation', type: 'article' }
            ],
            quiz: [
                {
                    question: "What component wraps elements to animate them?",
                    options: ["<Animated>", "<motion.div>", "<Animate>", "<Frame>"],
                    correctIndex: 1
                },
                {
                    question: "Which prop defines animation variants?",
                    options: ["animate", "variants", "transition", "keyframes"],
                    correctIndex: 1
                },
                {
                    question: "What does the exit prop on a motion component do when used inside AnimatePresence?",
                    options: ["It defines the animation played as the element leaves the tree", "It removes the element immediately with no animation", "It sets the first animation when the page loads", "It stops other animations on the page from running"],
                    correctIndex: 0,
                    explanation: "AnimatePresence keeps a removed component mounted until its exit animation finishes."
                },
                {
                    question: "What does the layout prop do on a motion component?",
                    options: ["It sets the CSS grid template for the element", "It locks the element at a fixed pixel position", "It animates the element smoothly when its size or position changes", "It hides the element on small screens"],
                    correctIndex: 2,
                    explanation: "The layout prop makes Motion animate changes in an element's size or position caused by re-renders."
                },
                {
                    question: "Why use variants instead of inline animate objects for a parent with many children?",
                    options: ["Variants make the CSS bundle smaller", "Variants let a parent's state propagate to children and orchestrate them", "Variants disable the GPU to save battery", "Variants are required for any animation to run"],
                    correctIndex: 1,
                    explanation: "Named variants flow down the tree, so children animate in sync, and you can stagger them from the parent."
                }
            ]
        },
    },
    {
        id: 'web-vitals',
        type: 'skill',
        data: {
            id: 'web-vitals',
            title: 'Web Vitals',
            description: 'Core Web Vitals: LCP, INP, CLS. Performance monitoring and optimization.',
            tier: 'frontend-2',
            category: 'devops',
            status: 'locked',
            prerequisites: ['react-core', 'web-standards'],
            xpReward: 200,
            resources: [
                { label: 'Web.dev Vitals', url: 'https://web.dev/articles/vitals', type: 'article' },
                { label: 'Lighthouse CI', url: 'https://github.com/GoogleChrome/lighthouse-ci', type: 'lab' },
                { label: 'Largest Contentful Paint (LCP)', url: 'https://web.dev/articles/lcp', type: 'article' }
            ],
            quiz: [
                {
                    question: "What does LCP measure?",
                    options: ["Largest Contentful Paint", "Load Complete Process", "Link Click Performance", "Layout Cumulative Paint"],
                    correctIndex: 0
                },
                {
                    question: "What is a good INP (Interaction to Next Paint) score?",
                    options: ["200ms or less", "500ms or less", "1s or less", "2s or less"],
                    correctIndex: 0
                },
                {
                    question: "Which metric measures unexpected movement of visible content while the page loads?",
                    options: ["Largest Contentful Paint", "Time to First Byte", "Interaction to Next Paint", "Cumulative Layout Shift"],
                    correctIndex: 3,
                    explanation: "CLS adds up unexpected layout shifts, such as an image loading without reserved space and pushing text down."
                },
                {
                    question: "Which change most directly improves LCP on a page with a large hero image?",
                    options: ["Add more JavaScript animations on load", "Load the hero image late with lazy loading", "Preload the hero image and serve it in a compressed size", "Remove the alt text from the image"],
                    correctIndex: 2,
                    explanation: "LCP is often the hero image, so prioritizing and compressing it makes the largest element render sooner."
                },
                {
                    question: "Why do Core Web Vitals use field data from real users as well as lab tests?",
                    options: ["Lab tests cannot measure any performance numbers", "Real devices and networks vary, so lab results may not match user experience", "Field data is always faster than lab data", "Search engines ignore lab results entirely"],
                    correctIndex: 1,
                    explanation: "Lab tools give controlled, repeatable results, but only field data shows what real users on varied devices and networks experience."
                }
            ]
        },
    },

    // --- TIER 3: BACKEND & DATA ---
    {
        id: 'node-runtime',
        type: 'skill',
        data: {
            id: 'node-runtime',
            title: 'Node.js Runtime',
            description: 'Event loop, Buffers, Streams, and File System operations.',
            tier: 'backend-data',
            category: 'backend',
            status: 'locked',
            prerequisites: ['es-next'],
            xpReward: 200,
            resources: [
                { label: 'Learn Node.js', url: 'https://nodejs.org/en/learn', type: 'article' },
                { label: 'Node.js: The Event Loop, Timers, and nextTick', url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick', type: 'article' },
                { label: 'Node.js Stream API Documentation', url: 'https://nodejs.org/api/stream.html', type: 'article' }
            ],
            quiz: [
                {
                    question: "Node.js is built on which JavaScript engine?",
                    options: ["SpiderMonkey", "V8", "JavaScriptCore", "Chakra"],
                    correctIndex: 1
                },
                {
                    question: "What allows Node.js to perform non-blocking I/O?",
                    options: ["Multi-threading", "The Event Loop", "Virtual Machine", "Compilation"],
                    correctIndex: 1
                },
                {
                    question: "Why does a CPU-heavy synchronous loop in a Node.js request handler hurt other requests?",
                    options: ["It blocks the single thread running the event loop", "It forces Node to restart the V8 engine", "It disables all pending timers permanently", "It opens extra threads that exhaust memory"],
                    correctIndex: 0,
                    explanation: "JavaScript callbacks run on one thread, so a long synchronous task prevents the event loop from handling anything else until it finishes."
                },
                {
                    question: "What is the main benefit of using a Stream to process a very large file?",
                    options: ["The file is automatically compressed on disk", "Data is handled in chunks without loading it all into memory", "Reads become synchronous and therefore safer", "The file is cached permanently in a Buffer"],
                    correctIndex: 1,
                    explanation: "Streams process data piece by piece, so memory use stays small regardless of file size."
                },
                {
                    question: "What does a Node.js Buffer represent?",
                    options: ["A queue of pending event loop callbacks", "A cache of recently required modules", "A fixed-size chunk of raw binary data", "A JavaScript string encoded as UTF-16"],
                    correctIndex: 2,
                    explanation: "A Buffer is a fixed-length block of memory for working with raw binary data such as file or network bytes."
                }
            ]
        },
    },
    {
        id: 'postgresql',
        type: 'skill',
        data: {
            id: 'postgresql',
            title: 'PostgreSQL',
            description: 'Relational data modeling, SQL queries, and normalization.',
            tier: 'backend-data',
            category: 'data',
            status: 'locked',
            prerequisites: ['node-runtime'],
            xpReward: 250,
            resources: [
                { label: 'Postgres Tutorial', url: 'https://neon.com/postgresql/tutorial', type: 'course' },
                { label: 'PostgreSQL Official Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html', type: 'article' },
                { label: 'PostgreSQL Docs: JSON Types', url: 'https://www.postgresql.org/docs/current/datatype-json.html', type: 'article' }
            ],
            quiz: [
                {
                    question: "Which SQL command retrieves data from a database?",
                    options: ["INSERT", "UPDATE", "SELECT", "DELETE"],
                    correctIndex: 2
                },
                {
                    question: "What format does PostgreSQL use to store JSON data binary?",
                    options: ["JSON", "JSONB", "BLOB", "TEXT"],
                    correctIndex: 1
                },
                {
                    question: "What is the purpose of a PRIMARY KEY constraint on a table?",
                    options: ["It encrypts the column values at rest", "It uniquely identifies each row and disallows NULLs", "It lets the column hold duplicate values safely", "It automatically joins the table to others"],
                    correctIndex: 1,
                    explanation: "A primary key guarantees each row is uniquely identifiable by enforcing uniqueness and NOT NULL."
                },
                {
                    question: "What problem does database normalization mainly address?",
                    options: ["Slow network latency between app and database", "Missing indexes on frequently queried columns", "Redundant data that causes update anomalies", "Lack of encryption for stored passwords"],
                    correctIndex: 2,
                    explanation: "Normalization organizes data to reduce duplication, which prevents inconsistencies when inserting, updating, or deleting rows."
                },
                {
                    question: "Which clause combines rows from two tables based on a related column?",
                    options: ["JOIN ... ON", "GROUP BY", "ORDER BY", "LIMIT"],
                    correctIndex: 0,
                    explanation: "JOIN with an ON condition matches rows from two tables using related column values, typically a foreign key."
                }
            ]
        },
    },
    {
        id: 'data-pipelines',
        type: 'skill',
        data: {
            id: 'data-pipelines',
            title: 'Data Pipelines',
            description: 'ETL/ELT workflows using Python. Preparing data for AI.',
            tier: 'backend-data',
            category: 'data',
            status: 'locked',
            prerequisites: ['python-core', 'postgresql'],
            xpReward: 300,
            resources: [
                { label: 'Data Engineering Zoomcamp', url: 'https://github.com/DataTalksClub/data-engineering-zoomcamp', type: 'course' },
                { label: 'Apache Airflow Concepts', url: 'https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/index.html', type: 'article' },
                { label: 'dbt Introduction (Transformation in the Warehouse)', url: 'https://docs.getdbt.com/docs/introduction', type: 'article' }
            ],
            quiz: [
                {
                    question: "What does ETL stand for?",
                    options: ["Extract, Transform, Load", "Evaluate, Test, Launch", "Encrypt, Transfer, Lock", "Edit, Type, List"],
                    correctIndex: 0
                },
                {
                    question: "Which tool is commonly used for orchestrating pipelines?",
                    options: ["Apache Airflow", "Redis", "Nginx", "React"],
                    correctIndex: 0
                },
                {
                    question: "How does ELT differ from ETL?",
                    options: ["Raw data is loaded first, then transformed inside the destination", "Data is transformed twice before it is extracted", "Transformation happens only on the source database", "ELT skips loading and keeps data in memory"],
                    correctIndex: 0,
                    explanation: "ELT loads raw data into the warehouse and uses its compute to transform it afterward, whereas ETL transforms before loading."
                },
                {
                    question: "Why should a pipeline task be idempotent?",
                    options: ["So it runs faster on every retry", "So it never needs any logging or monitoring", "So it can only ever run once per day", "So re-running it yields the same result without duplicates"],
                    correctIndex: 3,
                    explanation: "Idempotent tasks can be safely retried or backfilled because repeated runs do not duplicate or corrupt data."
                },
                {
                    question: "In an orchestrator such as Airflow, what does a DAG describe?",
                    options: ["Tasks and their dependencies, with no cycles", "A single SQL query and its result set", "The hardware used to run each worker", "A schedule with no ordering between tasks"],
                    correctIndex: 0,
                    explanation: "A directed acyclic graph defines tasks and the order they depend on each other, and it cannot loop back on itself."
                }
            ]
        },
    },
    {
        id: 'vector-db',
        type: 'skill',
        data: {
            id: 'vector-db',
            title: 'Vector Databases',
            description: 'Storing high-dimensional embeddings (Pinecone, Weaviate, pgvector). critical for AI memory.',
            tier: 'backend-data',
            category: 'data',
            status: 'locked',
            prerequisites: ['postgresql'],
            xpReward: 300,
            resources: [
                { label: 'Pinecone Learning Center', url: 'https://www.pinecone.io/learn/', type: 'article' },
                { label: 'pgvector: Vector Similarity Search for Postgres', url: 'https://github.com/pgvector/pgvector', type: 'lab' }
            ],
            quiz: [
                {
                    question: "What do Vector Databases optimzed for?",
                    options: ["Storing Images", "Similarity Search (Nearest Neighbor)", "Transaction Processing", "Key-Value lookup"],
                    correctIndex: 1
                },
                {
                    question: "Which metric is commonly used to measure semantic similarity?",
                    options: ["Cosine Similarity", "Alphabetical Order", "Timestamp", "File Size"],
                    correctIndex: 0
                },
                {
                    question: "What is an embedding in the context of vector databases?",
                    options: ["A compressed copy of the original file", "A numeric vector that captures the meaning of data", "A foreign key linking two tables together", "A hash used to check data integrity"],
                    correctIndex: 1,
                    explanation: "An embedding is a list of numbers produced by a model so that similar meanings end up near each other in vector space."
                },
                {
                    question: "Why do vector databases often use approximate nearest neighbor (ANN) search?",
                    options: ["It guarantees perfect accuracy on every query", "It removes the need to store any vectors", "It trades a little accuracy for much faster search at scale", "It only works for vectors with two dimensions"],
                    correctIndex: 2,
                    explanation: "ANN indexes such as HNSW avoid comparing against every vector, giving large speedups with a small loss in recall."
                },
                {
                    question: "In a RAG system, what role does the vector database play?",
                    options: ["It generates the final answer text for the user", "It retrieves relevant chunks to give the model as context", "It trains the language model on new documents", "It validates the user's login credentials"],
                    correctIndex: 1,
                    explanation: "The vector store finds the documents most similar to the query so they can be added to the prompt as grounding context."
                }
            ]
        },
    },
    {
        id: 'rest-api',
        type: 'skill',
        data: {
            id: 'rest-api',
            title: 'REST API Design',
            description: 'RESTful principles, resource modeling, versioning, and API best practices.',
            tier: 'backend-data',
            category: 'backend',
            status: 'locked',
            prerequisites: ['node-runtime', 'http-fundamentals'],
            xpReward: 250,
            resources: [
                { label: 'REST API Tutorial', url: 'https://restfulapi.net/', type: 'article' },
                { label: 'API Design Patterns', url: 'https://www.youtube.com/watch?v=_YlYuNMTCc8', type: 'video' },
                { label: 'MDN: REST Glossary', url: 'https://developer.mozilla.org/en-US/docs/Glossary/REST', type: 'article' }
            ],
            quiz: [
                {
                    question: "Which HTTP method is idempotent?",
                    options: ["POST", "PUT", "PATCH", "All of the above"],
                    correctIndex: 1
                },
                {
                    question: "What does HATEOAS stand for?",
                    options: ["Hypermedia As The Engine Of Application State", "HTTP API Testing Evaluation System", "Hypertext Application Transmission Protocol", "None of the above"],
                    correctIndex: 0
                },
                {
                    question: "Which design best follows REST resource naming conventions?",
                    options: ["GET /getUsers", "POST /deleteUser/42", "GET /users/42", "GET /user?action=fetch&id=42"],
                    correctIndex: 2,
                    explanation: "REST models resources as nouns in the URL and uses the HTTP method to express the action."
                },
                {
                    question: "A client creates a new order successfully. Which status code is most appropriate?",
                    options: ["200 OK", "201 Created", "204 No Content", "302 Found"],
                    correctIndex: 1,
                    explanation: "201 Created signals that a new resource was made, and is usually paired with a Location header."
                },
                {
                    question: "What does it mean for a REST API to be stateless?",
                    options: ["The server stores no data in any database", "Responses are never cached by clients", "Each request carries all information needed to process it", "Clients must keep a persistent connection open"],
                    correctIndex: 2,
                    explanation: "Statelessness means the server keeps no client session between requests, so every request is self-contained."
                }
            ]
        },
    },
    {
        id: 'authentication',
        type: 'skill',
        data: {
            id: 'authentication',
            title: 'Authentication & Authorization',
            description: 'JWT, OAuth 2.0, session management, and secure password storage.',
            tier: 'backend-data',
            category: 'backend',
            status: 'locked',
            prerequisites: ['rest-api'],
            xpReward: 300,
            resources: [
                { label: 'JWT.io', url: 'https://jwt.io/introduction', type: 'article' },
                { label: 'OAuth 2.0 Simplified', url: 'https://www.oauth.com/', type: 'course' },
                { label: 'OWASP Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', type: 'article' }
            ],
            quiz: [
                {
                    question: "What does JWT stand for?",
                    options: ["JavaScript Web Token", "JSON Web Token", "Java Web Transmission", "Just Wait Time"],
                    correctIndex: 1
                },
                {
                    question: "Which part of JWT contains the actual claims?",
                    options: ["Header", "Payload", "Signature", "Footer"],
                    correctIndex: 1
                },
                {
                    question: "What is the difference between authentication and authorization?",
                    options: ["Authorization verifies identity and authentication sets permissions", "They are two names for the same step", "Authentication verifies identity and authorization decides access", "Authentication applies to servers and authorization to users"],
                    correctIndex: 2,
                    explanation: "Authentication proves who you are, while authorization determines what that identity is allowed to do."
                },
                {
                    question: "How should user passwords be stored?",
                    options: ["Encrypted with a key kept in the same database", "Hashed with a slow, salted algorithm like Argon2 or bcrypt", "Hashed once with plain MD5 for speed", "Stored in plain text behind strict access controls"],
                    correctIndex: 1,
                    explanation: "Slow, salted password hashes resist brute-force and rainbow table attacks, and they are not reversible like encryption."
                },
                {
                    question: "In OAuth 2.0, what does an access token represent?",
                    options: ["Delegated permission to access specific resources", "The user's raw password in encoded form", "A proof that the user's email is verified", "A key used to encrypt the database"],
                    correctIndex: 0,
                    explanation: "An access token grants a client limited, delegated access to a resource without sharing the user's credentials."
                }
            ]
        },
    },
    {
        id: 'graphql',
        type: 'skill',
        data: {
            id: 'graphql',
            title: 'GraphQL',
            description: 'Query language for APIs. Type-safe data fetching with precise control.',
            tier: 'backend-data',
            category: 'backend',
            status: 'locked',
            prerequisites: ['rest-api', 'typescript'],
            xpReward: 300,
            resources: [
                { label: 'GraphQL Docs', url: 'https://graphql.org/learn/', type: 'article' },
                { label: 'Apollo Server', url: 'https://www.apollographql.com/docs/apollo-server/', type: 'course' },
                { label: 'GraphQL Queries (Official Learn Guide)', url: 'https://graphql.org/learn/queries/', type: 'article' }
            ],
            quiz: [
                {
                    question: "What operation is used to fetch data in GraphQL?",
                    options: ["GET", "query", "fetch", "SELECT"],
                    correctIndex: 1
                },
                {
                    question: "What is the main advantage of GraphQL over REST?",
                    options: ["Faster", "No over-fetching or under-fetching", "Easier to learn", "Better security"],
                    correctIndex: 1
                },
                {
                    question: "What is the role of a GraphQL schema?",
                    options: ["It caches responses on the client", "It defines types and the operations clients may perform", "It stores the database rows themselves", "It encrypts requests between client and server"],
                    correctIndex: 1,
                    explanation: "The schema is the typed contract describing available data and operations, which enables validation and tooling."
                },
                {
                    question: "What is the purpose of a resolver in a GraphQL server?",
                    options: ["To render React components on the server", "To split queries across multiple HTTP endpoints", "To compile the schema into SQL tables", "To fetch or compute the data for a specific field"],
                    correctIndex: 3,
                    explanation: "Resolvers are functions that supply the value for each field in the schema when a query runs."
                },
                {
                    question: "Which GraphQL operation type is used to change data on the server?",
                    options: ["mutation", "query", "subscription", "fragment"],
                    correctIndex: 0,
                    explanation: "Mutations are the operation type intended for writes, while queries read and subscriptions stream updates."
                }
            ]
        },
    },
    {
        id: 'docker',
        type: 'skill',
        data: {
            id: 'docker',
            title: 'Docker Containers',
            description: 'Containerization, Dockerfiles, multi-stage builds, and Docker Compose.',
            tier: 'backend-data',
            category: 'devops',
            status: 'locked',
            prerequisites: ['node-runtime'],
            xpReward: 250,
            resources: [
                { label: 'Docker Docs', url: 'https://docs.docker.com/get-started/', type: 'course' },
                { label: 'Docker Mastery', url: 'https://www.udemy.com/course/docker-mastery/', type: 'course' },
                { label: 'Docker Docs: Multi-stage Builds', url: 'https://docs.docker.com/build/building/multi-stage/', type: 'article' }
            ],
            quiz: [
                {
                    question: "What file defines a Docker image?",
                    options: ["docker.json", "Dockerfile", "image.yaml", "container.conf"],
                    correctIndex: 1
                },
                {
                    question: "What command builds an image from a Dockerfile?",
                    options: ["docker build", "docker create", "docker make", "docker compile"],
                    correctIndex: 0
                },
                {
                    question: "What is the main benefit of a multi-stage Docker build?",
                    options: ["It runs several containers at the same time", "It makes the build use fewer CPU cores", "It encrypts each layer of the image", "It keeps build tools out of the smaller final image"],
                    correctIndex: 3,
                    explanation: "Multi-stage builds copy only the needed artifacts into the last stage, which shrinks the image and reduces attack surface."
                },
                {
                    question: "How does a container differ from a virtual machine?",
                    options: ["It shares the host kernel instead of running a full guest OS", "It always requires its own dedicated hypervisor", "It cannot run more than one process", "It includes a complete copy of the host kernel"],
                    correctIndex: 0,
                    explanation: "Containers isolate processes using the host kernel, which makes them lighter and faster to start than full VMs."
                },
                {
                    question: "What is Docker Compose primarily used for?",
                    options: ["Compressing images before pushing to a registry", "Defining and running multi-container apps from a YAML file", "Replacing the Dockerfile for building images", "Monitoring container CPU usage in production"],
                    correctIndex: 1,
                    explanation: "Compose describes services, networks, and volumes in a YAML file so a multi-container app can be started with one command."
                }
            ]
        },
    },

    // --- TIER 4: AI ENGINEERING ---
    {
        id: 'prompt-eng',
        type: 'skill',
        data: {
            id: 'prompt-eng',
            title: 'Prompt Engineering',
            description: 'Chain-of-Thought, ReAct, and System Prompt design patterns.',
            tier: 'ai-engineer',
            category: 'ml',
            status: 'locked',
            prerequisites: ['llm-integration'], // Note: circular dep fix upcoming
            xpReward: 250,
            resources: [
                { label: 'Prompt Engineering Guide', url: 'https://www.promptingguide.ai/', type: 'course' },
                { label: 'OpenAI Cookbook', url: 'https://github.com/openai/openai-cookbook', type: 'lab' },
                { label: 'Chain-of-Thought Prompting Elicits Reasoning in LLMs', url: 'https://arxiv.org/abs/2201.11903', type: 'paper' }
            ],
            quiz: [
                {
                    question: "What does 'Chain of Thought' prompting encourage the model to do?",
                    options: ["Reply faster", "Show its reasoning steps", "Use more tokens", "Search the internet"],
                    correctIndex: 1
                },
                {
                    question: "What is a 'System Prompt'?",
                    options: ["A message from the user", "Initial instructions defining model behavior", "The output of the model", "The error log"],
                    correctIndex: 1
                },
                {
                    question: "What is few-shot prompting?",
                    options: ["Including a few worked input-output examples in the prompt", "Fine-tuning the model on a handful of samples", "Limiting the model to a few output tokens", "Running a prompt several times and keeping the shortest reply"],
                    correctIndex: 0,
                    explanation: "Few-shot prompting shows the model a small number of examples inside the prompt so it can infer the desired pattern without any training."
                },
                {
                    question: "What does the ReAct pattern combine?",
                    options: ["Image captions with text generation", "Prompt compression with token caching", "Reasoning steps with actions and observed tool results", "Random sampling with a fixed seed"],
                    correctIndex: 2,
                    explanation: "ReAct interleaves the model's reasoning with actions such as tool calls and feeds the observations back into the next reasoning step."
                },
                {
                    question: "Why is inserting untrusted user text directly into a prompt risky?",
                    options: ["It always makes the response slower", "It forces the model to ignore the system prompt's language", "It permanently changes the model's weights", "It may contain instructions that override the intended behavior"],
                    correctIndex: 3,
                    explanation: "Prompt injection happens when untrusted text is interpreted as instructions, so inputs must be separated, delimited, or validated."
                }
            ]
        },
    },
    {
        id: 'llm-integration',
        type: 'skill',
        data: {
            id: 'llm-integration',
            title: 'LLM Integration',
            description: 'Using OpenAI SDK, Anthropic API, and Vercel AI SDK to stream responses.',
            tier: 'ai-engineer',
            category: 'ml',
            status: 'locked',
            prerequisites: ['node-runtime', 'typescript', 'python-core'],
            xpReward: 400,
            resources: [
                { label: 'Vercel AI SDK', url: 'https://ai-sdk.dev/docs/introduction', type: 'article' },
                { label: 'Building Systems with ChatGPT', url: 'https://www.deeplearning.ai/short-courses/building-systems-with-chatgpt/', type: 'course' },
                { label: 'Anthropic API Overview', url: 'https://platform.claude.com/docs/en/api/overview', type: 'article' }
            ],
            quiz: [
                {
                    question: "Which feature allows meaningful partial responses before the full output is ready?",
                    options: ["Pagination", "Streaming", "Batching", "Caching"],
                    correctIndex: 1
                },
                {
                    question: "What role does 'temperature' play in LLM parameters?",
                    options: ["Controls speed", "Controls randomness/creativity", "Controls cost", "Controls memory usage"],
                    correctIndex: 1
                },
                {
                    question: "Why should an app retry a rate-limited (HTTP 429) LLM API call with exponential backoff?",
                    options: ["It guarantees the model returns a better answer", "Spacing out retries avoids hammering a throttled service", "It lowers the number of tokens billed per call", "It switches the request to a larger context window"],
                    correctIndex: 1,
                    explanation: "Exponential backoff increases the wait between retries, which gives the rate limit time to reset and avoids worsening the overload."
                },
                {
                    question: "Where should an LLM provider API key be stored in a web app?",
                    options: ["In server-side environment variables, never in browser code", "In a public config file bundled with the frontend", "In the URL query string of each request", "In localStorage so every user can reuse it"],
                    correctIndex: 0,
                    explanation: "Keys shipped to the browser can be extracted by anyone, so calls should be proxied through a server that holds the secret."
                },
                {
                    question: "What does a model's context window limit?",
                    options: ["How many users can call the API at once", "How fast tokens are streamed to the client", "The number of tokens it can handle in a single request", "How many API keys an account can create"],
                    correctIndex: 2,
                    explanation: "The context window is the maximum number of tokens (prompt plus generated output) the model can work with in one request."
                }
            ]
        },
    },
    {
        id: 'embeddings',
        type: 'skill',
        data: {
            id: 'embeddings',
            title: 'Embeddings & Latent Space',
            description: 'Understanding semantic search, contrastive loss, and high-dimensional spaces.',
            tier: 'ai-engineer',
            category: 'ml',
            status: 'locked',
            prerequisites: ['python-core', 'vector-db'],
            xpReward: 300,
            resources: [
                { label: 'Word2Vec Paper', url: 'https://arxiv.org/abs/1301.3781', type: 'paper' },
                { label: 'Embeddings: What are they?', url: 'https://vickiboykis.com/what_are_embeddings/', type: 'article' },
                { label: 'Google ML Crash Course: Embeddings', url: 'https://developers.google.com/machine-learning/crash-course/embeddings', type: 'course' }
            ],
            quiz: [
                {
                    question: "If two words are semantically similar, their embeddings will be...",
                    options: ["Far apart", "Close together", "Orthogonal", "Zero"],
                    correctIndex: 1
                },
                {
                    question: "What is the result of 'King' - 'Man' + 'Woman' in vector space?",
                    options: ["Queen", "Prince", "Castle", "Knight"],
                    correctIndex: 0
                },
                {
                    question: "What does cosine similarity between two embeddings measure?",
                    options: ["The difference in their vector lengths", "The angle between them, regardless of magnitude", "The number of shared dimensions that equal zero", "The time needed to compute each vector"],
                    correctIndex: 1,
                    explanation: "Cosine similarity compares the direction of two vectors, so it captures semantic closeness independent of vector length."
                },
                {
                    question: "What is the goal of contrastive loss when training embeddings?",
                    options: ["Maximize the length of every vector", "Remove all dimensions with low variance", "Predict the next token in a sequence", "Pull similar pairs together and push dissimilar pairs apart"],
                    correctIndex: 3,
                    explanation: "Contrastive objectives shape the space so related items sit near each other and unrelated items sit far apart."
                },
                {
                    question: "Can vectors from two different embedding models be compared directly?",
                    options: ["No, each model defines its own space, so only same-model vectors are comparable", "Yes, as long as both have the same number of dimensions", "Yes, because all embeddings share one universal space", "No, unless the vectors are first converted to integers"],
                    correctIndex: 0,
                    explanation: "Each model learns its own coordinate system, so matching dimensions alone does not make their vectors meaningfully comparable."
                }
            ]
        },
    },
    {
        id: 'rag-arch',
        type: 'skill',
        data: {
            id: 'rag-arch',
            title: 'RAG Architecture',
            description: 'Retrieval Augmented Generation. Grounding LLMs with your own data.',
            tier: 'ai-engineer',
            category: 'ml',
            status: 'locked',
            prerequisites: ['llm-integration', 'vector-db', 'embeddings'],
            xpReward: 500,
            resources: [
                { label: 'RAG Survey', url: 'https://arxiv.org/abs/2312.10997', type: 'paper' },
                { label: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401', type: 'paper' }
            ],
            quiz: [
                {
                    question: "What is the primary goal of RAG?",
                    options: ["To train a model from scratch", "To reduce latency", "To provide the model with external context", "To generate images"],
                    correctIndex: 2
                },
                {
                    question: "Where is the external knowledge usually retrieved from in RAG?",
                    options: ["The model weights", "A Vector Database", "The browser cache", "A blockchain"],
                    correctIndex: 1
                },
                {
                    question: "Why are documents split into chunks before being embedded for RAG?",
                    options: ["Chunks make the vector database smaller than the source files", "It removes the need to compute embeddings at all", "Retrieval can return focused passages that fit the context window", "Models can only read documents shorter than one sentence"],
                    correctIndex: 2,
                    explanation: "Smaller chunks let retrieval return only the relevant passages, which keeps prompts focused and within the context limit."
                },
                {
                    question: "Which problem does RAG handle better than fine-tuning alone?",
                    options: ["Teaching the model a new output tone", "Keeping answers current when source documents change", "Making the model's weights smaller", "Speeding up each token's generation"],
                    correctIndex: 1,
                    explanation: "With RAG you update the document index instead of retraining, so answers can reflect new or changed information."
                },
                {
                    question: "A RAG answer is wrong because the relevant passage was never retrieved. What should you tune first?",
                    options: ["The retrieval stage, such as chunking or embeddings", "The temperature of the generator", "The font used in the final output", "The number of GPUs serving the model"],
                    correctIndex: 0,
                    explanation: "If the right context never reaches the prompt, the generator cannot use it, so the fix belongs in retrieval."
                }
            ]
        },
    },
    {
        id: 'evals',
        type: 'skill',
        data: {
            id: 'evals',
            title: 'Model Evaluation',
            description: 'Benchmarking LLMs (MMLU, HumanEval) and RAG pipelines (RAGAS, Arize).',
            tier: 'ai-engineer',
            category: 'ml',
            status: 'locked',
            prerequisites: ['rag-arch'],
            xpReward: 350,
            resources: [
                { label: 'RAGAS Documentation', url: 'https://docs.ragas.io/en/stable/', type: 'article' },
                { label: 'Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena', url: 'https://arxiv.org/abs/2306.05685', type: 'paper' }
            ],
            quiz: [
                {
                    question: "What is a common benchmark for general language understanding?",
                    options: ["MMLU", "ImageNet", "CIFAR-10", "MNIST"],
                    correctIndex: 0
                },
                {
                    question: "What does 'RAGAS' evaluate?",
                    options: ["Image generation quality", "RAG pipeline performance", "Server uptime", "Database speed"],
                    correctIndex: 1
                },
                {
                    question: "Why evaluate on a held-out test set that was not used during development?",
                    options: ["It makes the model train faster", "It reduces the size of the prompt", "It gives an unbiased estimate of performance on new data", "It guarantees the score will be higher"],
                    correctIndex: 2,
                    explanation: "Data used to tune a system leaks into its results, so only unseen data shows how it will generalize."
                },
                {
                    question: "What is a known weakness of using an LLM as a judge?",
                    options: ["Judge models can favor longer or stylistically familiar answers", "Judge models cannot read text longer than one word", "Judge models always agree with human raters exactly", "Judge models can only grade numeric answers"],
                    correctIndex: 0,
                    explanation: "LLM judges show biases such as verbosity and position preference, so they should be validated against human judgments."
                },
                {
                    question: "In RAG evaluation, what does a faithfulness metric check?",
                    options: ["How quickly the answer was returned", "How many documents are in the index", "Whether the question is grammatically correct", "Whether the answer's claims are supported by the retrieved context"],
                    correctIndex: 3,
                    explanation: "Faithfulness (groundedness) measures whether the generated answer stays consistent with the retrieved passages instead of inventing facts."
                }
            ]
        },
    },
    {
        id: 'fine-tuning-peft',
        type: 'skill',
        data: {
            id: 'fine-tuning-peft',
            title: 'Fine-Tuning (PEFT/LoRA)',
            description: 'Parameter Efficient Fine-Tuning. Adapting models to specific domains cheaply.',
            tier: 'ai-engineer',
            category: 'ml',
            status: 'locked',
            prerequisites: ['llm-integration', 'python-core'],
            xpReward: 600,
            resources: [
                { label: 'LoRA Paper', url: 'https://arxiv.org/abs/2106.09685', type: 'paper' },
                { label: 'Fine-Tuning with HuggingFace', url: 'https://huggingface.co/docs/transformers/training', type: 'lab' },
                { label: 'Hugging Face PEFT Documentation', url: 'https://huggingface.co/docs/peft/index', type: 'article' }
            ],
            quiz: [
                {
                    question: "What does LoRA stand for?",
                    options: ["Low-Rank Adaptation", "Long-Range Attention", "Local Runtime API", "Large Optimization Rule"],
                    correctIndex: 0
                },
                {
                    question: "What is the main benefit of PEFT?",
                    options: ["Faster inference", "Lower compute/VRAM requirements for training", "Higher accuracy always", "No data needed"],
                    correctIndex: 1
                },
                {
                    question: "What does LoRA train while keeping the pretrained weights frozen?",
                    options: ["A second full copy of the model", "Small low-rank matrices added alongside existing layers", "Only the tokenizer vocabulary", "The operating system's GPU drivers"],
                    correctIndex: 1,
                    explanation: "LoRA injects small trainable low-rank update matrices and leaves the original weights unchanged, which cuts trainable parameters sharply."
                },
                {
                    question: "In LoRA, what does increasing the rank r generally do?",
                    options: ["Freezes more of the base model", "Reduces the training dataset size needed to zero", "Converts the model to a smaller vocabulary", "Adds more trainable parameters and adapter capacity"],
                    correctIndex: 3,
                    explanation: "A higher rank means larger low-rank matrices, so the adapter can represent more complex changes at greater memory cost."
                },
                {
                    question: "What is catastrophic forgetting in fine-tuning?",
                    options: ["Loss of earlier learned abilities after training on new data", "Accidentally deleting the training dataset from disk", "Forgetting to save a checkpoint at the end", "The tokenizer dropping rare characters"],
                    correctIndex: 0,
                    explanation: "Updating weights on a narrow new dataset can overwrite general capabilities the model learned earlier."
                }
            ]
        },
    },
    {
        id: 'mlops',
        type: 'skill',
        data: {
            id: 'mlops',
            title: 'MLOps Fundamentals',
            description: 'Model versioning, experiment tracking, and deployment pipelines.',
            tier: 'ai-engineer',
            category: 'devops',
            status: 'locked',
            prerequisites: ['fine-tuning-peft', 'docker'],
            xpReward: 350,
            resources: [
                { label: 'MLflow Docs', url: 'https://mlflow.org/docs/latest/index.html', type: 'article' },
                { label: 'MLOps Zoomcamp', url: 'https://github.com/DataTalksClub/mlops-zoomcamp', type: 'course' },
                { label: 'MLOps: Continuous Delivery and Automation Pipelines in ML', url: 'https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning', type: 'article' }
            ],
            quiz: [
                {
                    question: "What is model drift?",
                    options: ["When a model moves to a different server", "When model performance degrades over time", "When training takes too long", "When the model is deleted"],
                    correctIndex: 1
                },
                {
                    question: "Which tool is commonly used for experiment tracking?",
                    options: ["Git", "MLflow", "Docker", "Kubernetes"],
                    correctIndex: 1
                },
                {
                    question: "What is training-serving skew?",
                    options: ["A server running a different operating system than the laptop", "Training taking longer than serving a single request", "Differences between training and production data or features that hurt accuracy", "A mismatch between the number of GPUs and CPUs"],
                    correctIndex: 2,
                    explanation: "If features are computed differently in production than in training, the model sees inputs it was not trained on and performs worse."
                },
                {
                    question: "What is a model registry used for?",
                    options: ["Storing versioned models with metadata and lifecycle stage", "Compressing images before training", "Writing unit tests for the frontend", "Billing users for each prediction"],
                    correctIndex: 0,
                    explanation: "A registry tracks model versions and their stages (such as staging or production) so deployments are traceable and reversible."
                },
                {
                    question: "To reproduce a past training run, what must be recorded?",
                    options: ["Only the final accuracy number", "Code version, data version, hyperparameters, and environment", "Only the name of the engineer who ran it", "Only the size of the saved model file"],
                    correctIndex: 1,
                    explanation: "Reproducibility requires every input to the run, so code, data, configuration, and environment must all be versioned or logged."
                }
            ]
        },
    },

    // --- TIER 5: SYSTEMS & SPECIALIZATION ---
    {
        id: 'nextjs-app',
        type: 'skill',
        data: {
            id: 'nextjs-app',
            title: 'Next.js 15+',
            description: 'Server Actions, RSC, and Partial Prerendering.',
            tier: 'systems',
            category: 'frontend',
            status: 'locked',
            prerequisites: ['react-core', 'node-runtime', 'typescript'],
            xpReward: 300,
            resources: [
                { label: 'Next.js Learn', url: 'https://nextjs.org/learn', type: 'course' },
                { label: 'Server and Client Components (Next.js Docs)', url: 'https://nextjs.org/docs/app/getting-started/server-and-client-components', type: 'article' },
                { label: 'Server Components (React Docs)', url: 'https://react.dev/reference/rsc/server-components', type: 'article' }
            ],
            quiz: [
                {
                    question: "What is a 'Server Action' in Next.js?",
                    options: ["A background cron job", "A function that runs on the server, callable from client", "A database migration", "A client-side event listener"],
                    correctIndex: 1
                },
                {
                    question: "What does RSC stand for?",
                    options: ["React Standard Component", "React Server Component", "Real Static Content", "Remote Service Call"],
                    correctIndex: 1
                },
                {
                    question: "In the App Router, a component with no directive is a Server Component by default. What do you add to make it a Client Component?",
                    options: ["A 'use client' directive at the top of the file", "A 'use server' directive at the top of the file", "An export const runtime = 'client' line", "A .client.tsx suffix on the filename"],
                    correctIndex: 0,
                    explanation: "The 'use client' directive marks the boundary where a module and its imports are bundled for the browser."
                },
                {
                    question: "Why are Server Components useful for data fetching?",
                    options: ["They always re-render on every keystroke in the browser", "They run on the server, so they can query data sources directly without shipping that code to the browser", "They can use useState and useEffect to track fetch status", "They are hydrated first so they run before any HTML is sent"],
                    correctIndex: 1,
                    explanation: "Server Components render on the server, keeping data access and dependencies out of the client bundle."
                },
                {
                    question: "What idea does Partial Prerendering (PPR) build on?",
                    options: ["Rendering every page fully on the client after load", "Caching entire pages forever with no dynamic content", "Serving a static shell instantly and streaming dynamic parts in later via Suspense boundaries", "Replacing HTML responses with JSON-only API responses"],
                    correctIndex: 2,
                    explanation: "PPR prerenders the static shell and streams dynamic parts wrapped in Suspense as they resolve. In Next.js 16 this model ships as Cache Components."
                }
            ]
        },
    },
    {
        id: 'ai-agents',
        type: 'skill',
        data: {
            id: 'ai-agents',
            title: 'Autonomous Agents',
            description: 'Building systems that can plan, use tools, and execute loops (LangGraph, AutoGPT).',
            tier: 'systems',
            category: 'ml',
            status: 'locked',
            prerequisites: ['rag-arch', 'prompt-eng'],
            xpReward: 1000,
            resources: [
                { label: 'Building Agents (DeepLearning.AI)', url: 'https://www.deeplearning.ai/short-courses/building-agentic-rag-with-llamaindex/', type: 'course' },
                { label: 'LangGraph Docs', url: 'https://docs.langchain.com/oss/python/langgraph/overview', type: 'article' },
                { label: 'ReAct Paper', url: 'https://arxiv.org/abs/2210.03629', type: 'paper' }
            ],
            quiz: [
                {
                    question: "In the ReAct pattern, what does the model alternate between?",
                    options: ["Reasoning and Acting", "Reading and Writing", "Rest and Activity", "Recall and Accuracy"],
                    correctIndex: 0
                },
                {
                    question: "What is the risk of an autonomous agent loop?",
                    options: ["It might get bored", "Infinite loops / spending too much money", "It stops using the GPU", "It becomes sentient"],
                    correctIndex: 1
                },
                {
                    question: "What is the role of 'tools' in an LLM agent?",
                    options: ["They replace the need for any system prompt", "They compress the prompt so it fits the context window", "They retrain the model weights after each user message", "They let the model call external functions or APIs and receive results to inform its next step"],
                    correctIndex: 3,
                    explanation: "Tool calling gives the model a way to act on and observe the outside world, which is what turns a chat model into an agent."
                },
                {
                    question: "Why model an agent as a graph or state machine, as LangGraph does?",
                    options: ["It guarantees the model never produces wrong answers", "It removes the need to call the LLM at all", "It lets the agent run without any memory or state", "It makes control flow, branching, and loop limits explicit and inspectable"],
                    correctIndex: 3,
                    explanation: "Explicit nodes, edges, and state make the agent's steps controllable, resumable, and easier to debug than a free-running loop."
                },
                {
                    question: "Which safeguard best limits the cost risk of a runaway agent loop?",
                    options: ["Using a longer system prompt", "A maximum iteration or token budget with a stop condition", "Raising the model temperature", "Letting the agent decide when to stop with no cap"],
                    correctIndex: 1,
                    explanation: "Hard caps on steps, tokens, or spend bound the damage when the model fails to converge."
                }
            ]
        },
    },
    {
        id: 'model-serving',
        type: 'skill',
        data: {
            id: 'model-serving',
            title: 'Model Serving & Quantization',
            description: 'Running local LLMs efficiently (vLLM, TGI, GGUF, AWQ, GPTQ).',
            tier: 'systems',
            category: 'devops',
            status: 'locked',
            prerequisites: ['fine-tuning-peft'],
            xpReward: 500,
            resources: [
                { label: 'vLLM Library', url: 'https://github.com/vllm-project/vllm', type: 'lab' },
                { label: 'Introduction to Quantization', url: 'https://huggingface.co/docs/optimum/concept_guides/quantization', type: 'article' },
                { label: 'vLLM Documentation', url: 'https://docs.vllm.ai/en/latest/', type: 'article' }
            ],
            quiz: [
                {
                    question: "What does Quantization do to a model?",
                    options: ["Increases its size", "Reduces precision to save memory/compute", "Makes it reason better", "Converts it to Python"],
                    correctIndex: 1
                },
                {
                    question: "Which format is popular for running local LLMs on CPU/Mac?",
                    options: ["GGUF", "MP4", "EXE", "PNG"],
                    correctIndex: 0
                },
                {
                    question: "What problem does continuous batching in vLLM address?",
                    options: ["It makes every request use the same prompt", "It stores model weights in the browser", "It keeps the GPU busy by adding new requests to a batch as others finish, instead of waiting for a whole batch", "It trains the model on incoming requests"],
                    correctIndex: 2,
                    explanation: "Continuous batching schedules at the token-step level so finished sequences free slots immediately, raising throughput."
                },
                {
                    question: "What is the main trade-off when moving from 16-bit to 4-bit weights?",
                    options: ["Much lower memory use in exchange for some potential loss in output quality", "Higher memory use but faster training", "Perfect accuracy with no downside at all", "Longer context windows for free with no changes"],
                    correctIndex: 0,
                    explanation: "Fewer bits per weight shrink memory and bandwidth needs but introduce rounding error that can slightly degrade quality."
                },
                {
                    question: "What does the KV cache store during LLM inference?",
                    options: ["The final text answers for repeated user questions", "Attention keys and values of earlier tokens so they need not be recomputed for each new token", "The training dataset used for fine-tuning", "The list of API keys used by clients"],
                    correctIndex: 1,
                    explanation: "Reusing cached keys and values makes each new token cost far less, at the price of GPU memory that grows with context length."
                }
            ]
        },
    },
    {
        id: 'ai-safety',
        type: 'skill',
        data: {
            id: 'ai-safety',
            title: 'AI Safety & Ethics',
            description: 'Guardrails, hallucination detection, and alignment strategies.',
            tier: 'systems',
            category: 'ml',
            status: 'locked',
            prerequisites: ['ai-agents'],
            xpReward: 400,
            resources: [
                { label: 'NeMo Guardrails', url: 'https://github.com/NVIDIA-NeMo/Guardrails', type: 'lab' },
                { label: 'Constitution AI', url: 'https://arxiv.org/abs/2212.08073', type: 'paper' },
                { label: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework', type: 'article' }
            ],
            quiz: [
                {
                    question: "What is 'Hallucination' in LLMs?",
                    options: ["Seeing ghosts", "Generating confident but incorrect information", "Crashing the server", "Deleting files"],
                    correctIndex: 1
                },
                {
                    question: "What is the purpose of 'Guardrails'?",
                    options: ["To speed up the model", "To prevent unsafe or off-topic outputs", "To improve grammar", "To visualize data"],
                    correctIndex: 1
                },
                {
                    question: "Which technique checks a model answer against retrieved source documents to catch hallucinations?",
                    options: ["Raising the sampling temperature", "Grounding or groundedness checks against the retrieved context", "Truncating the prompt to fewer tokens", "Switching to a larger tokenizer vocabulary"],
                    correctIndex: 1,
                    explanation: "Comparing claims in the output to the supplied sources flags statements that the sources do not support."
                },
                {
                    question: "What is prompt injection?",
                    options: ["A tool for translating prompts into other languages", "A method of compressing prompts to save tokens", "A way to add few-shot examples to a prompt", "Untrusted input that contains instructions meant to override the intended behavior of the model"],
                    correctIndex: 3,
                    explanation: "Because models treat text as instructions, attacker-controlled content can hijack behavior unless inputs are isolated and outputs are checked."
                },
                {
                    question: "What does 'alignment' aim for in AI systems?",
                    options: ["Making model weights line up in memory for speed", "Making outputs always shorter and faster", "Making the model identical to its training data", "Making model behavior match human intentions and values"],
                    correctIndex: 3,
                    explanation: "Alignment work focuses on getting systems to do what people actually intend, including avoiding harmful behavior."
                }
            ]
        },
    },
    {
        id: 'observability',
        type: 'skill',
        data: {
            id: 'observability',
            title: 'Observability & Tracing',
            description: 'OpenTelemetry, LangSmith, and logging for probabilistic systems.',
            tier: 'systems',
            category: 'devops',
            status: 'locked',
            prerequisites: ['evals'],
            xpReward: 300,
            resources: [
                { label: 'LangSmith', url: 'https://www.langchain.com/langsmith', type: 'article' },
                { label: 'OpenTelemetry.io', url: 'https://opentelemetry.io/docs/', type: 'article' },
                { label: 'OpenTelemetry Traces Concepts', url: 'https://opentelemetry.io/docs/concepts/signals/traces/', type: 'article' }
            ],
            quiz: [
                {
                    question: "What is the main purpose of Observability in AI systems?",
                    options: ["To make the UI prettier", "To understand internal state from external outputs", "To compress the model", "To generate training data"],
                    correctIndex: 1
                },
                {
                    question: "Which pattern helps trace a request through multiple microservices or LLM calls?",
                    options: ["Distributed Tracing", "Load Balancing", "Unit Testing", "Code Linting"],
                    correctIndex: 0
                },
                {
                    question: "What is a 'span' in distributed tracing?",
                    options: ["A complete log file for a server", "A metric counting requests per second", "A single timed operation within a trace, such as one LLM call or database query", "A user session cookie"],
                    correctIndex: 2,
                    explanation: "A trace is a tree of spans, each recording one unit of work with timing and attributes."
                },
                {
                    question: "Which three signals are commonly called the pillars of observability?",
                    options: ["Logs, metrics, and traces", "Tests, builds, and deploys", "Models, prompts, and tokens", "Users, sessions, and cookies"],
                    correctIndex: 0,
                    explanation: "Logs, metrics, and traces give complementary views of system behavior and are the core OpenTelemetry signals."
                },
                {
                    question: "Why is tracing especially valuable for LLM applications?",
                    options: ["It forces the model to give the same answer every time", "Outputs are non-deterministic, so recording each step's inputs, outputs, and latency shows where a run went wrong", "It removes the need for any evaluation", "It reduces the number of tokens the model needs"],
                    correctIndex: 1,
                    explanation: "Probabilistic systems cannot be debugged by reasoning about code alone, so captured step-level data is needed."
                }
            ]
        },
    },
    {
        id: 'kubernetes',
        type: 'skill',
        data: {
            id: 'kubernetes',
            title: 'Kubernetes',
            description: 'Container orchestration, deployments, services, and scaling at production level.',
            tier: 'systems',
            category: 'devops',
            status: 'locked',
            prerequisites: ['docker', 'model-serving'],
            xpReward: 500,
            resources: [
                { label: 'Kubernetes Docs', url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/', type: 'course' },
                { label: 'K8s the Hard Way', url: 'https://github.com/kelseyhightower/kubernetes-the-hard-way', type: 'lab' },
                { label: 'Kubernetes Components', url: 'https://kubernetes.io/docs/concepts/overview/components/', type: 'article' }
            ],
            quiz: [
                {
                    question: "What is a Pod in Kubernetes?",
                    options: ["A storage volume", "The smallest deployable unit", "A network policy", "A user role"],
                    correctIndex: 1
                },
                {
                    question: "Which component manages cluster state?",
                    options: ["kubelet", "etcd", "kubectl", "kube-proxy"],
                    correctIndex: 1
                },
                {
                    question: "What does a Deployment manage in Kubernetes?",
                    options: ["The physical servers in a data center", "A desired number of identical Pod replicas and their rolling updates", "The DNS records of the cluster", "The container image build process"],
                    correctIndex: 1,
                    explanation: "A Deployment declares the desired state and a controller reconciles replicas and rollouts to match it."
                },
                {
                    question: "What is the purpose of a Service?",
                    options: ["To encrypt secrets at rest", "To store persistent files for a Pod", "To schedule Pods onto specific nodes", "To give a stable network endpoint that load-balances across a set of Pods"],
                    correctIndex: 3,
                    explanation: "Pods are ephemeral with changing IPs, so a Service provides a stable address and routing to the matching Pods."
                },
                {
                    question: "What does the Horizontal Pod Autoscaler do?",
                    options: ["Increases the CPU of one running container in place", "Moves Pods between clusters automatically", "Adjusts the number of Pod replicas based on observed metrics such as CPU use", "Resizes the persistent volumes on demand"],
                    correctIndex: 2,
                    explanation: "HPA scales out or in by changing the replica count to track a target metric."
                }
            ]
        },
    },
    {
        id: 'cicd',
        type: 'skill',
        data: {
            id: 'cicd',
            title: 'CI/CD Pipelines',
            description: 'Automated testing, building, and deployment with GitHub Actions, Jenkins.',
            tier: 'systems',
            category: 'devops',
            status: 'locked',
            prerequisites: ['docker', 'testing-quality'],
            xpReward: 300,
            resources: [
                { label: 'GitHub Actions', url: 'https://docs.github.com/en/actions', type: 'article' },
                { label: 'CI/CD Best Practices', url: 'https://www.atlassian.com/continuous-delivery/principles/continuous-integration-vs-delivery-vs-deployment', type: 'article' },
                { label: 'Continuous Integration (Martin Fowler)', url: 'https://martinfowler.com/articles/continuousIntegration.html', type: 'article' }
            ],
            quiz: [
                {
                    question: "What does CI stand for?",
                    options: ["Code Integration", "Continuous Integration", "Container Instance", "Compiled Instructions"],
                    correctIndex: 1
                },
                {
                    question: "What typically triggers a CI pipeline?",
                    options: ["Manual button click", "Push to repository", "Server reboot", "User login"],
                    correctIndex: 1
                },
                {
                    question: "What is the key difference between continuous delivery and continuous deployment?",
                    options: ["Delivery skips testing while deployment includes it", "Delivery keeps code releasable with a manual release step, while deployment releases every passing change automatically", "Delivery is for databases while deployment is for frontends", "There is no difference between the two terms"],
                    correctIndex: 1,
                    explanation: "Both automate the pipeline, but only continuous deployment removes the human approval before production."
                },
                {
                    question: "Why should CI builds run on a clean, reproducible environment?",
                    options: ["So results do not depend on one developer's machine state and failures can be trusted", "So builds always take longer to finish", "So tests can be skipped when they pass locally", "So secrets can be printed in the logs"],
                    correctIndex: 0,
                    explanation: "Reproducible runners make a green build mean the same thing for everyone."
                },
                {
                    question: "What is a sensible reason to cache dependencies in a pipeline?",
                    options: ["To skip running the test suite", "To make deployments bypass review", "To shorten build time by avoiding re-downloading unchanged packages", "To store passwords between runs"],
                    correctIndex: 2,
                    explanation: "Caching keyed on the lockfile speeds up runs while still refreshing when dependencies change."
                }
            ]
        },
    },
    {
        id: 'cloud-platforms',
        type: 'skill',
        data: {
            id: 'cloud-platforms',
            title: 'Cloud Platforms',
            description: 'AWS, Vercel, Railway. Deploying and scaling web applications globally.',
            tier: 'systems',
            category: 'devops',
            status: 'locked',
            prerequisites: ['nextjs-app', 'docker'],
            xpReward: 400,
            resources: [
                { label: 'AWS Getting Started', url: 'https://aws.amazon.com/getting-started/', type: 'course' },
                { label: 'Vercel Docs', url: 'https://vercel.com/docs', type: 'article' },
                { label: 'AWS Well-Architected Framework', url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html', type: 'article' }
            ],
            quiz: [
                {
                    question: "What service is ideal for serverless Next.js deployment?",
                    options: ["EC2", "Vercel", "S3", "DynamoDB"],
                    correctIndex: 1
                },
                {
                    question: "What does CDN stand for?",
                    options: ["Code Distribution Network", "Content Delivery Network", "Cloud Data Node", "Central Database Network"],
                    correctIndex: 1
                },
                {
                    question: "In the cloud shared responsibility model, who secures the customer's application code and data?",
                    options: ["The domain registrar", "The cloud provider alone", "The end users of the app", "The customer"],
                    correctIndex: 3,
                    explanation: "Providers secure the underlying infrastructure, while customers remain responsible for what they run and store on it."
                },
                {
                    question: "What is a main advantage of deploying to multiple regions or edge locations?",
                    options: ["Guaranteed zero cost for traffic", "Lower latency for users and resilience if one location fails", "Automatic removal of the need for backups", "Faster compile times for the code"],
                    correctIndex: 1,
                    explanation: "Serving closer to users cuts round-trip time, and spreading across locations limits the blast radius of an outage."
                },
                {
                    question: "What does 'serverless' mean for a function-based deployment?",
                    options: ["There are no servers anywhere in the system", "The code runs only in the user's browser", "You do not manage servers, and capacity scales with requests and is billed by usage", "You must provision a fixed pool of VMs in advance"],
                    correctIndex: 2,
                    explanation: "Servers still exist, but the provider handles provisioning and scaling so you pay per execution."
                }
            ]
        },
    },
    {
        id: 'security',
        type: 'skill',
        data: {
            id: 'security',
            title: 'Security Best Practices',
            description: 'OWASP Top 10, XSS/CSRF protection, secure headers, and threat modeling.',
            tier: 'systems',
            category: 'backend',
            status: 'locked',
            prerequisites: ['authentication', 'rest-api'],
            xpReward: 400,
            resources: [
                { label: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/', type: 'article' },
                { label: 'Web Security Academy', url: 'https://portswigger.net/web-security', type: 'course' },
                { label: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', type: 'article' }
            ],
            quiz: [
                {
                    question: "What does XSS stand for?",
                    options: ["Extra Security System", "Cross-Site Scripting", "XML Security Standard", "Extension Service Support"],
                    correctIndex: 1
                },
                {
                    question: "Which HTTP header helps prevent clickjacking?",
                    options: ["Content-Type", "X-Frame-Options", "Authorization", "Cache-Control"],
                    correctIndex: 1
                },
                {
                    question: "What is the most reliable defense against SQL injection?",
                    options: ["Hiding the database port number", "Parameterized queries (prepared statements)", "Removing all quote characters from the page", "Encoding the whole response in Base64"],
                    correctIndex: 1,
                    explanation: "Parameterization keeps user data separate from SQL code so input can never change the query structure."
                },
                {
                    question: "What is the purpose of a CSRF token?",
                    options: ["To prove a state-changing request came from your own site, not a forged cross-site request", "To encrypt the password in transit", "To speed up session lookups", "To prevent users from opening many tabs"],
                    correctIndex: 0,
                    explanation: "A secret per-session token that attackers cannot read or guess blocks forged requests that rely on automatically sent cookies."
                },
                {
                    question: "What does the principle of least privilege recommend?",
                    options: ["Giving every service admin rights for simplicity", "Sharing one credential across the team", "Granting each user or service only the access it needs", "Disabling logging to reduce exposure"],
                    correctIndex: 2,
                    explanation: "Limiting permissions reduces the damage when an account or component is compromised."
                }
            ]
        },
    },
    {
        id: 'react-native',
        type: 'skill',
        data: {
            id: 'react-native',
            title: 'React Native',
            description: 'Build native mobile apps for iOS/Android using React.',
            tier: 'systems',
            category: 'frontend',
            status: 'locked',
            prerequisites: ['react-core', 'typescript'],
            xpReward: 500,
            resources: [
                { label: 'React Native Docs', url: 'https://reactnative.dev/docs/getting-started', type: 'course' },
                { label: 'Expo Documentation', url: 'https://docs.expo.dev/', type: 'article' },
                { label: 'Core Components and Native Components', url: 'https://reactnative.dev/docs/intro-react-native-components', type: 'article' }
            ],
            quiz: [
                {
                    question: "What replaces <div> in React Native?",
                    options: ["<Container>", "<View>", "<Box>", "<Panel>"],
                    correctIndex: 1
                },
                {
                    question: "Which tool simplifies React Native development?",
                    options: ["Next.js", "Vite", "Expo", "Webpack"],
                    correctIndex: 2
                },
                {
                    question: "How does React Native render UI on a device?",
                    options: ["It compiles React to Java only", "It embeds a full web page for each screen", "It converts components to HTML canvas drawings", "It maps React components to real native platform views"],
                    correctIndex: 3,
                    explanation: "Core components like View and Text are backed by native UIView on iOS and Android View on Android."
                },
                {
                    question: "Which component is used for efficiently rendering long scrolling lists?",
                    options: ["ScrollView with every item mounted", "FlatList", "ListBox", "TableView2"],
                    correctIndex: 1,
                    explanation: "FlatList renders only items near the viewport, whereas ScrollView mounts all children at once."
                },
                {
                    question: "How do you style components in React Native?",
                    options: ["With external CSS files linked in a head tag", "With HTML style attributes in strings", "With JavaScript style objects, typically via StyleSheet, using Flexbox layout", "With SCSS imported through a link element"],
                    correctIndex: 2,
                    explanation: "React Native has no CSS engine; styles are JS objects that follow a CSS-like subset with Flexbox."
                }
            ]
        },
    },
    {
        id: 'microservices',
        type: 'skill',
        data: {
            id: 'microservices',
            title: 'Microservices Architecture',
            description: 'Service decomposition, API gateways, message queues, and distributed systems.',
            tier: 'systems',
            category: 'backend',
            status: 'locked',
            prerequisites: ['rest-api', 'docker', 'kubernetes'],
            xpReward: 600,
            resources: [
                { label: 'Microservices.io', url: 'https://microservices.io/', type: 'article' },
                { label: 'Building Microservices', url: 'https://www.oreilly.com/library/view/building-microservices-2nd/9781492034018/', type: 'course' },
                { label: 'Microservices (Martin Fowler)', url: 'https://martinfowler.com/articles/microservices.html', type: 'article' }
            ],
            quiz: [
                {
                    question: "What is a key benefit of microservices?",
                    options: ["Simpler codebase", "Independent deployment and scaling", "Fewer servers needed", "No need for databases"],
                    correctIndex: 1
                },
                {
                    question: "Which pattern helps services communicate asynchronously?",
                    options: ["REST", "Message Queue", "SQL Joins", "SSH"],
                    correctIndex: 1
                },
                {
                    question: "What does the 'database per service' pattern aim to achieve?",
                    options: ["Faster joins across all services", "Loose coupling, so each service owns its data and can change its schema independently", "A single shared schema for easy reporting", "Removing the need for any network calls"],
                    correctIndex: 1,
                    explanation: "Private data stores prevent hidden coupling through a shared schema, at the cost of needing other ways to query across services."
                },
                {
                    question: "What is the role of a circuit breaker between services?",
                    options: ["To stop calling a failing dependency for a while so failures do not cascade", "To encrypt traffic between services", "To merge two services into one deployment", "To retry every failed call forever"],
                    correctIndex: 0,
                    explanation: "After repeated failures the breaker fails fast, giving the dependency time to recover and protecting callers' resources."
                },
                {
                    question: "What is a main cost of adopting microservices compared to a monolith?",
                    options: ["Inability to use more than one programming language", "Loss of the ability to scale parts independently", "Added operational and distributed-systems complexity such as network failures and data consistency", "A requirement to use a single shared database"],
                    correctIndex: 2,
                    explanation: "Splitting into networked services brings latency, partial failure, and consistency challenges that in-process calls avoid."
                }
            ]
        },
    },
    {
        id: 'state-machines',
        type: 'skill',
        data: {
            id: 'state-machines',
            title: 'State Machines',
            description: 'Model complex UI and workflow logic with finite state machines (XState).',
            tier: 'frontend-2',
            category: 'frontend',
            status: 'locked',
            prerequisites: ['zustand', 'typescript'],
            xpReward: 250,
            resources: [
                { label: 'XState Docs', url: 'https://stately.ai/docs/xstate', type: 'article' },
                { label: 'State Machines in React', url: 'https://kentcdodds.com/blog/implementing-a-simple-state-machine-library-in-javascript', type: 'article' },
                { label: 'Statecharts: a visual formalism', url: 'https://statecharts.dev/', type: 'article' }
            ],
            quiz: [
                {
                    question: 'What problem do state machines solve best?',
                    options: [
                        'CSS layout bugs',
                        'Ambiguous UI/workflow states and transitions',
                        'Database indexing',
                        'CDN caching',
                    ],
                    correctIndex: 1,
                },
                {
                    question: 'In a finite state machine, events typically cause…',
                    options: ['Random renders', 'Transitions between defined states', 'SQL queries', 'DNS lookups'],
                    correctIndex: 1,
                },
                {
                    question: "What is a 'guard' on a transition?",
                    options: ["A CSS rule that hides a state", "A condition that must be true for the transition to be taken", "A database lock on the state", "A log message emitted on entry"],
                    correctIndex: 1,
                    explanation: "Guards let the same event lead to different outcomes depending on context."
                },
                {
                    question: "What do statecharts add to basic finite state machines?",
                    options: ["Automatic database persistence", "Random state selection", "Unlimited numbers of simultaneous events", "Hierarchical (nested) and parallel states"],
                    correctIndex: 3,
                    explanation: "Nesting and parallel regions keep large machines manageable and avoid an explosion in the number of states."
                },
                {
                    question: "Why does a state machine make impossible UI states easier to avoid?",
                    options: ["It forces every component to re-render constantly", "It stores each boolean flag in a separate variable", "Only the explicitly defined transitions are allowed, so invalid combinations cannot occur", "It disables all user events"],
                    correctIndex: 2,
                    explanation: "Compared with several independent booleans, a single explicit state rules out contradictory combinations like loading and error at once."
                }
            ],
        },
    },
    {
        id: 'drizzle-orm',
        type: 'skill',
        data: {
            id: 'drizzle-orm',
            title: 'Drizzle ORM',
            description: 'Type-safe SQL with schema-first modeling for PostgreSQL and beyond.',
            tier: 'backend-data',
            category: 'backend',
            status: 'locked',
            prerequisites: ['postgresql', 'node-runtime', 'typescript'],
            xpReward: 300,
            resources: [
                { label: 'Drizzle Docs', url: 'https://orm.drizzle.team/docs/overview', type: 'article' },
                { label: 'Drizzle with Neon', url: 'https://orm.drizzle.team/docs/get-started-postgresql', type: 'lab' },
                { label: 'Drizzle Schema Declaration', url: 'https://orm.drizzle.team/docs/sql-schema-declaration', type: 'article' }
            ],
            quiz: [
                {
                    question: 'What is a primary benefit of Drizzle ORM?',
                    options: [
                        'NoSQL only',
                        'Type-safe SQL close to the metal',
                        'Replaces React',
                        'Automatic UI generation',
                    ],
                    correctIndex: 1,
                },
                {
                    question: 'Drizzle schemas are typically defined as…',
                    options: ['CSS classes', 'TypeScript table definitions', 'YAML Kubernetes manifests', 'GraphQL scalars'],
                    correctIndex: 1,
                },
                {
                    question: "What does drizzle-kit generate from schema changes?",
                    options: ["React components", "SQL migration files", "Docker images", "OpenAPI clients"],
                    correctIndex: 1,
                    explanation: "drizzle-kit diffs the TypeScript schema and emits SQL migrations to apply to the database."
                },
                {
                    question: "How does Drizzle give type safety for query results?",
                    options: ["Result types are inferred from the TypeScript schema definition", "Types are read from the database at runtime only", "Types are written by hand for each query", "Results are always typed as any"],
                    correctIndex: 0,
                    explanation: "Because tables are defined in TypeScript, select and insert types are inferred without codegen."
                },
                {
                    question: "What is a benefit of Drizzle's SQL-like query builder?",
                    options: ["It hides all SQL so developers never see it", "It only supports NoSQL document stores", "Queries map closely to the SQL that runs, which makes performance easier to reason about", "It loads full object graphs lazily by default"],
                    correctIndex: 2,
                    explanation: "A thin layer over SQL avoids the surprises, such as hidden N+1 queries, that heavier ORMs can introduce."
                }
            ],
        },
    },
    {
        id: 'accessibility',
        type: 'skill',
        data: {
            id: 'accessibility',
            title: 'Web Accessibility',
            description: 'WCAG fundamentals, keyboard nav, ARIA patterns, and inclusive UI craft.',
            tier: 'frontend-2',
            category: 'frontend',
            status: 'locked',
            prerequisites: ['web-standards', 'react-core'],
            xpReward: 220,
            resources: [
                { label: 'WCAG Overview', url: 'https://www.w3.org/WAI/standards-guidelines/wcag/', type: 'article' },
                { label: 'A11y Project Checklist', url: 'https://www.a11yproject.com/checklist/', type: 'lab' },
                { label: 'Accessibility on the web (MDN)', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility', type: 'course' }
            ],
            quiz: [
                {
                    question: 'What does WCAG stand for?',
                    options: [
                        'Web Content Accessibility Guidelines',
                        'Wide Component API Guide',
                        'Webpack Config Automation Group',
                        'Writable CSS Attribute Grammar',
                    ],
                    correctIndex: 0,
                },
                {
                    question: 'Which practice helps keyboard users most?',
                    options: [
                        'Removing focus outlines',
                        'Visible focus states and logical tab order',
                        'Auto-playing video',
                        'Hover-only menus with no focus path',
                    ],
                    correctIndex: 1,
                },
                {
                    question: "When should you use ARIA attributes?",
                    options: ["Never, because screen readers ignore them", "Always, instead of semantic HTML", "Only to change visual appearance", "When native HTML elements cannot express the needed role or state"],
                    correctIndex: 3,
                    explanation: "The first rule of ARIA is to prefer native elements like button, and add ARIA only to fill gaps."
                },
                {
                    question: "What is the minimum text contrast ratio WCAG AA requires for normal body text?",
                    options: ["2 to 1", "4.5 to 1", "3 to 1 for all text", "10 to 1"],
                    correctIndex: 1,
                    explanation: "WCAG 2 AA sets 4.5:1 for normal text and relaxes it to 3:1 for large text."
                },
                {
                    question: "Why should images that convey information have alt text?",
                    options: ["It makes the image load faster", "It is needed to resize the image in CSS", "It prevents the image from being copied", "Screen readers announce it so non-visual users get the same information"],
                    correctIndex: 3,
                    explanation: "Alt text is the text alternative that assistive technology exposes in place of the image."
                }
            ],
        },
    },
    {
        id: 'redis-caching',
        type: 'skill',
        data: {
            id: 'redis-caching',
            title: 'Redis & Caching',
            description: 'In-memory caching, rate limits, sessions, and cache invalidation strategies.',
            tier: 'backend-data',
            category: 'backend',
            status: 'locked',
            prerequisites: ['node-runtime', 'rest-api'],
            xpReward: 280,
            resources: [
                { label: 'Redis University', url: 'https://university.redis.io/', type: 'course' },
                { label: 'Redis Data Types', url: 'https://redis.io/docs/latest/develop/data-types/', type: 'article' }
            ],
            quiz: [
                {
                    question: 'Redis is best described as…',
                    options: [
                        'An in-memory data store often used for caching',
                        'A CSS preprocessor',
                        'A React renderer',
                        'A Kubernetes scheduler',
                    ],
                    correctIndex: 0,
                },
                {
                    question: 'What is cache stampede?',
                    options: [
                        'Too many CDN regions',
                        'Many clients rebuilding the same expired cache at once',
                        'SSL handshake failure',
                        'Git merge conflict',
                    ],
                    correctIndex: 1,
                },
                {
                    question: "In the cache-aside pattern, what happens on a cache miss?",
                    options: ["The cache reads the database on its own schedule", "The app reads from the database, then stores the result in the cache", "The request fails with an error", "The app writes to the cache only and skips the database"],
                    correctIndex: 1,
                    explanation: "Cache-aside has the application own both lookup and population of the cache."
                },
                {
                    question: "What does setting a TTL on a Redis key do?",
                    options: ["It makes the key expire and be removed after the given time", "It encrypts the key's value", "It copies the key to disk immediately", "It locks the key for other clients"],
                    correctIndex: 0,
                    explanation: "Expiry bounds staleness and memory use by letting old entries drop out automatically."
                },
                {
                    question: "Which Redis feature suits a fixed-window rate limiter?",
                    options: ["Storing each request in a separate database table", "Using LRANGE on an unbounded list forever", "Atomic INCR on a key that expires at the end of the window", "Running a full KEYS scan on every request"],
                    correctIndex: 2,
                    explanation: "INCR is atomic, and an expiring counter resets itself, so concurrent requests are counted correctly."
                }
            ],
        },
    },
    {
        id: 'system-design',
        type: 'skill',
        data: {
            id: 'system-design',
            title: 'System Design',
            description: 'Capacity planning, trade-offs, and designing reliable distributed applications.',
            tier: 'systems',
            category: 'cs',
            status: 'locked',
            prerequisites: ['rest-api', 'docker', 'postgresql'],
            xpReward: 450,
            resources: [
                { label: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', type: 'article' },
                { label: 'ByteByteGo', url: 'https://bytebytego.com/', type: 'course' },
                { label: 'Google SRE Book', url: 'https://sre.google/sre-book/table-of-contents/', type: 'article' }
            ],
            quiz: [
                {
                    question: 'Horizontal scaling primarily means…',
                    options: [
                        'Adding more machines/instances',
                        'Buying a faster single CPU',
                        'Compressing images',
                        'Deleting indexes',
                    ],
                    correctIndex: 0,
                },
                {
                    question: 'CAP theorem forces a trade-off between…',
                    options: [
                        'CSS, API, and Python',
                        'Consistency, Availability, and Partition tolerance',
                        'Cache, Auth, and Proxies',
                        'CPU, RAM, and Disk',
                    ],
                    correctIndex: 1,
                },
                {
                    question: "What is the main purpose of a load balancer?",
                    options: ["To encrypt the database at rest", "To store user sessions permanently", "To compile source code", "To distribute incoming requests across multiple servers"],
                    correctIndex: 3,
                    explanation: "Spreading traffic avoids overloading one instance and allows failed instances to be bypassed."
                },
                {
                    question: "Why add a message queue between two components?",
                    options: ["To guarantee each call returns instantly with a result", "To decouple them and absorb bursts by processing work asynchronously", "To remove the need for retries", "To make all operations strictly synchronous"],
                    correctIndex: 1,
                    explanation: "A queue buffers work so producers and consumers can scale and fail independently."
                },
                {
                    question: "Under a network partition, a system that chooses availability over consistency will...",
                    options: ["Refuse all requests until the partition heals", "Lose all stored data permanently", "Keep responding, possibly with stale or divergent data", "Switch to a single-node mode automatically with no trade-offs"],
                    correctIndex: 2,
                    explanation: "In CAP terms an AP system keeps serving requests during a partition and reconciles differences later."
                }
            ],
        },
    },
    {
        id: 'terraform-iac',
        type: 'skill',
        data: {
            id: 'terraform-iac',
            title: 'Terraform / IaC',
            description: 'Infrastructure as code: declarative cloud resources, state, and modules.',
            tier: 'systems',
            category: 'devops',
            status: 'locked',
            prerequisites: ['cloud-platforms', 'docker'],
            xpReward: 400,
            resources: [
                { label: 'Terraform Tutorials', url: 'https://developer.hashicorp.com/terraform/tutorials', type: 'course' },
                { label: 'IaC Best Practices', url: 'https://www.hashicorp.com/resources/what-is-infrastructure-as-code', type: 'article' },
                { label: 'Terraform State', url: 'https://developer.hashicorp.com/terraform/language/state', type: 'article' }
            ],
            quiz: [
                {
                    question: 'Terraform state primarily tracks…',
                    options: [
                        'React component props',
                        'Real-world infrastructure mapped to config',
                        'Browser cookies',
                        'NPM lockfiles',
                    ],
                    correctIndex: 1,
                },
                {
                    question: 'What does `terraform plan` do?',
                    options: [
                        'Destroys all resources',
                        'Shows the execution plan without applying',
                        'Commits git changes',
                        'Builds a Docker image',
                    ],
                    correctIndex: 1,
                },
                {
                    question: "What does 'declarative' mean in Terraform?",
                    options: ["You write each API call in order by hand", "You describe the desired end state and Terraform works out the steps to reach it", "You must run shell scripts for every change", "You can only create resources, never update them"],
                    correctIndex: 1,
                    explanation: "Terraform compares configuration with state and computes the needed changes itself."
                },
                {
                    question: "Why store Terraform state in a remote backend with locking?",
                    options: ["To share state safely and prevent concurrent runs from corrupting it", "To make plans run without any provider", "To avoid writing configuration files", "To hide resources from the cloud console"],
                    correctIndex: 0,
                    explanation: "Remote state lets teams collaborate, and locks stop two applies from modifying the same infrastructure at once."
                },
                {
                    question: "What is a Terraform module?",
                    options: ["A running cloud virtual machine", "A lock on the state file", "A reusable group of resources packaged together with inputs and outputs", "A plugin that replaces the CLI"],
                    correctIndex: 2,
                    explanation: "Modules let you encapsulate and reuse infrastructure patterns across configurations."
                }
            ],
        },
    },
    {
        id: 'data-structures',
        type: 'skill',
        data: {
            id: 'data-structures',
            title: 'Data Structures',
            description: 'Arrays, hash maps, trees, graphs — pick the right structure under pressure.',
            tier: 'foundation',
            category: 'cs',
            status: 'locked',
            prerequisites: ['es-next', 'python-core'],
            xpReward: 200,
            resources: [
                { label: 'VisuAlgo', url: 'https://visualgo.net/en', type: 'lab' },
                { label: 'Big-O Cheat Sheet', url: 'https://www.bigocheatsheet.com/', type: 'article' },
                { label: 'Keyed collections: Map and Set (MDN)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections', type: 'article' }
            ],
            quiz: [
                {
                    question: 'Average lookup time for a well-sized hash map is…',
                    options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'],
                    correctIndex: 1,
                },
                {
                    question: 'Which structure is best for BFS on an unweighted graph?',
                    options: ['Stack', 'Queue', 'Heap only', 'Linked list only'],
                    correctIndex: 1,
                },
                {
                    question: "When is a stack the natural choice?",
                    options: ["When you need constant-time random access by index", "When you need first-in, first-out processing", "When you need keys sorted at all times", "When you need last-in, first-out access, such as undo history or call tracking"],
                    correctIndex: 3,
                    explanation: "A stack pops the most recently pushed item first, which matches nested or reversible operations."
                },
                {
                    question: "What makes a balanced binary search tree faster than an unsorted array for lookups?",
                    options: ["It stores every item in a hash bucket", "Each comparison discards about half the remaining items, giving O(log n) search", "It keeps items in insertion order only", "It needs no comparisons at all"],
                    correctIndex: 1,
                    explanation: "Ordering plus balance bounds the tree height to log n."
                },
                {
                    question: "Which structure best models a social network of friendships?",
                    options: ["A graph", "A stack", "A single sorted array", "A queue"],
                    correctIndex: 0,
                    explanation: "Entities with arbitrary pairwise connections are naturally nodes and edges."
                }
            ],
        },
    },
    {
        id: 'algorithms-basics',
        type: 'skill',
        data: {
            id: 'algorithms-basics',
            title: 'Algorithms Basics',
            description: 'Sorting, searching, recursion, and complexity trade-offs you can explain aloud.',
            tier: 'frontend-2',
            category: 'cs',
            status: 'locked',
            prerequisites: ['data-structures'],
            xpReward: 250,
            resources: [
                { label: 'Algorithms, 4th ed.', url: 'https://algs4.cs.princeton.edu/home/', type: 'course' },
                { label: 'NeetCode roadmap', url: 'https://neetcode.io/', type: 'lab' },
                { label: 'Algorithms by Jeff Erickson', url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/', type: 'course' }
            ],
            quiz: [
                {
                    question: 'Binary search requires the input to be…',
                    options: ['Random', 'Sorted', 'A graph', 'Encrypted'],
                    correctIndex: 1,
                },
                {
                    question: 'Merge sort’s typical time complexity is…',
                    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'],
                    correctIndex: 1,
                },
                {
                    question: "Every correct recursive function needs which two parts?",
                    options: ["A loop and a global counter", "A base case and a recursive step that moves toward it", "A hash map and a queue", "Two return types and a sentinel"],
                    correctIndex: 1,
                    explanation: "Without a base case recursion never ends, and without progress toward it the base case is never reached."
                },
                {
                    question: "What does Big-O notation describe?",
                    options: ["The version of the language used", "The exact seconds a program takes on one machine", "The number of lines in the source code", "How runtime or memory grows as input size grows"],
                    correctIndex: 3,
                    explanation: "It captures growth rate and ignores constants, so algorithms can be compared independently of hardware."
                },
                {
                    question: "Why is O(n log n) sorting generally preferred to O(n\u00b2) for large inputs?",
                    options: ["It uses no memory at all", "It works only on already sorted data", "It grows much more slowly, so it scales to far larger inputs", "It is always faster for tiny inputs too"],
                    correctIndex: 2,
                    explanation: "At a million items n\u00b2 is about fifty thousand times larger than n log n."
                }
            ],
        },
    },
    {
        id: 'sql-analytics',
        type: 'skill',
        data: {
            id: 'sql-analytics',
            title: 'SQL Analytics',
            description: 'Window functions, CTEs, and analytical queries for product and ops questions.',
            tier: 'backend-data',
            category: 'data',
            status: 'locked',
            prerequisites: ['postgresql'],
            xpReward: 280,
            resources: [
                { label: 'SQL Tutorial', url: 'https://www.thoughtspot.com/sql-tutorial', type: 'course' },
                { label: 'PostgreSQL Window Functions', url: 'https://www.postgresql.org/docs/current/tutorial-window.html', type: 'article' },
                { label: 'PostgreSQL WITH Queries (CTEs)', url: 'https://www.postgresql.org/docs/current/queries-with.html', type: 'article' }
            ],
            quiz: [
                {
                    question: 'ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at) is a…',
                    options: ['Primary key', 'Window function', 'Foreign key', 'Trigger'],
                    correctIndex: 1,
                },
                {
                    question: 'A CTE is typically introduced with…',
                    options: ['WITH', 'HAVING', 'LIMIT', 'VACUUM'],
                    correctIndex: 0,
                },
                {
                    question: "How does a window function differ from GROUP BY?",
                    options: ["It collapses each group into a single row", "It computes over related rows while keeping every input row in the output", "It can only be used in the WHERE clause", "It requires a separate table per group"],
                    correctIndex: 1,
                    explanation: "Window functions add per-row calculations without reducing the number of rows returned."
                },
                {
                    question: "Which window function pulls a value from the previous row in an ordered partition?",
                    options: ["LAG()", "NTILE()", "COALESCE()", "EXTRACT()"],
                    correctIndex: 0,
                    explanation: "LAG looks back a given number of rows, useful for period-over-period comparisons."
                },
                {
                    question: "What is a good reason to use a CTE?",
                    options: ["To permanently store the result on disk", "To skip query planning altogether", "To name an intermediate result and make a long query easier to read", "To grant permissions to other users"],
                    correctIndex: 2,
                    explanation: "CTEs break complex logic into readable named steps within a single statement."
                }
            ],
        },
    },
    {
        id: 'data-visualization',
        type: 'skill',
        data: {
            id: 'data-visualization',
            title: 'Data Visualization',
            description: 'Charts that tell the truth — encodings, accessibility, and dashboard craft.',
            tier: 'backend-data',
            category: 'data',
            status: 'locked',
            prerequisites: ['sql-analytics', 'react-core'],
            xpReward: 260,
            resources: [
                { label: 'Fundamentals of Data Visualization', url: 'https://clauswilke.com/dataviz/', type: 'article' },
                { label: 'Observable Plot', url: 'https://observablehq.com/plot/', type: 'lab' },
                { label: 'From Data to Viz', url: 'https://www.data-to-viz.com/', type: 'article' }
            ],
            quiz: [
                {
                    question: 'Encoding quantity with color hue alone is risky because…',
                    options: [
                        'Hue is not ordered and fails for many color-vision deficiencies',
                        'Browsers cannot render color',
                        'SQL cannot store color',
                        'CSS forbids it',
                    ],
                    correctIndex: 0,
                },
                {
                    question: 'A good default for comparing categories is often a…',
                    options: ['3D pie chart', 'Bar chart', 'Word cloud', 'Radar chart of 20 metrics'],
                    correctIndex: 1,
                },
                {
                    question: "Why should bar chart value axes normally start at zero?",
                    options: ["Because software cannot draw other baselines", "Bar length encodes value, so a truncated axis exaggerates differences", "Because bars must always be the same color", "Because it makes the chart load faster"],
                    correctIndex: 1,
                    explanation: "Truncating the baseline makes small differences look large and misleads the reader."
                },
                {
                    question: "Which chart is best suited to showing a trend over time?",
                    options: ["A stacked 3D bar", "A pie chart", "A word cloud", "A line chart"],
                    correctIndex: 3,
                    explanation: "Lines emphasize continuity and slope across ordered time points."
                },
                {
                    question: "What does a good chart title or annotation do?",
                    options: ["Repeats the axis labels exactly", "Hides the data source", "States the takeaway so readers need not guess the message", "Adds decoration to fill space"],
                    correctIndex: 2,
                    explanation: "Direct labeling and informative titles guide interpretation and reduce misreading."
                }
            ],
        },
    },
    {
        id: 'networking-basics',
        type: 'skill',
        data: {
            id: 'networking-basics',
            title: 'Networking Basics',
            description: 'DNS, TLS, TCP/UDP, and how packets become product latency.',
            tier: 'foundation',
            category: 'cs',
            status: 'locked',
            prerequisites: ['http-fundamentals'],
            xpReward: 180,
            resources: [
                { label: 'High Performance Browser Networking', url: 'https://hpbn.co/', type: 'article' },
                { label: 'Cloudflare Learning Center', url: 'https://www.cloudflare.com/learning/', type: 'course' },
                { label: 'Transport Layer Security (MDN)', url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security', type: 'article' }
            ],
            quiz: [
                {
                    question: 'TLS primarily provides…',
                    options: [
                        'Database indexing',
                        'Encryption and authenticity for connections',
                        'CSS compression',
                        'Git history rewriting',
                    ],
                    correctIndex: 1,
                },
                {
                    question: 'DNS resolves…',
                    options: ['CSS selectors', 'Hostnames to IP addresses', 'SQL joins', 'React props'],
                    correctIndex: 1,
                },
                {
                    question: "What is a key difference between TCP and UDP?",
                    options: ["TCP provides reliable ordered delivery, while UDP sends datagrams without guarantees", "UDP guarantees delivery and TCP does not", "TCP works only for DNS and UDP only for web", "They are identical except for port numbers"],
                    correctIndex: 0,
                    explanation: "TCP adds a handshake, acknowledgements, and retransmission, while UDP trades them for lower overhead."
                },
                {
                    question: "Why does the TLS handshake add latency to the first request?",
                    options: ["The browser has to download the whole site first", "Client and server must exchange messages to agree on keys before sending data", "DNS must be turned off during encryption", "The packets must be compressed twice"],
                    correctIndex: 1,
                    explanation: "Extra round trips to negotiate parameters and keys come before application data, which is why connection reuse helps."
                },
                {
                    question: "What does a DNS TTL control?",
                    options: ["How fast a server may respond", "How many hops a packet may take", "How long a TLS certificate is valid", "How long a resolver may cache the answer before asking again"],
                    correctIndex: 3,
                    explanation: "A longer TTL cuts lookups but slows the spread of record changes."
                }
            ],
        },
    },
];


// --- AUTO-LAYOUT ALGORITHM ---
// Uses ELK.js for optimal hierarchical layout with edge crossing minimization.
// Fallback barycenter heuristic is used for initial synchronous render.

import { applyElkLayout, applyFallbackLayout } from './elk-layout';

/**
 * Get raw skill nodes without positions (for ELK layout).
 */
export const getRawSkillNodes = (): SkillNode[] => {
    return RAW_SKILLS.map(skill => ({
        ...skill,
        position: { x: 0, y: 0 },
    } as SkillNode));
};

/**
 * Get initial skills with synchronous fallback layout.
 * Used for immediate render before ELK layout completes.
 */
export const getInitialSkills = (): SkillNode[] => {
    const nodes = getRawSkillNodes();
    return applyFallbackLayout(nodes);
};

/**
 * Apply ELK hierarchical layout to skill nodes.
 * Returns nodes with optimized positions that minimize edge crossings.
 */
export const getElkLayoutedSkills = async (): Promise<SkillNode[]> => {
    const nodes = getRawSkillNodes();
    return applyElkLayout(nodes, INITIAL_EDGES);
};

// Auto-generate edges based on prerequisites
export const INITIAL_EDGES: Edge[] = RAW_SKILLS.flatMap(skill =>
    skill.data.prerequisites.map(reqId => ({
        id: `e-${reqId}-${skill.id}`,
        source: reqId,
        target: skill.id,
        type: 'particle', // Use our custom animated edge
        animated: false,  // Custom edge handles animation
        style: { stroke: '#4b5563', strokeWidth: 2 },
    }))
);
