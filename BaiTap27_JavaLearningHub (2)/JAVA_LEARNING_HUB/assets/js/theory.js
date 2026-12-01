/* =========================================================
   JAVA LEARNING HUB - 8 Chapters Java Theory (theory.js)
   ========================================================= */

(function (global) {
  const CHAPTERS = [
    {
      id: 1,
      shortTitle: "Chương 1: Tổng quan về Java",
      title: "Chương 1: Tổng quan về Java",
      summary: "Giới thiệu ngôn ngữ Java, đặc điểm nổi bật, cài đặt JDK và cấu trúc chương trình Java đầu tiên.",
      sections: [
        {
          heading: "1. Giới thiệu về Java",
          bullets: [
            "Java là ngôn ngữ lập trình bậc cao, hướng đối tượng được Sun Microsystems phát hành năm 1995 (hiện thuộc Oracle).",
            "Java được ứng dụng rộng rãi trong phát triển ứng dụng doanh nghiệp (Spring Boot), ứng dụng Android, hệ thống tài chính, ngân hàng và Big Data."
          ]
        },
        {
          heading: "2. Đặc điểm nổi bật của Java",
          bullets: [
            "Độc lập nền tảng (Write Once, Run Anywhere): Mã nguồn .java biên dịch thành bytecode .class chạy trên máy ảo JVM (Java Virtual Machine).",
            "Hướng đối tượng (OOP): Mọi thành phần đều xoay quanh Class và Object giúp tái sử dụng và bảo trì dễ dàng.",
            "An toàn và quản lý bộ nhớ tự động: Cơ chế Garbage Collector tự động giải phóng bộ nhớ không còn sử dụng.",
            "Đa luồng (Multithreading) và thư viện chuẩn (JDK) cực kỳ phong phú."
          ]
        },
        {
          heading: "3. Cài đặt JDK và môi trường lập trình",
          bullets: [
            "Bước 1: Tải và cài đặt JDK (Java Development Kit 17 hoặc 21 LTS) từ trang chủ Oracle hoặc Adoptium.",
            "Bước 2: Thiết lập biến môi trường JAVA_HOME và thêm thư mục bin vào PATH.",
            "Bước 3: Mở Terminal gõ lệnh java -version và javac -version để kiểm tra.",
            "Bước 4: Chọn IDE phù hợp như IntelliJ IDEA, Eclipse, NetBeans hoặc Visual Studio Code (cài Extension Pack for Java)."
          ]
        },
        {
          heading: "4. Cấu trúc chương trình Java đầu tiên",
          bullets: [
            "Mọi chương trình Java đều nằm trong ít nhất một lớp (class), tên file phải trùng với tên public class.",
            "Phương thức public static void main(String[] args) là điểm bắt đầu thực thi của chương trình."
          ]
        }
      ],
      exampleTitle: "Ví dụ minh họa: Chương trình Hello World đầu tiên",
      code: `public class HelloJava {
    public static void main(String[] args) {
        System.out.println("Chao mung den voi JAVA LEARNING HUB!");
        System.out.println("Hoc Java - Luyen tu duy - Chinh phuc lap trinh.");
    }
}`,
      explanation: [
        "public class HelloJava: Khai báo lớp công khai tên HelloJava (lưu trong file HelloJava.java).",
        "public static void main(String[] args): Phương thức chính mà JVM gọi đầu tiên khi chạy chương trình.",
        "System.out.println(...): In chuỗi ra màn hình console và tự động xuống dòng."
      ],
      practice: {
        prompt: "Viết chương trình Java in ra 2 dòng: dòng 1 ghi họ tên sinh viên, dòng 2 ghi thông điệp \"Toi dang hoc Java!\".",
        solution: `public class Main {
    public static void main(String[] args) {
        System.out.println("Sinh vien: Tran Gia Huy");
        System.out.println("Toi dang hoc Java!");
    }
}`,
        linkedExerciseId: "EX001"
      }
    },
    {
      id: 2,
      shortTitle: "Chương 2: Biến, kiểu dữ liệu & toán tử",
      title: "Chương 2: Biến, kiểu dữ liệu và toán tử",
      summary: "Cách khai báo biến, 8 kiểu dữ liệu nguyên thủy, ép kiểu (casting) và hệ thống toán tử trong Java.",
      sections: [
        {
          heading: "1. Khai báo biến",
          bullets: [
            "Cú pháp: <kiểu_dữ_liệu> <tên_biến> = <giá_trị>; (Ví dụ: int age = 20;).",
            "Quy tắc đặt tên theo chuẩn camelCase (ví dụ: diemTrungBinh, soLuongSinhVien), không bắt đầu bằng số và không trùng từ khóa.",
            "Dùng từ khóa final để khai báo hằng số (ví dụ: final double PI = 3.14159;)."
          ]
        },
        {
          heading: "2. Kiểu dữ liệu nguyên thủy (Primitive Types)",
          bullets: [
            "Số nguyên: byte (1 byte), short (2 byte), int (4 byte – phổ biến nhất), long (8 byte, hậu tố L).",
            "Số thực: float (4 byte, hậu tố f), double (8 byte – mặc định cho số thập phân).",
            "Ký tự và logic: char (2 byte Unicode, đặt trong dấu nháy đơn 'A'), boolean (true / false)."
          ]
        },
        {
          heading: "3. Ép kiểu (Type Casting)",
          bullets: [
            "Ép kiểu ngầm định (Widening): Từ kiểu nhỏ sang kiểu lớn (int → long → double), Java tự thực hiện an toàn.",
            "Ép kiểu tường minh (Narrowing): Từ kiểu lớn sang kiểu nhỏ (double → int), phải chỉ rõ kiểu: int x = (int) 9.8; (kết quả 9)."
          ]
        },
        {
          heading: "4. Các toán tử trong Java",
          bullets: [
            "Toán tử số học: +, -, *, /, %, ++, --.",
            "Toán tử gán: =, +=, -=, *=, /=, %=.",
            "Toán tử so sánh: ==, !=, >, <, >=, <=.",
            "Toán tử logic: && (VÀ), || (HOẶC), ! (PHỦ ĐỊNH) và toán tử 3 ngôi (điều_kiện ? đúng : sai)."
          ]
        }
      ],
      exampleTitle: "Ví dụ minh họa: Tính điểm trung bình và ép kiểu",
      code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int toan = 8, ly = 9, hoa = 8;
        double dtb = (double) (toan + ly + hoa) / 3;
        boolean dat = dtb >= 5.0;
        System.out.printf("Diem trung binh: %.2f%n", dtb);
        System.out.println("Ket qua: " + (dat ? "Dat" : "Chua dat"));
    }
}`,
      explanation: [
        "int toan = 8, ly = 9, hoa = 8: Khai báo 3 biến nguyên cùng kiểu trên một dòng.",
        "(double) (toan + ly + hoa) / 3: Ép kiểu sang double trước khi chia để tránh phép chia lấy phần nguyên.",
        "System.out.printf(\"%.2f\", dtb): Định dạng hiển thị số thực với 2 chữ số thập phân."
      ],
      practice: {
        prompt: "Nhập hai số nguyên a và b từ bàn phím. Tính và in ra tổng a + b.",
        solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println(a + b);
    }
}`,
        linkedExerciseId: "EX001"
      }
    },
    {
      id: 3,
      shortTitle: "Chương 3: Cấu trúc điều khiển",
      title: "Chương 3: Cấu trúc điều khiển",
      summary: "Làm chủ rẽ nhánh if-else, switch-case và các vòng lặp for, while, do-while trong Java.",
      sections: [
        {
          heading: "1. Câu lệnh rẽ nhánh if - else",
          bullets: [
            "Dùng để kiểm tra điều kiện boolean và thực thi khối lệnh tương ứng.",
            "Hỗ trợ chuỗi if – else if – else cho nhiều nhánh điều kiện khác nhau."
          ]
        },
        {
          heading: "2. Câu lệnh switch - case",
          bullets: [
            "Phù hợp khi so sánh một biểu thức (int, char, String, enum) với nhiều giá trị cố định.",
            "Luôn sử dụng từ khóa break ở cuối mỗi nhánh case để tránh trôi lệnh (fall-through) và default cho trường hợp còn lại."
          ]
        },
        {
          heading: "3. Vòng lặp for",
          bullets: [
            "Thích hợp khi biết trước số lần lặp: for (khởi_tạo; điều_kiện; bước_nhảy).",
            "Còn có vòng lặp for-each: for (int x : arr) giúp duyệt nhanh mảng và tập hợp."
          ]
        },
        {
          heading: "4. Vòng lặp while và do - while",
          bullets: [
            "while kiểm tra điều kiện trước khi lặp (có thể không chạy lần nào nếu điều kiện sai ngay từ đầu).",
            "do - while thực hiện thân vòng lặp ít nhất 1 lần rồi mới kiểm tra điều kiện.",
            "Dùng break để thoát vòng lặp ngay lập tức và continue để bỏ qua lượt lặp hiện tại."
          ]
        }
      ],
      exampleTitle: "Ví dụ minh họa: Kiểm tra số nguyên tố bằng vòng lặp for",
      code: `public class PrimeDemo {
    public static void main(String[] args) {
        int n = 17;
        boolean isPrime = n >= 2;
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) {
                isPrime = false;
                break;
            }
        }
        System.out.println(n + (isPrime ? " la so nguyen to" : " khong la so nguyen to"));
    }
}`,
      explanation: [
        "Điều kiện vòng lặp i * i <= n giúp giảm độ phức tạp từ O(n) xuống O(√n).",
        "Khi tìm thấy ước số (n % i == 0), gán isPrime = false và dùng break để dừng vòng lặp sớm."
      ],
      practice: {
        prompt: "Nhập số nguyên n, in ra \"CHAN\" nếu n chia hết cho 2, ngược lại in ra \"LE\".",
        solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println(n % 2 == 0 ? "CHAN" : "LE");
    }
}`,
        linkedExerciseId: "EX002"
      }
    },
    {
      id: 4,
      shortTitle: "Chương 4: Mảng và chuỗi",
      title: "Chương 4: Mảng và chuỗi",
      summary: "Làm việc với mảng 1 chiều, mảng 2 chiều, đối tượng String và các phương thức xử lý chuỗi thông dụng.",
      sections: [
        {
          heading: "1. Mảng một chiều (1D Array)",
          bullets: [
            "Lưu trữ danh sách cố định các phần tử cùng kiểu dữ liệu, chỉ số bắt đầu từ 0 đến arr.length - 1.",
            "Khai báo: int[] a = new int[5]; hoặc khởi tạo trực tiếp int[] a = {10, 20, 30};."
          ]
        },
        {
          heading: "2. Mảng hai chiều (2D Array)",
          bullets: [
            "Biểu diễn bảng dữ liệu hoặc ma trận gồm hàng và cột: int[][] matrix = new int[3][3];.",
            "Duyệt mảng 2 chiều bằng 2 vòng lặp for lồng nhau: i chạy theo hàng, j chạy theo cột."
          ]
        },
        {
          heading: "3. Xử lý chuỗi String",
          bullets: [
            "String trong Java là đối tượng bất biến (Immutable). Khi ghép chuỗi nhiều lần trong vòng lặp nên dùng StringBuilder.",
            "So sánh nội dung 2 chuỗi phải dùng s1.equals(s2) hoặc equalsIgnoreCase(), không dùng toán tử ==."
          ]
        },
        {
          heading: "4. Các phương thức xử lý chuỗi phổ biến",
          bullets: [
            "length(), charAt(i), substring(start, end), trim(), toUpperCase(), toLowerCase().",
            "contains(str), indexOf(str), replace(old, new), split(regex)."
          ]
        }
      ],
      exampleTitle: "Ví dụ minh họa: Duyệt mảng và xử lý chuỗi",
      code: `public class ArrayStringDemo {
    public static void main(String[] args) {
        int[] scores = {8, 9, 7, 10, 8};
        int sum = 0;
        for (int s : scores) sum += s;
        System.out.println("Tong diem: " + sum);

        String text = "  Java Learning Hub  ";
        String clean = text.trim().toUpperCase();
        System.out.println("Chuoi chuan hoa: " + clean);
    }
}`,
      explanation: [
        "Vòng lặp for-each (int s : scores) duyệt lần lượt từng phần tử của mảng scores.",
        "text.trim().toUpperCase() loại bỏ khoảng trắng hai đầu và chuyển toàn bộ sang chữ in hoa."
      ],
      practice: {
        prompt: "Nhập mảng n số nguyên và tính tổng tất cả phần tử của mảng.",
        solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        int sum = 0;
        for (int i = 0; i < n; i++) {
            a[i] = sc.nextInt();
            sum += a[i];
        }
        System.out.println(sum);
    }
}`,
        linkedExerciseId: "EX005"
      }
    },
    {
      id: 5,
      shortTitle: "Chương 5: Lập trình hướng đối tượng",
      title: "Chương 5: Lập trình hướng đối tượng (OOP)",
      summary: "Nắm vững Class, Object, Constructor và 4 trụ cột OOP: Đóng gói, Kế thừa, Đa hình và Trừu tượng.",
      sections: [
        {
          heading: "1. Class và Object",
          bullets: [
            "Class (Lớp) là bản thiết kế định nghĩa thuộc tính (fields) và hành vi (methods).",
            "Object (Đối tượng) là thực thể cụ thể được tạo từ Class bằng từ khóa new."
          ]
        },
        {
          heading: "2. Constructor (Hàm khởi tạo)",
          bullets: [
            "Có tên trùng với tên lớp và không có kiểu trả về, được gọi tự động khi tạo đối tượng.",
            "Có thể nạp chồng nhiều Constructor (mặc định và có tham số), dùng this để tham chiếu đối tượng hiện tại."
          ]
        },
        {
          heading: "3. Encapsulation (Tính đóng gói)",
          bullets: [
            "Ẩn giấu dữ liệu nội bộ bằng phạm vi truy cập private và cung cấp getter/setter để kiểm soát truy cập hợp lệ."
          ]
        },
        {
          heading: "4. Inheritance (Tính kế thừa)",
          bullets: [
            "Lớp con kế thừa thuộc tính và phương thức của lớp cha qua từ khóa extends; dùng super để gọi thành phần lớp cha."
          ]
        },
        {
          heading: "5. Polymorphism (Tính đa hình) & 6. Abstraction (Tính trừu tượng)",
          bullets: [
            "Đa hình: Ghi đè phương thức (@Override) giúp cùng một lời gọi nhưng hành vi khác nhau tùy đối tượng thực tế.",
            "Trừu tượng: Sử dụng abstract class và interface để định nghĩa khung hành vi chung cho các lớp con triển khai."
          ]
        }
      ],
      exampleTitle: "Ví dụ minh họa: Kế thừa, đóng gói và đa hình với lớp SinhVien",
      code: `abstract class Nguoi {
    private String hoTen;
    public Nguoi(String hoTen) { this.hoTen = hoTen; }
    public String getHoTen() { return hoTen; }
    public abstract void gioiThieu();
}

class SinhVien extends Nguoi {
    private String mssv;
    public SinhVien(String hoTen, String mssv) {
        super(hoTen);
        this.mssv = mssv;
    }
    @Override
    public void gioiThieu() {
        System.out.println("SV: " + getHoTen() + " - MSSV: " + mssv);
    }
}`,
      explanation: [
        "abstract class Nguoi minh họa tính trừu tượng với phương thức trừu tượng gioiThieu().",
        "Thuộc tính private hoTen và getter getHoTen() thể hiện tính đóng gói.",
        "SinhVien extends Nguoi và @Override gioiThieu() thể hiện tính kế thừa và đa hình."
      ],
      practice: {
        prompt: "Xây dựng lớp HinhChuNhat gồm thuộc tính chieuDai, chieuRong (private), Constructor và phương thức tinhDienTich(), tinhChuVi().",
        solution: `public class HinhChuNhat {
    private double chieuDai;
    private double chieuRong;

    public HinhChuNhat(double chieuDai, double chieuRong) {
        this.chieuDai = chieuDai;
        this.chieuRong = chieuRong;
    }
    public double tinhDienTich() { return chieuDai * chieuRong; }
    public double tinhChuVi() { return 2 * (chieuDai + chieuRong); }
}`,
        linkedExerciseId: "EX007"
      }
    },
    {
      id: 6,
      shortTitle: "Chương 6: Phương thức & Ngoại lệ",
      title: "Chương 6: Phương thức và xử lý ngoại lệ",
      summary: "Thiết kế phương thức tái sử dụng, Method Overloading và xử lý lỗi an toàn với try-catch-finally.",
      sections: [
        {
          heading: "1. Khai báo phương thức, tham số và giá trị trả về",
          bullets: [
            "Cú pháp: [phạm_vi] [static] <kiểu_trả_về> <tên_phương_thức>(<danh_sách_tham_số>).",
            "Dùng void nếu không trả về giá trị, ngược lại phải có câu lệnh return đúng kiểu dữ liệu."
          ]
        },
        {
          heading: "2. Method Overloading (Nạp chồng phương thức)",
          bullets: [
            "Cho phép nhiều phương thức cùng tên trong cùng một lớp nhưng khác số lượng hoặc kiểu dữ liệu tham số."
          ]
        },
        {
          heading: "3. Cấu trúc Try - Catch - Finally",
          bullets: [
            "Khối try chứa đoạn mã có khả năng phát sinh lỗi; catch bắt và xử lý ngoại lệ; finally luôn chạy để dọn dẹp tài nguyên."
          ]
        },
        {
          heading: "4. Các loại Exception phổ biến",
          bullets: [
            "Checked Exception (bắt buộc xử lý khi biên dịch): IOException, SQLException.",
            "Unchecked / RuntimeException: ArithmeticException (chia 0), NullPointerException, ArrayIndexOutOfBoundsException, NumberFormatException."
          ]
        }
      ],
      exampleTitle: "Ví dụ minh họa: Method Overloading & Try-Catch-Finally",
      code: `public class MethodExceptionDemo {
    public static int cong(int a, int b) { return a + b; }
    public static double cong(double a, double b) { return a + b; }

    public static void main(String[] args) {
        try {
            int kq = 10 / 0;
            System.out.println(kq);
        } catch (ArithmeticException e) {
            System.out.println("Loi toan hoc: Khong the chia cho 0!");
        } finally {
            System.out.println("Hoan tat kiem tra ngoai le.");
        }
    }
}`,
      explanation: [
        "Hai phương thức cong() cùng tên nhưng khác kiểu tham số (int và double) là Method Overloading.",
        "Phép chia 10 / 0 ném ra ArithmeticException và được khối catch xử lý êm ái thay vì dừng đột ngột chương trình."
      ],
      practice: {
        prompt: "Viết phương thức đệ quy static int gcd(int a, int b) tìm ước chung lớn nhất theo thuật toán Euclid.",
        solution: `public static int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}`,
        linkedExerciseId: "EX007"
      }
    },
    {
      id: 7,
      shortTitle: "Chương 7: Collections và File",
      title: "Chương 7: Collections và File",
      summary: "Sử dụng ArrayList, HashMap, Set để quản lý dữ liệu linh hoạt và thao tác đọc/ghi file văn bản.",
      sections: [
        {
          heading: "1. ArrayList",
          bullets: [
            "Danh sách động có thể tự mở rộng kích thước, duy trì thứ tự thêm vào và cho phép phần tử trùng lặp.",
            "Các hàm chính: add(), get(index), set(index, val), remove(), size(), contains()."
          ]
        },
        {
          heading: "2. HashMap",
          bullets: [
            "Lưu dữ liệu theo cặp khóa - giá trị (Key - Value), tra cứu cực nhanh O(1) trung bình.",
            "Các hàm chính: put(k, v), get(k), containsKey(k), remove(k), entrySet()."
          ]
        },
        {
          heading: "3. Set (HashSet / TreeSet)",
          bullets: [
            "Tập hợp không chứa phần tử trùng lặp; HashSet tối ưu tốc độ, TreeSet tự động sắp xếp tăng dần."
          ]
        },
        {
          heading: "4. Đọc, ghi file và xử lý dữ liệu",
          bullets: [
            "Dùng FileWriter / BufferedWriter để ghi file và BufferedReader / Scanner(new File(...)) để đọc file.",
            "Ưu tiên cú pháp try-with-resources để Java tự động đóng luồng tệp sau khi sử dụng."
          ]
        }
      ],
      exampleTitle: "Ví dụ minh họa: ArrayList, HashMap và ghi file",
      code: `import java.util.*;
import java.io.*;

public class CollectionFileDemo {
    public static void main(String[] args) throws IOException {
        List<String> courses = new ArrayList<>(Arrays.asList("Java Core", "OOP", "Spring"));
        Map<String, Double> scores = new HashMap<>();
        scores.put("SV001", 9.0);
        scores.put("SV002", 8.5);

        try (BufferedWriter bw = new BufferedWriter(new FileWriter("ketqua.txt"))) {
            for (Map.Entry<String, Double> e : scores.entrySet()) {
                bw.write(e.getKey() + ": " + e.getValue());
                bw.newLine();
            }
        }
    }
}`,
      explanation: [
        "ArrayList lưu danh sách môn học, HashMap ánh xạ MSSV sang điểm số.",
        "try (BufferedWriter bw = ...) tự động đóng file ngay khi kết thúc khối lệnh."
      ],
      practice: {
        prompt: "Cho mảng n số nguyên và số K, đếm số cặp phần tử (i < j) có tổng bằng K.",
        solution: `int count = 0;
for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
        if (a[i] + a[j] == k) count++;
    }
}
System.out.println(count);`,
        linkedExerciseId: "EX012"
      }
    },
    {
      id: 8,
      shortTitle: "Chương 8: Lập trình nâng cao",
      title: "Chương 8: Lập trình nâng cao",
      summary: "Tìm hiểu đa luồng (Thread, Runnable), Generic, Lambda Expression và kết nối cơ sở dữ liệu JDBC cơ bản.",
      sections: [
        {
          heading: "1. Thread và 2. Runnable",
          bullets: [
            "Đa luồng cho phép chương trình thực thi đồng thời nhiều tác vụ (tải dữ liệu, xử lý nền, giao diện mượt mà).",
            "Có 2 cách tạo luồng: kế thừa lớp Thread hoặc triển khai interface Runnable (khuyên dùng vì linh hoạt hơn)."
          ]
        },
        {
          heading: "3. Generic",
          bullets: [
            "Cho phép tham số hóa kiểu dữ liệu (<T>) cho lớp và phương thức, giúp phát hiện lỗi kiểu ngay lúc biên dịch và tránh ép kiểu thủ công."
          ]
        },
        {
          heading: "4. Lambda Expression",
          bullets: [
            "Giới thiệu từ Java 8 với cú pháp (tham_số) -> { thân_hàm }, giúp viết mã ngắn gọn cho Functional Interface và Stream API."
          ]
        },
        {
          heading: "5. JDBC cơ bản",
          bullets: [
            "JDBC (Java Database Connectivity) là API chuẩn giúp Java kết nối MySQL, PostgreSQL, SQL Server.",
            "Quy trình 4 bước: Mở Connection → Tạo PreparedStatement → Thực thi truy vấn (ResultSet) → Đóng kết nối."
          ]
        }
      ],
      exampleTitle: "Ví dụ minh họa: Runnable với Lambda và Generic Box<T>",
      code: `class Box<T> {
    private T value;
    public Box(T value) { this.value = value; }
    public T getValue() { return value; }
}

public class AdvancedDemo {
    public static void main(String[] args) {
        Box<String> box = new Box<>("Java 21 LTS");
        Runnable task = () -> System.out.println("Dang chay luong: " + box.getValue());
        new Thread(task).start();
    }
}`,
      explanation: [
        "Box<T> là lớp Generic dùng được cho mọi kiểu dữ liệu (String, Integer, SinhVien...).",
        "() -> System.out.println(...) là Lambda Expression triển khai nhanh interface Runnable.",
        "Lưu ý: Các bài tập Thread/JDBC yêu cầu môi trường JDK thực tế ở máy chủ hoặc IDE cục bộ."
      ],
      practice: {
        prompt: "Tính số Fibonacci thứ N bằng vòng lặp tối ưu (độ phức tạp O(N)) để luyện tư duy thuật toán nâng cao.",
        solution: `long a = 0, b = 1;
for (int i = 2; i <= n; i++) {
    long c = a + b;
    a = b;
    b = c;
}
System.out.println(n <= 1 ? n : b);`,
        linkedExerciseId: "EX010"
      }
    }
  ];

  function renderTheoryPage() {
    const sidebar = document.getElementById("chapterSidebar");
    const content = document.getElementById("chapterContent");
    if (!sidebar || !content) return;

    const urlChap = parseInt(JLHMain.getQueryParam("chuong"), 10);
    let activeId = CHAPTERS.some((c) => c.id === urlChap) ? urlChap : 1;

    function updateProgress() {
      const done = JLHStorage.getCompletedChapters();
      const pct = Math.round((done.length / CHAPTERS.length) * 100);
      const txt = document.getElementById("theoryProgressText");
      const bar = document.getElementById("theoryProgressBar");
      if (txt) txt.textContent = `${done.length}/${CHAPTERS.length} chương (${pct}%)`;
      if (bar) bar.style.width = pct + "%";
    }

    function renderSidebar() {
      const done = JLHStorage.getCompletedChapters();
      sidebar.innerHTML = CHAPTERS.map((ch) => {
        const isDone = done.includes(ch.id);
        const isActive = ch.id === activeId;
        return `
          <button type="button" class="sidebar-item ${isActive ? "active" : ""} ${isDone ? "completed" : ""}" data-chapter-id="${ch.id}">
            <span>${JLHMain.escapeHtml(ch.shortTitle)}</span>
            <span class="done-dot" title="${isDone ? "Đã hoàn thành" : "Chưa hoàn thành"}">${isDone ? "✓" : ch.id}</span>
          </button>
        `;
      }).join("");

      sidebar.querySelectorAll(".sidebar-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeId = parseInt(btn.dataset.chapterId, 10);
          renderSidebar();
          renderChapter();
          window.scrollTo({ top: 140, behavior: "smooth" });
        });
      });
      updateProgress();
    }

    function renderChapter() {
      const ch = CHAPTERS.find((c) => c.id === activeId) || CHAPTERS[0];
      const done = JLHStorage.getCompletedChapters();
      const isDone = done.includes(ch.id);

      const sectionsHtml = ch.sections.map((sec) => `
        <div class="lesson-section">
          <h3>📘 ${JLHMain.escapeHtml(sec.heading)}</h3>
          <ul class="lesson-bullets">
            ${sec.bullets.map((b) => `<li>${JLHMain.escapeHtml(b)}</li>`).join("")}
          </ul>
        </div>
      `).join("");

      content.innerHTML = `
        <div class="card-static">
          <div class="flex-between mb-2">
            <div>
              <span class="badge ${isDone ? "badge-success" : "badge-medium"}">
                ${isDone ? "✓ Đã hoàn thành" : "Đang học"}
              </span>
              <h2 style="color: var(--navy); margin-top: 8px;">${JLHMain.escapeHtml(ch.title)}</h2>
              <p class="text-muted mt-1">${JLHMain.escapeHtml(ch.summary)}</p>
            </div>
            <button type="button" id="btnToggleComplete" class="btn ${isDone ? "btn-success" : "btn-accent"}">
              ${isDone ? "✓ Đã hoàn thành bài học" : "✔ Đánh dấu hoàn thành"}
            </button>
          </div>

          <div style="border-top: 1px solid var(--border); padding-top: 22px; margin-top: 16px;">
            ${sectionsHtml}

            <div class="lesson-section">
              <h3>💻 ${JLHMain.escapeHtml(ch.exampleTitle)}</h3>
              <pre class="code-block"><code>${JLHMain.escapeHtml(ch.code)}</code></pre>
              <div class="explain-box">
                <strong style="color: var(--navy);">Giải thích source code:</strong>
                <ul class="lesson-bullets mt-1">
                  ${ch.explanation.map((ex) => `<li>${JLHMain.escapeHtml(ex)}</li>`).join("")}
                </ul>
              </div>
            </div>

            <div class="lesson-section">
              <h3>🧪 Bài tập thực hành chương ${ch.id}</h3>
              <p>${JLHMain.escapeHtml(ch.practice.prompt)}</p>
              <div class="flex gap-sm mt-2" style="flex-wrap: wrap;">
                <button type="button" class="btn btn-outline btn-sm" id="btnToggleSolution">👁 Xem lời giải tham khảo</button>
                <a href="lam-bai.html?mode=practice&exerciseId=${ch.practice.linkedExerciseId}" class="btn btn-primary btn-sm">🚀 Thực hành & Chấm điểm ngay</a>
              </div>
              <div id="chapterSolutionBox" class="solution-box hidden">
                <strong style="color: var(--navy);">Lời giải tham khảo (Java):</strong>
                <pre class="code-block mt-1"><code>${JLHMain.escapeHtml(ch.practice.solution)}</code></pre>
              </div>
            </div>

            <div class="flex-between mt-3" style="border-top: 1px solid var(--border); padding-top: 18px;">
              <button type="button" class="btn btn-ghost btn-sm" id="btnPrevChap" ${ch.id === 1 ? "disabled style='opacity:0.5;cursor:not-allowed;'" : ""}>← Chương trước</button>
              <button type="button" class="btn btn-navy btn-sm" id="btnNextChap" ${ch.id === CHAPTERS.length ? "disabled style='opacity:0.5;cursor:not-allowed;'" : ""}>Chương tiếp theo →</button>
            </div>
          </div>
        </div>
      `;

      document.getElementById("btnToggleComplete").addEventListener("click", () => {
        JLHStorage.toggleChapterCompleted(ch.id);
        renderSidebar();
        renderChapter();
        const nowDone = JLHStorage.getCompletedChapters().includes(ch.id);
        JLHMain.showToast(nowDone ? `Đã đánh dấu hoàn thành Chương ${ch.id}!` : `Đã bỏ đánh dấu Chương ${ch.id}.`, nowDone ? "success" : "info");
      });

      document.getElementById("btnToggleSolution").addEventListener("click", () => {
        const box = document.getElementById("chapterSolutionBox");
        box.classList.toggle("hidden");
      });

      const prevBtn = document.getElementById("btnPrevChap");
      if (prevBtn && ch.id > 1) {
        prevBtn.addEventListener("click", () => {
          activeId = ch.id - 1;
          renderSidebar();
          renderChapter();
          window.scrollTo({ top: 120, behavior: "smooth" });
        });
      }
      const nextBtn = document.getElementById("btnNextChap");
      if (nextBtn && ch.id < CHAPTERS.length) {
        nextBtn.addEventListener("click", () => {
          activeId = ch.id + 1;
          renderSidebar();
          renderChapter();
          window.scrollTo({ top: 120, behavior: "smooth" });
        });
      }
    }

    renderSidebar();
    renderChapter();
  }

  document.addEventListener("DOMContentLoaded", renderTheoryPage);
  global.JLHTheory = { CHAPTERS };
})(window);
