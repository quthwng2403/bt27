/* =========================================================
   JAVA LEARNING HUB - LocalStorage & Seed Data (storage.js)
   ========================================================= */

(function (global) {
  const KEYS = {
    USERS: "jlh_users_v1",
    SESSION: "jlh_session_v1",
    EXERCISES: "jlh_exercises_v1",
    TESTS: "jlh_tests_v1",
    EXAMS: "jlh_exams_v1",
    RESULTS: "jlh_results_v1",
    COMPLETED_CHAPTERS: "jlh_completed_chapters_v1",
    COMPILER_CONFIG: "jlh_compiler_config_v1"
  };

  const DEFAULT_USERS = [
    {
      username: "teacher",
      password: "123456",
      role: "teacher",
      fullName: "ThS. Nguyễn Minh Khoa",
      studentId: "GV001",
      email: "teacher@javalearninghub.edu.vn"
    },
    {
      username: "student",
      password: "123456",
      role: "student",
      fullName: "Trần Gia Huy",
      studentId: "SV2024001",
      email: "student@javalearninghub.edu.vn"
    }
  ];

  const DEFAULT_EXERCISES = [
    {
      id: "EX001",
      title: "Tính tổng hai số nguyên",
      level: "Dễ",
      chapter: 2,
      description: "Viết chương trình Java đọc hai số nguyên a và b từ bàn phím, sau đó in ra tổng a + b.",
      inputDesc: "Gồm 2 số nguyên a, b cách nhau bởi khoảng trắng hoặc xuống dòng.",
      outputDesc: "Một số nguyên duy nhất là tổng a + b.",
      sampleInput: "5 7",
      sampleOutput: "12",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        // Viết mã xử lý tại đây\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        System.out.println(a + b);\n    }\n}`,
      testCases: [
        { input: "5 7", expectedOutput: "12", points: 2 },
        { input: "0 0", expectedOutput: "0", points: 2 },
        { input: "-10 25", expectedOutput: "15", points: 2 },
        { input: "100 250", expectedOutput: "350", points: 2 },
        { input: "-8 -12", expectedOutput: "-20", points: 2 }
      ]
    },
    {
      id: "EX002",
      title: "Kiểm tra số chẵn hay lẻ",
      level: "Dễ",
      chapter: 3,
      description: "Nhập vào một số nguyên n. In ra \"CHAN\" nếu n là số chẵn, ngược lại in ra \"LE\".",
      inputDesc: "Một số nguyên n.",
      outputDesc: "Chuỗi CHAN hoặc LE.",
      sampleInput: "8",
      sampleOutput: "CHAN",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // Kiểm tra chẵn lẻ\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n % 2 == 0) {\n            System.out.println("CHAN");\n        } else {\n            System.out.println("LE");\n        }\n    }\n}`,
      testCases: [
        { input: "8", expectedOutput: "CHAN", points: 2 },
        { input: "7", expectedOutput: "LE", points: 2 },
        { input: "0", expectedOutput: "CHAN", points: 2 },
        { input: "-4", expectedOutput: "CHAN", points: 2 },
        { input: "-9", expectedOutput: "LE", points: 2 }
      ]
    },
    {
      id: "EX003",
      title: "Tìm số lớn nhất trong 3 số",
      level: "Dễ",
      chapter: 3,
      description: "Nhập 3 số nguyên a, b, c. Hãy tìm và in ra giá trị lớn nhất trong 3 số đó.",
      inputDesc: "3 số nguyên a, b, c cách nhau bởi dấu cách.",
      outputDesc: "Số nguyên lớn nhất.",
      sampleInput: "4 19 12",
      sampleOutput: "19",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();\n        // Tìm số lớn nhất\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();\n        int max = a;\n        if (b > max) max = b;\n        if (c > max) max = c;\n        System.out.println(max);\n    }\n}`,
      testCases: [
        { input: "4 19 12", expectedOutput: "19", points: 2 },
        { input: "100 50 20", expectedOutput: "100", points: 2 },
        { input: "-5 -2 -9", expectedOutput: "-2", points: 2 },
        { input: "7 7 7", expectedOutput: "7", points: 2 },
        { input: "1 2 99", expectedOutput: "99", points: 2 }
      ]
    },
    {
      id: "EX004",
      title: "Kiểm tra số nguyên tố",
      level: "Trung bình",
      chapter: 3,
      description: "Nhập một số nguyên n. In ra \"YES\" nếu n là số nguyên tố, ngược lại in ra \"NO\".",
      inputDesc: "Một số nguyên n.",
      outputDesc: "YES nếu n là số nguyên tố, NO nếu không phải.",
      sampleInput: "13",
      sampleOutput: "YES",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // Kiểm tra số nguyên tố\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static boolean isPrime(int n) {\n        if (n < 2) return false;\n        for (int i = 2; i * i <= n; i++) {\n            if (n % i == 0) return false;\n        }\n        return true;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println(isPrime(n) ? "YES" : "NO");\n    }\n}`,
      testCases: [
        { input: "13", expectedOutput: "YES", points: 2 },
        { input: "1", expectedOutput: "NO", points: 2 },
        { input: "2", expectedOutput: "YES", points: 2 },
        { input: "25", expectedOutput: "NO", points: 2 },
        { input: "97", expectedOutput: "YES", points: 2 }
      ]
    },
    {
      id: "EX005",
      title: "Tính tổng các phần tử mảng 1 chiều",
      level: "Trung bình",
      chapter: 4,
      description: "Nhập số nguyên dương n và mảng gồm n số nguyên. Tính và in ra tổng tất cả phần tử trong mảng.",
      inputDesc: "Dòng 1: số nguyên n. Dòng 2: n số nguyên cách nhau bởi dấu cách.",
      outputDesc: "Tổng các phần tử trong mảng.",
      sampleInput: "5\n1 2 3 4 5",
      sampleOutput: "15",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] a = new int[n];\n        // Nhập mảng và tính tổng\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] a = new int[n];\n        int sum = 0;\n        for (int i = 0; i < n; i++) {\n            a[i] = sc.nextInt();\n            sum += a[i];\n        }\n        System.out.println(sum);\n    }\n}`,
      testCases: [
        { input: "5\n1 2 3 4 5", expectedOutput: "15", points: 2 },
        { input: "3\n10 20 30", expectedOutput: "60", points: 2 },
        { input: "4\n-5 5 -10 10", expectedOutput: "0", points: 2 },
        { input: "1\n42", expectedOutput: "42", points: 2 },
        { input: "6\n2 4 6 8 10 12", expectedOutput: "42", points: 2 }
      ]
    },
    {
      id: "EX006",
      title: "Đếm số từ trong chuỗi",
      level: "Trung bình",
      chapter: 4,
      description: "Nhập một dòng văn bản. Hãy đếm và in ra số lượng từ trong chuỗi (các từ cách nhau bởi một hoặc nhiều dấu cách).",
      inputDesc: "Một chuỗi ký tự trên 1 dòng.",
      outputDesc: "Số lượng từ trong chuỗi.",
      sampleInput: "Hoc Java tai Java Learning Hub",
      sampleOutput: "6",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine().trim();\n        // Đếm số từ\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine().trim();\n        if (s.length() == 0) {\n            System.out.println(0);\n        } else {\n            String[] parts = s.split("\\\\s+");\n            System.out.println(parts.length);\n        }\n    }\n}`,
      testCases: [
        { input: "Hoc Java tai Java Learning Hub", expectedOutput: "6", points: 2 },
        { input: "Xin chao", expectedOutput: "2", points: 2 },
        { input: "   Java   OOP   Core  ", expectedOutput: "3", points: 2 },
        { input: "HelloWorld", expectedOutput: "1", points: 2 },
        { input: "Lap trinh huong doi tuong", expectedOutput: "5", points: 2 }
      ]
    },
    {
      id: "EX007",
      title: "Tìm ước chung lớn nhất (GCD)",
      level: "Khó",
      chapter: 6,
      description: "Viết phương thức đệ quy hoặc thuật toán Euclid tìm ước chung lớn nhất (GCD) của hai số nguyên dương a và b.",
      inputDesc: "Hai số nguyên dương a và b.",
      outputDesc: "Ước chung lớn nhất của a và b.",
      sampleInput: "48 18",
      sampleOutput: "6",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static int gcd(int a, int b) {\n        // Viết thuật toán Euclid\n        return 0;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        System.out.println(gcd(a, b));\n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static int gcd(int a, int b) {\n        if (b == 0) return a;\n        return gcd(b, a % b);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        System.out.println(gcd(a, b));\n    }\n}`,
      testCases: [
        { input: "48 18", expectedOutput: "6", points: 2 },
        { input: "100 25", expectedOutput: "25", points: 2 },
        { input: "17 13", expectedOutput: "1", points: 2 },
        { input: "54 24", expectedOutput: "6", points: 2 },
        { input: "81 27", expectedOutput: "27", points: 2 }
      ]
    },
    {
      id: "EX008",
      title: "Kiểm tra chuỗi đối xứng (Palindrome)",
      level: "Khó",
      chapter: 4,
      description: "Nhập một chuỗi không chứa khoảng trắng. Kiểm tra chuỗi đó có đối xứng (không phân biệt hoa thường) hay không. In YES hoặc NO.",
      inputDesc: "Một chuỗi ký tự s.",
      outputDesc: "YES nếu đối xứng, NO nếu không.",
      sampleInput: "Radar",
      sampleOutput: "YES",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next().toLowerCase();\n        // Kiểm tra đối xứng\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next().toLowerCase();\n        String rev = new StringBuilder(s).reverse().toString();\n        System.out.println(s.equals(rev) ? "YES" : "NO");\n    }\n}`,
      testCases: [
        { input: "Radar", expectedOutput: "YES", points: 2 },
        { input: "Java", expectedOutput: "NO", points: 2 },
        { input: "Level", expectedOutput: "YES", points: 2 },
        { input: "12321", expectedOutput: "YES", points: 2 },
        { input: "Hello", expectedOutput: "NO", points: 2 }
      ]
    },
    {
      id: "EX009",
      title: "Tìm phần tử lớn thứ hai trong mảng",
      level: "Khó",
      chapter: 4,
      description: "Cho mảng gồm n số nguyên (n >= 2, có ít nhất 2 giá trị phân biệt). Tìm và in ra giá trị lớn thứ hai trong mảng.",
      inputDesc: "Dòng 1: số nguyên n. Dòng 2: n số nguyên.",
      outputDesc: "Giá trị lớn thứ hai trong mảng.",
      sampleInput: "5\n10 5 20 8 20",
      sampleOutput: "10",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        // Tìm phần tử lớn thứ hai\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int max1 = -2147483648;\n        int max2 = -2147483648;\n        for (int i = 0; i < n; i++) {\n            if (a[i] > max1) {\n                max2 = max1;\n                max1 = a[i];\n            } else if (a[i] > max2 && a[i] != max1) {\n                max2 = a[i];\n            }\n        }\n        System.out.println(max2);\n    }\n}`,
      testCases: [
        { input: "5\n10 5 20 8 20", expectedOutput: "10", points: 2 },
        { input: "4\n1 2 3 4", expectedOutput: "3", points: 2 },
        { input: "3\n99 100 50", expectedOutput: "99", points: 2 },
        { input: "5\n-1 -5 -3 -2 -4", expectedOutput: "-2", points: 2 },
        { input: "2\n7 3", expectedOutput: "3", points: 2 }
      ]
    },
    {
      id: "EX010",
      title: "Tính số Fibonacci thứ N",
      level: "Nâng cao",
      chapter: 6,
      description: "Cho số nguyên n (0 <= n <= 40). Tính số Fibonacci thứ n biết F(0) = 0, F(1) = 1 và F(n) = F(n-1) + F(n-2).",
      inputDesc: "Một số nguyên n.",
      outputDesc: "Giá trị F(n).",
      sampleInput: "10",
      sampleOutput: "55",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // Tính Fibonacci thứ n\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n <= 1) {\n            System.out.println(n);\n            return;\n        }\n        long a = 0;\n        long b = 1;\n        for (int i = 2; i <= n; i++) {\n            long c = a + b;\n            a = b;\n            b = c;\n        }\n        System.out.println(b);\n    }\n}`,
      testCases: [
        { input: "10", expectedOutput: "55", points: 2 },
        { input: "0", expectedOutput: "0", points: 2 },
        { input: "1", expectedOutput: "1", points: 2 },
        { input: "15", expectedOutput: "610", points: 2 },
        { input: "20", expectedOutput: "6765", points: 2 }
      ]
    },
    {
      id: "EX011",
      title: "Tổng đường chéo chính ma trận vuông",
      level: "Nâng cao",
      chapter: 4,
      description: "Cho ma trận vuông kích thước n x n gồm các số nguyên. Tính tổng các phần tử nằm trên đường chéo chính (chỉ số hàng bằng chỉ số cột).",
      inputDesc: "Dòng 1: số nguyên n. n dòng tiếp theo mỗi dòng gồm n số nguyên.",
      outputDesc: "Tổng đường chéo chính.",
      sampleInput: "3\n1 2 3\n4 5 6\n7 8 9",
      sampleOutput: "15",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // Đọc ma trận và tính tổng đường chéo chính\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int sum = 0;\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < n; j++) {\n                int x = sc.nextInt();\n                if (i == j) sum += x;\n            }\n        }\n        System.out.println(sum);\n    }\n}`,
      testCases: [
        { input: "3\n1 2 3\n4 5 6\n7 8 9", expectedOutput: "15", points: 2 },
        { input: "2\n5 1\n2 8", expectedOutput: "13", points: 2 },
        { input: "1\n99", expectedOutput: "99", points: 2 },
        { input: "3\n-1 0 0\n0 -2 0\n0 0 -3", expectedOutput: "-6", points: 2 },
        { input: "4\n1 0 0 0\n0 2 0 0\n0 0 3 0\n0 0 0 4", expectedOutput: "10", points: 2 }
      ]
    },
    {
      id: "EX012",
      title: "Đếm số cặp phần tử có tổng bằng K",
      level: "Nâng cao",
      chapter: 7,
      description: "Cho mảng n số nguyên và số nguyên K. Đếm số lượng cặp chỉ số (i, j) với i < j sao cho a[i] + a[j] == K.",
      inputDesc: "Dòng 1: hai số nguyên n và K. Dòng 2: n số nguyên.",
      outputDesc: "Số cặp thỏa mãn.",
      sampleInput: "5 6\n1 5 7 -1 5",
      sampleOutput: "3",
      starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int k = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        // Đếm số cặp có tổng bằng k\n        \n    }\n}`,
      solutionCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int k = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int count = 0;\n        for (int i = 0; i < n; i++) {\n            for (int j = i + 1; j < n; j++) {\n                if (a[i] + a[j] == k) count++;\n            }\n        }\n        System.out.println(count);\n    }\n}`,
      testCases: [
        { input: "5 6\n1 5 7 -1 5", expectedOutput: "3", points: 2 },
        { input: "4 4\n2 2 2 2", expectedOutput: "6", points: 2 },
        { input: "4 10\n1 2 3 4", expectedOutput: "0", points: 2 },
        { input: "5 0\n-2 2 -1 1 0", expectedOutput: "2", points: 2 },
        { input: "3 5\n1 4 2", expectedOutput: "1", points: 2 }
      ]
    }
  ];

  const DEFAULT_TESTS = [
    {
      id: "TEST001",
      title: "Kiểm tra 15 phút – Biến & Cấu trúc điều khiển",
      level: "Dễ",
      duration: 15,
      exerciseIds: ["EX001", "EX002", "EX003"],
      assigned: true,
      createdAt: "2026-11-25 08:30"
    },
    {
      id: "TEST002",
      title: "Kiểm tra thường kỳ – Mảng, Chuỗi & Số học",
      level: "Trung bình",
      duration: 30,
      exerciseIds: ["EX004", "EX005", "EX006"],
      assigned: true,
      createdAt: "2026-11-28 14:00"
    }
  ];

  const DEFAULT_EXAMS = [
    {
      id: "EXAM001",
      title: "Đề thi Giữa kỳ Lập trình Java (Đề số 01)",
      level: "Trung bình",
      duration: 45,
      exerciseIds: ["EX002", "EX005"],
      assigned: true,
      createdAt: "2026-11-26 09:00"
    },
    {
      id: "EXAM002",
      title: "Đề thi Cuối kỳ Lập trình Java – Tổng hợp",
      level: "Khó",
      duration: 60,
      exerciseIds: ["EX004", "EX007", "EX008"],
      assigned: true,
      createdAt: "2026-11-30 10:15"
    }
  ];

  const DEFAULT_RESULTS = [
    {
      id: "RES001",
      studentName: "Trần Gia Huy",
      studentId: "SV2024001",
      type: "Kiểm tra",
      assessmentId: "TEST001",
      assessmentTitle: "Kiểm tra 15 phút – Biến & Cấu trúc điều khiển",
      exerciseId: "EX001",
      exerciseTitle: "Tính tổng hai số nguyên",
      completedCount: 1,
      totalExercises: 1,
      passedTests: 5,
      totalTests: 5,
      score: 10,
      maxScore: 10,
      status: "Hoàn thành",
      submittedAt: "2026-11-29 09:42:15",
      code: DEFAULT_EXERCISES[0].solutionCode,
      details: DEFAULT_EXERCISES[0].testCases.map((tc, idx) => ({
        index: idx + 1,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: tc.expectedOutput,
        passed: true,
        points: tc.points
      }))
    },
    {
      id: "RES002",
      studentName: "Lê Minh Anh",
      studentId: "SV2024018",
      type: "Thi",
      assessmentId: "EXAM001",
      assessmentTitle: "Đề thi Giữa kỳ Lập trình Java (Đề số 01)",
      exerciseId: "EX002, EX005",
      exerciseTitle: "Kiểm tra số chẵn hay lẻ; Tính tổng các phần tử mảng 1 chiều",
      completedCount: 2,
      totalExercises: 2,
      passedTests: 9,
      totalTests: 10,
      score: 9,
      maxScore: 10,
      status: "Hoàn thành",
      submittedAt: "2026-11-30 15:18:04",
      code: "// Bài 1 & Bài 2 đã nộp qua phòng thi",
      details: []
    }
  ];

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error("LocalStorage write error:", e);
      return false;
    }
  }

  function initStorage() {
    if (!localStorage.getItem(KEYS.USERS)) writeJSON(KEYS.USERS, DEFAULT_USERS);
    if (!localStorage.getItem(KEYS.EXERCISES)) writeJSON(KEYS.EXERCISES, DEFAULT_EXERCISES);
    if (!localStorage.getItem(KEYS.TESTS)) writeJSON(KEYS.TESTS, DEFAULT_TESTS);
    if (!localStorage.getItem(KEYS.EXAMS)) writeJSON(KEYS.EXAMS, DEFAULT_EXAMS);
    if (!localStorage.getItem(KEYS.RESULTS)) writeJSON(KEYS.RESULTS, DEFAULT_RESULTS);
    if (!localStorage.getItem(KEYS.COMPLETED_CHAPTERS)) writeJSON(KEYS.COMPLETED_CHAPTERS, [1]);
    if (!localStorage.getItem(KEYS.COMPILER_CONFIG)) {
      writeJSON(KEYS.COMPILER_CONFIG, {
        mode: "browser-safe-js",
        backendUrl: "",
        apiKey: ""
      });
    }
  }

  const JLHStorage = {
    KEYS,
    init: initStorage,

    // Users
    getUsers: () => readJSON(KEYS.USERS, DEFAULT_USERS),
    saveUsers: (u) => writeJSON(KEYS.USERS, u),

    // Session
    getSession: () => readJSON(KEYS.SESSION, null),
    setSession: (s) => writeJSON(KEYS.SESSION, s),
    clearSession: () => localStorage.removeItem(KEYS.SESSION),

    // Exercises
    getExercises: () => readJSON(KEYS.EXERCISES, DEFAULT_EXERCISES),
    saveExercises: (list) => writeJSON(KEYS.EXERCISES, list),
    getExerciseById: (id) => readJSON(KEYS.EXERCISES, DEFAULT_EXERCISES).find((e) => e.id === id) || null,

    // Tests (Đề kiểm tra)
    getTests: () => readJSON(KEYS.TESTS, DEFAULT_TESTS),
    saveTests: (list) => writeJSON(KEYS.TESTS, list),
    getTestById: (id) => readJSON(KEYS.TESTS, DEFAULT_TESTS).find((t) => t.id === id) || null,

    // Exams (Đề thi)
    getExams: () => readJSON(KEYS.EXAMS, DEFAULT_EXAMS),
    saveExams: (list) => writeJSON(KEYS.EXAMS, list),
    getExamById: (id) => readJSON(KEYS.EXAMS, DEFAULT_EXAMS).find((e) => e.id === id) || null,

    // Results
    getResults: () => readJSON(KEYS.RESULTS, DEFAULT_RESULTS),
    saveResults: (list) => writeJSON(KEYS.RESULTS, list),
    addResult: (record) => {
      const list = readJSON(KEYS.RESULTS, DEFAULT_RESULTS);
      list.unshift(record);
      writeJSON(KEYS.RESULTS, list);
      return record;
    },

    // Completed chapters
    getCompletedChapters: () => readJSON(KEYS.COMPLETED_CHAPTERS, []),
    toggleChapterCompleted: (chapterId) => {
      const list = readJSON(KEYS.COMPLETED_CHAPTERS, []);
      const idx = list.indexOf(chapterId);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(chapterId);
      writeJSON(KEYS.COMPLETED_CHAPTERS, list);
      return list;
    },

    // Compiler config
    getCompilerConfig: () => readJSON(KEYS.COMPILER_CONFIG, { mode: "browser-safe-js", backendUrl: "", apiKey: "" }),
    saveCompilerConfig: (cfg) => writeJSON(KEYS.COMPILER_CONFIG, cfg),

    // Utility
    generateId: (prefix) => prefix + Date.now().toString(36).toUpperCase().slice(-5),
    resetAll: () => {
      Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
      initStorage();
    }
  };

  if (typeof window !== "undefined" && window.localStorage) {
    initStorage();
  }

  global.JLHStorage = JLHStorage;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { JLHStorage, DEFAULT_EXERCISES };
  }
})(typeof window !== "undefined" ? window : globalThis);
