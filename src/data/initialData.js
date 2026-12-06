export const INITIAL_USERS = [
  // TEACHERS (Highlighted with soft rose-crimson #E11D48 accent)
  {
    id: 'u-t1',
    role: 'teacher',
    name: 'Prof. Alexander Volkov',
    email: 'a.volkov@faculty.edu',
    title: 'Ph.D., Full Professor • Head of Department',
    department: 'Department of Theoretical Computer Science & Algorithms',
    office: 'Room 412-MB • Wed/Fri 15:00–18:00',
    bio: 'Specialist in graph theory, parameterized complexity, and distributed algorithms. Author of 4 monographs and the core Algorithms curriculum.',
    code: 'TCH-01',
    joinedAt: '2018',
  },
  {
    id: 'u-t2',
    role: 'teacher',
    name: 'Dr. Elena Sokolova',
    email: 'e.sokolova@faculty.edu',
    title: 'Ph.D., Associate Professor • Lead Lecturer',
    department: 'Department of Systems Programming & Operating Systems',
    office: 'Room 308-LB • Tue/Thu 14:00–17:00',
    bio: 'Researcher in high-load storage engines, Raft/Paxos consensus protocols, and modern operating system kernels.',
    code: 'TCH-02',
    joinedAt: '2020',
  },
  {
    id: 'u-t3',
    role: 'teacher',
    name: 'Dr. Dmitry Karpov',
    email: 'd.karpov@faculty.edu',
    title: 'Ph.D., Associate Professor • AI Lab Director',
    department: 'Department of Statistical Learning & Data Science',
    office: 'Room 519-NB • Mon/Thu 16:00–19:00',
    bio: 'Leads seminars on probabilistic graphical models, convex optimization, and mathematical foundations of deep learning.',
    code: 'TCH-03',
    joinedAt: '2019',
  },
  {
    id: 'u-t4',
    role: 'teacher',
    name: 'Irina Morozova',
    email: 'i.morozova@faculty.edu',
    title: 'Senior Lecturer • Practicum Coordinator',
    department: 'Department of Software Engineering & Verification',
    office: 'Room 214-MB • Wed 13:00–17:00',
    bio: 'Teaches courses on type systems, functional programming, formal verification, and compiler architecture.',
    code: 'TCH-04',
    joinedAt: '2021',
  },

  // STUDENTS (Clean white cards with green #059669 indicator)
  {
    id: 'u-s1',
    role: 'student',
    name: 'Alexey Smirnov',
    email: 'a.smirnov@student.faculty.edu',
    group: 'CS-221 • Year 3',
    department: 'Applied Mathematics & Computer Science',
    code: 'STD-101',
    gpa: '9.4 / 10',
  },
  {
    id: 'u-s2',
    role: 'student',
    name: 'Maria Kovaleva',
    email: 'm.kovaleva@student.faculty.edu',
    group: 'CS-221 • Year 3',
    department: 'Applied Mathematics & Computer Science',
    code: 'STD-102',
    gpa: '9.8 / 10',
  },
  {
    id: 'u-s3',
    role: 'student',
    name: 'Artem Lebedev',
    email: 'a.lebedev@student.faculty.edu',
    group: 'SE-222 • Year 3',
    department: 'Software Engineering',
    code: 'STD-103',
    gpa: '8.9 / 10',
  },
  {
    id: 'u-s4',
    role: 'student',
    name: 'Anna Novikova',
    email: 'a.novikova@student.faculty.edu',
    group: 'CS-231 • Year 2',
    department: 'Applied Mathematics & Computer Science',
    code: 'STD-104',
    gpa: '9.2 / 10',
  },
  {
    id: 'u-s5',
    role: 'student',
    name: 'Maxim Ilyin',
    email: 'm.ilyin@student.faculty.edu',
    group: 'SE-222 • Year 3',
    department: 'Software Engineering',
    code: 'STD-105',
    gpa: '8.7 / 10',
  },
  {
    id: 'u-s6',
    role: 'student',
    name: 'Daria Popova',
    email: 'd.popova@student.faculty.edu',
    group: 'CS-231 • Year 2',
    department: 'Applied Mathematics & Computer Science',
    code: 'STD-106',
    gpa: '9.6 / 10',
  },
  {
    id: 'u-s7',
    role: 'student',
    name: 'Kirill Orlov',
    email: 'k.orlov@student.faculty.edu',
    group: 'ML-241 • M.Sc. Year 1',
    department: 'Machine Learning & High-Load Systems',
    code: 'STD-107',
    gpa: '9.1 / 10',
  },
  {
    id: 'u-s8',
    role: 'student',
    name: 'Veronika Zaitseva',
    email: 'v.zaitseva@student.faculty.edu',
    group: 'CS-221 • Year 3',
    department: 'Applied Mathematics & Computer Science',
    code: 'STD-108',
    gpa: '9.5 / 10',
  },
];

export const INITIAL_SUBJECTS = [
  {
    id: 'sub-1',
    code: 'CS-301',
    title: 'Algorithms & Data Structures (Advanced Track)',
    department: 'Theoretical Computer Science',
    semester: 'Fall Semester • Mon/Wed 10:30, Room 412-MB',
    credits: '6 ECTS',
    leadTeacherId: 'u-t1',
    coTeacherIds: ['u-t4'],
    studentIds: ['u-s1', 'u-s2', 'u-s3', 'u-s4', 'u-s8'],
    description:
      'In-depth study of amortized analysis, persistent data structures, network flows, suffix automata, and approximation algorithms for NP-hard problems.',
    materials: [
      {
        id: 'mat-101',
        category: 'Lecture Note',
        code: 'NOTE-01',
        title: 'Amortized Analysis: Potential Method & Dynamic Hash Tables',
        authorId: 'u-t1',
        isoDate: '2026-10-14',
        date: 'Oct 14, 2026',
        readTime: '18 min',
        verified: true,
        summary:
          'Rigorous proof of O(1) amortized operation bounds in dynamic arrays, Fibonacci heaps, and Disjoint Set Union (DSU) structures.',
        content: `1. PROBLEM STATEMENT & THE POTENTIAL METHOD
Let a sequence of n operations OP_1, OP_2, ..., OP_n be executed on a data structure. We introduce a potential function Φ(D_i) ≥ Φ(D_0) mapping each state D_i to a non-negative real number.

We define the amortized cost of the i-th operation as:
  ĉ_i = c_i + Φ(D_i) - Φ(D_{i-1})

Summing over all operations gives an upper bound on the true total cost:
  Σ c_i = Σ ĉ_i - (Φ(D_n) - Φ(D_0)) ≤ Σ ĉ_i.

2. DISJOINT SET UNION (DSU) WITH PATH COMPRESSION & RANK
When combining union by rank and path compression, executing m queries over n elements runs in O(m · α(n)), where α(n) is the inverse Ackermann function (for all practical values n ≤ 10^80, α(n) ≤ 4).`,
        codeSnippet: `// Disjoint Set Union with path compression and union by rank (C++20)
struct DisjointSetUnion {
    std::vector<int> parent;
    std::vector<int> rank;

    explicit DisjointSetUnion(int n) : parent(n), rank(n, 0) {
        std::iota(parent.begin(), parent.end(), 0);
    }

    int find_root(int v) noexcept {
        if (v == parent[v]) return v;
        return parent[v] = find_root(parent[v]); // Path compression in O(α(n))
    }

    bool unite(int a, int b) noexcept {
        a = find_root(a);
        b = find_root(b);
        if (a == b) return false;
        if (rank[a] < rank[b]) std::swap(a, b);
        parent[b] = a;
        if (rank[a] == rank[b]) ++rank[a];
        return true;
    }
};`,
        comments: [
          {
            id: 'c-1',
            authorId: 'u-s1',
            authorName: 'Alexey Smirnov',
            group: 'CS-221 • Year 3',
            createdAt: 'Oct 15, 14:20',
            text: 'Super clear explanation of the potential function Φ(D_i)! The C++20 DSU snippet worked out-of-the-box for Task 2 in the problem set.',
          },
          {
            id: 'c-2',
            authorId: 'u-s2',
            authorName: 'Maria Kovaleva',
            group: 'CS-221 • Year 3',
            createdAt: 'Oct 15, 18:05',
            text: 'Question on section 2: for the offline dynamic connectivity problem, should we use rollback DSU without path compression so operations stay O(log n)?',
          },
        ],
      },
      {
        id: 'mat-102',
        category: 'Lab Note',
        code: 'LAB-02',
        title: 'Persistent Segment Trees & K-th Order Statistic on Subarrays',
        authorId: 'u-t1',
        isoDate: '2026-10-21',
        date: 'Oct 21, 2026',
        readTime: '25 min',
        verified: true,
        summary:
          'Practical guide to implementing partially and fully persistent data structures via Path Copying with O(log N) memory overhead per update.',
        content: `LAB OBJECTIVE:
Implement a functional (immutable) segment tree that preserves all historical versions after each point update in O(log N) time and space.

CORE IDEA (PATH COPYING):
When updating a leaf in a segment tree of depth ⌈log₂ N⌉, only the nodes along the root-to-leaf path are cloned. All unmodified subtrees are shared structurally with the previous version.`,
        codeSnippet: `struct Node {
    int count;
    const Node* left;
    const Node* right;
};

const Node* update(const Node* prev, int tl, int tr, int pos) {
    if (tl == tr) {
        return new Node{prev->count + 1, nullptr, nullptr};
    }
    int tm = tl + (tr - tl) / 2;
    if (pos <= tm) {
        return new Node{prev->count + 1, update(prev->left, tl, tm, pos), prev->right};
    } else {
        return new Node{prev->count + 1, prev->left, update(prev->right, tm + 1, tr, pos)};
    }
}`,
        comments: [
          {
            id: 'c-3',
            authorId: 'u-s8',
            authorName: 'Veronika Zaitseva',
            group: 'CS-221 • Year 3',
            createdAt: 'Oct 22, 11:40',
            text: 'Pre-allocating a flat std::vector<Node> pool instead of calling new on each update made my solution 6x faster on the judge!',
          },
        ],
      },
    ],
  },
  {
    id: 'sub-2',
    code: 'SYS-204',
    title: 'Operating Systems & Distributed Consensus',
    department: 'Systems Programming',
    semester: 'Fall Semester • Tue/Thu 14:00, Room 308-LB',
    credits: '6 ECTS',
    leadTeacherId: 'u-t2',
    coTeacherIds: [],
    studentIds: ['u-s1', 'u-s3', 'u-s5', 'u-s7'],
    description:
      'Virtual memory internals, lock-free synchronization, Linux io_uring asynchronous I/O, and replicated state machines using the Raft consensus protocol.',
    materials: [
      {
        id: 'mat-201',
        category: 'Lecture Note',
        code: 'NOTE-01',
        title: 'Memory Ordering, Acquire/Release Semantics & Lock-Free Ring Buffers',
        authorId: 'u-t2',
        isoDate: '2026-10-18',
        date: 'Oct 18, 2026',
        readTime: '22 min',
        verified: true,
        summary:
          'Hardware memory models (x86-TSO vs ARMv8 weakly ordered), happens-before relations, and designing wait-free single-producer single-consumer queues.',
        content: `1. WHY SEQUENTIAL CONSISTENCY IS EXPENSIVE
Modern CPUs use store buffers and invalidation queues. Without explicit barriers, loads and stores to distinct addresses can be reordered.

2. ACQUIRE-RELEASE SYNCHRONIZATION
A store with memory_order_release synchronizes-with a load from the same atomic variable using memory_order_acquire. All memory writes performed before the release store become visible after the acquire load.`,
        codeSnippet: `template <typename T, size_t Capacity>
class SpscRingBuffer {
    alignas(64) std::atomic<size_t> head_{0};
    alignas(64) std::atomic<size_t> tail_{0};
    std::array<T, Capacity> buffer_;
public:
    bool push(const T& item) noexcept {
        const auto current_tail = tail_.load(std::memory_order_relaxed);
        const auto next_tail = (current_tail + 1) % Capacity;
        if (next_tail == head_.load(std::memory_order_acquire)) return false;
        buffer_[current_tail] = item;
        tail_.store(next_tail, std::memory_order_release);
        return true;
    }
};`,
        comments: [
          {
            id: 'c-4',
            authorId: 'u-s3',
            authorName: 'Artem Lebedev',
            group: 'SE-222 • Year 3',
            createdAt: 'Oct 19, 16:12',
            text: 'The alignas(64) on head_ and tail_ to prevent false sharing between producer and consumer cores is a great detail.',
          },
        ],
      },
    ],
  },
  {
    id: 'sub-3',
    code: 'ML-402',
    title: 'Statistical Learning Theory & Convex Optimization',
    department: 'Statistical Learning & Data Science',
    semester: 'Fall Semester • Mon/Thu 16:00, Room 519-NB',
    credits: '5 ECTS',
    leadTeacherId: 'u-t3',
    coTeacherIds: [],
    studentIds: ['u-s2', 'u-s6', 'u-s7', 'u-s8'],
    description:
      'VC-dimension, Rademacher complexity, proximal gradient methods, Lagrangian duality, and convergence guarantees for stochastic optimization.',
    materials: [
      {
        id: 'mat-301',
        category: 'Study Note / Code',
        code: 'NOTE-01',
        title: 'Proximal Gradient Descent (ISTA / FISTA) & L1 Regularization',
        authorId: 'u-t3',
        isoDate: '2026-10-28',
        date: 'Oct 28, 2026',
        readTime: '14 min',
        verified: true,
        summary:
          'Derivation of the soft-thresholding operator for LASSO problems and Nesterov momentum acceleration achieving O(1/k²) convergence.',
        content: `COMPOSITE OPTIMIZATION PROBLEM:
Minimize F(x) = f(x) + λ ||x||₁, where f(x) is L-smooth and convex, and g(x) = λ ||x||₁ is convex but non-differentiable at zero.

SOFT-THRESHOLDING OPERATOR:
The proximal mapping prox_{α λ ||·||₁}(z) has a closed-form coordinate-wise solution:
  S_{αλ}(z_i) = sign(z_i) · max(|z_i| - αλ, 0).`,
        codeSnippet: `import numpy as np

def soft_threshold(z: np.ndarray, threshold: float) -> np.ndarray:
    return np.sign(z) * np.maximum(np.abs(z) - threshold, 0.0)

def fista_lasso(A: np.ndarray, b: np.ndarray, lam: float, steps: int = 200):
    L = np.linalg.norm(A, ord=2) ** 2
    x = np.zeros(A.shape[1])
    y = x.copy()
    t = 1.0
    for _ in range(steps):
        grad = A.T @ (A @ y - b)
        x_next = soft_threshold(y - grad / L, lam / L)
        t_next = 0.5 * (1.0 + np.sqrt(1.0 + 4.0 * t * t))
        y = x_next + ((t - 1.0) / t_next) * (x_next - x)
        x, t = x_next, t_next
    return x`,
        comments: [],
      },
    ],
  },
];
