/* =========================================================
   JAVA LEARNING HUB - Automated Grading Engine (grading.js)
   - No dynamic code evaluation
   - Real Safe Java Subset Lexer + Recursive-Descent Parser + AST Interpreter
   - Transparently reports unsupported Java APIs (JDBC, Threads, File I/O)
     instead of faking compilation
   - Ready-to-connect JavaCompilerAdapter for future JDK/Judge0 Backend
   ========================================================= */

(function (global) {
  "use strict";

  const MAX_STEPS = 250000;
  const MAX_CALL_DEPTH = 400;

  // Detect advanced Java APIs that genuinely require a real JDK / Backend compiler
  const UNSUPPORTED_PATTERNS = [
    { regex: /\bjava\.sql\b|\bDriverManager\b|\bConnection\b|\bPreparedStatement\b/, label: "JDBC / Cơ sở dữ liệu (java.sql)" },
    { regex: /\bextends\s+Thread\b|\bimplements\s+Runnable\b|\bnew\s+Thread\s*\(/, label: "Đa luồng (Thread / Runnable)" },
    { regex: /\bFileReader\b|\bFileWriter\b|\bBufferedReader\b|\bBufferedWriter\b|\bFiles\./, label: "Đọc/Ghi tệp hệ thống (java.io / java.nio)" },
    { regex: /\bjava\.net\b|\bSocket\b|\bServerSocket\b/, label: "Lập trình mạng (java.net)" }
  ];

  /* -------------------- 1. LEXER -------------------- */
  const KEYWORDS = new Set([
    "import", "package", "public", "private", "protected", "static", "final", "class",
    "void", "int", "long", "double", "float", "boolean", "char", "String",
    "if", "else", "for", "while", "do", "switch", "case", "default", "break", "continue", "return",
    "new", "true", "false", "null", "try", "catch", "finally"
  ]);

  function tokenize(source) {
    const tokens = [];
    let i = 0;
    const n = source.length;
    let line = 1;

    while (i < n) {
      const ch = source[i];

      if (ch === "\n") {
        line++;
        i++;
        continue;
      }
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      // Single-line comment
      if (ch === "/" && source[i + 1] === "/") {
        while (i < n && source[i] !== "\n") i++;
        continue;
      }
      // Multi-line comment
      if (ch === "/" && source[i + 1] === "*") {
        i += 2;
        while (i < n && !(source[i] === "*" && source[i + 1] === "/")) {
          if (source[i] === "\n") line++;
          i++;
        }
        i += 2;
        continue;
      }
      // String literal
      if (ch === '"') {
        let val = "";
        i++;
        while (i < n && source[i] !== '"') {
          if (source[i] === "\\") {
            i++;
            const esc = source[i];
            if (esc === "n") val += "\n";
            else if (esc === "t") val += "\t";
            else if (esc === "r") val += "\r";
            else if (esc === "\\") val += "\\";
            else if (esc === '"') val += '"';
            else val += "\\" + (esc || "");
          } else {
            val += source[i];
          }
          i++;
        }
        if (source[i] !== '"') throw new Error(`Dòng ${line}: Chuỗi chưa được đóng bằng dấu ngoặc kép.`);
        i++;
        tokens.push({ type: "STRING", value: val, line });
        continue;
      }
      // Char literal
      if (ch === "'") {
        i++;
        let val = "";
        if (source[i] === "\\") {
          i++;
          const esc = source[i];
          val = esc === "n" ? "\n" : esc === "t" ? "\t" : esc;
        } else {
          val = source[i] || "";
        }
        i++;
        if (source[i] !== "'") throw new Error(`Dòng ${line}: Ký tự char không hợp lệ.`);
        i++;
        tokens.push({ type: "CHAR", value: val, line });
        continue;
      }
      // Number literal
      if (/[0-9]/.test(ch)) {
        let num = "";
        let isFloat = false;
        while (i < n && /[0-9.]/.test(source[i])) {
          if (source[i] === ".") {
            if (isFloat) break;
            isFloat = true;
          }
          num += source[i++];
        }
        if (i < n && /[lLfFdD]/.test(source[i])) {
          if (source[i] === "f" || source[i] === "F" || source[i] === "d" || source[i] === "D") isFloat = true;
          i++;
        }
        tokens.push({
          type: "NUMBER",
          value: isFloat ? parseFloat(num) : parseInt(num, 10),
          isInt: !isFloat,
          line
        });
        continue;
      }
      // Identifier / Keyword
      if (/[a-zA-Z_$]/.test(ch)) {
        let id = "";
        while (i < n && /[a-zA-Z0-9_$]/.test(source[i])) id += source[i++];
        if (KEYWORDS.has(id)) {
          tokens.push({ type: "KW", value: id, line });
        } else {
          tokens.push({ type: "ID", value: id, line });
        }
        continue;
      }
      // Two-char operators
      const two = source.slice(i, i + 2);
      if (["==", "!=", "<=", ">=", "&&", "||", "++", "--", "+=", "-=", "*=", "/=", "%="].includes(two)) {
        tokens.push({ type: "OP", value: two, line });
        i += 2;
        continue;
      }
      // Single-char operators & punctuation
      if ("+-*/%<>=!&|?:;,.()[]{}".includes(ch)) {
        tokens.push({ type: "OP", value: ch, line });
        i++;
        continue;
      }
      throw new Error(`Dòng ${line}: Ký tự không hợp lệ '${ch}'.`);
    }
    tokens.push({ type: "EOF", value: "", line });
    return tokens;
  }

  /* -------------------- 2. PARSER -------------------- */
  function parseProgram(tokens) {
    let pos = 0;

    function peek(offset = 0) {
      return tokens[pos + offset] || tokens[tokens.length - 1];
    }
    function next() {
      return tokens[pos++];
    }
    function match(type, value) {
      const t = peek();
      if (t.type === type && (value === undefined || t.value === value)) {
        pos++;
        return t;
      }
      return null;
    }
    function expect(type, value, msg) {
      const t = match(type, value);
      if (!t) {
        const cur = peek();
        throw new Error(`Dòng ${cur.line}: ${msg || `Mong đợi '${value || type}' nhưng gặp '${cur.value}'`}`);
      }
      return t;
    }

    const TYPE_KWS = new Set(["int", "long", "double", "float", "boolean", "char", "String", "void"]);

    function isTypeStart(offset = 0) {
      const t = peek(offset);
      if (t.type === "KW" && TYPE_KWS.has(t.value)) return true;
      if (t.type === "ID" && (t.value === "Scanner" || t.value === "StringBuilder" || t.value === "Integer" || t.value === "Double")) {
        return true;
      }
      return false;
    }

    function parseType() {
      const t = next();
      let typeName = t.value;
      while (peek().value === "[" && peek(1).value === "]") {
        next();
        next();
        typeName += "[]";
      }
      return typeName;
    }

    function parseTopLevel() {
      // Skip package / import statements
      while (peek().type === "KW" && (peek().value === "import" || peek().value === "package")) {
        while (peek().type !== "EOF" && peek().value !== ";") next();
        match("OP", ";");
      }

      const methods = {};
      let classFound = false;

      while (peek().type !== "EOF") {
        while (peek().type === "KW" && ["public", "private", "protected", "static", "final"].includes(peek().value)) {
          next();
        }
        if (match("KW", "class")) {
          classFound = true;
          expect("ID", undefined, "Thiếu tên class.");
          expect("OP", "{", "Thiếu dấu '{' mở thân class.");
          while (peek().type !== "EOF" && peek().value !== "}") {
            while (peek().type === "KW" && ["public", "private", "protected", "static", "final"].includes(peek().value)) {
              next();
            }
            if (peek().value === "}") break;
            const retType = parseType();
            const nameTok = expect("ID", undefined, "Thiếu tên phương thức hoặc thuộc tính.");
            if (match("OP", "(")) {
              const params = [];
              if (peek().value !== ")") {
                do {
                  const pType = parseType();
                  const pName = expect("ID", undefined, "Thiếu tên tham số.").value;
                  if (peek().value === "[" && peek(1).value === "]") {
                    next();
                    next();
                  }
                  params.push({ type: pType, name: pName });
                } while (match("OP", ","));
              }
              expect("OP", ")", "Thiếu dấu ')' kết thúc danh sách tham số.");
              const body = parseBlock();
              methods[nameTok.value] = { name: nameTok.value, returnType: retType, params, body };
            } else {
              // Class field (skip to semicolon)
              while (peek().type !== "EOF" && peek().value !== ";") next();
              match("OP", ";");
            }
          }
          expect("OP", "}", "Thiếu dấu '}' đóng thân class.");
        } else {
          next();
        }
      }

      if (!classFound) {
        throw new Error("Không tìm thấy khai báo class (ví dụ: public class Main).");
      }
      if (!methods.main) {
        throw new Error("Không tìm thấy phương thức public static void main(String[] args).");
      }
      return { methods };
    }

    function parseBlock() {
      expect("OP", "{", "Thiếu dấu '{'.");
      const stmts = [];
      while (peek().type !== "EOF" && peek().value !== "}") {
        stmts.push(parseStatement());
      }
      expect("OP", "}", "Thiếu dấu '}'.");
      return { type: "Block", stmts };
    }

    function parseStatement() {
      const t = peek();

      if (t.value === "{") return parseBlock();
      if (t.value === ";") {
        next();
        return { type: "Empty" };
      }
      if (t.type === "KW" && t.value === "if") return parseIf();
      if (t.type === "KW" && t.value === "for") return parseFor();
      if (t.type === "KW" && t.value === "while") return parseWhile();
      if (t.type === "KW" && t.value === "do") return parseDoWhile();
      if (t.type === "KW" && t.value === "switch") return parseSwitch();
      if (t.type === "KW" && t.value === "break") {
        next();
        expect("OP", ";");
        return { type: "Break" };
      }
      if (t.type === "KW" && t.value === "continue") {
        next();
        expect("OP", ";");
        return { type: "Continue" };
      }
      if (t.type === "KW" && t.value === "return") {
        next();
        let expr = null;
        if (peek().value !== ";") expr = parseExpression();
        expect("OP", ";");
        return { type: "Return", expr };
      }
      if (t.type === "KW" && t.value === "try") {
        next();
        const tryBlock = parseBlock();
        let catchBlock = null;
        let catchVar = null;
        if (match("KW", "catch")) {
          expect("OP", "(");
          next(); // Exception type
          catchVar = expect("ID").value;
          expect("OP", ")");
          catchBlock = parseBlock();
        }
        let finallyBlock = null;
        if (match("KW", "finally")) {
          finallyBlock = parseBlock();
        }
        return { type: "TryCatch", tryBlock, catchVar, catchBlock, finallyBlock };
      }

      // Variable declaration (optionally prefixed with final)
      if (t.type === "KW" && t.value === "final") {
        next();
        const decl = parseVarDecl(true);
        expect("OP", ";");
        return decl;
      }
      if (isTypeStart(0) && isVarDeclAhead()) {
        const decl = parseVarDecl(false);
        expect("OP", ";");
        return decl;
      }

      const expr = parseExpression();
      expect("OP", ";", "Thiếu dấu ';' ở cuối câu lệnh.");
      return { type: "ExprStmt", expr };
    }

    function isVarDeclAhead() {
      let k = 1;
      while (peek(k).value === "[" && peek(k + 1).value === "]") k += 2;
      return peek(k).type === "ID";
    }

    function parseVarDecl() {
      const varType = parseType();
      const vars = [];
      do {
        const name = expect("ID", undefined, "Thiếu tên biến.").value;
        let actualType = varType;
        if (peek().value === "[" && peek(1).value === "]") {
          next();
          next();
          actualType += "[]";
        }
        let init = null;
        if (match("OP", "=")) {
          if (peek().value === "{") {
            init = parseArrayLiteral();
          } else {
            init = parseExpression();
          }
        }
        vars.push({ name, varType: actualType, init });
      } while (match("OP", ","));
      return { type: "VarDecl", vars };
    }

    function parseArrayLiteral() {
      expect("OP", "{");
      const elements = [];
      if (peek().value !== "}") {
        do {
          if (peek().value === "{") elements.push(parseArrayLiteral());
          else elements.push(parseExpression());
        } while (match("OP", ","));
      }
      expect("OP", "}");
      return { type: "ArrayLiteral", elements };
    }

    function parseIf() {
      expect("KW", "if");
      expect("OP", "(");
      const cond = parseExpression();
      expect("OP", ")");
      const thenBranch = parseStatement();
      let elseBranch = null;
      if (match("KW", "else")) {
        elseBranch = parseStatement();
      }
      return { type: "If", cond, thenBranch, elseBranch };
    }

    function parseFor() {
      expect("KW", "for");
      expect("OP", "(");
      // Enhanced for-each: for (int x : arr)
      if (isTypeStart(0) && peek(1).type === "ID" && peek(2).value === ":") {
        const varType = parseType();
        const varName = expect("ID").value;
        expect("OP", ":");
        const iterable = parseExpression();
        expect("OP", ")");
        const body = parseStatement();
        return { type: "ForEach", varType, varName, iterable, body };
      }
      let init = null;
      if (peek().value !== ";") {
        if (isTypeStart(0) && isVarDeclAhead()) {
          init = parseVarDecl();
        } else {
          init = { type: "ExprStmt", expr: parseExpression() };
        }
      }
      expect("OP", ";");
      let cond = null;
      if (peek().value !== ";") cond = parseExpression();
      expect("OP", ";");
      let update = null;
      if (peek().value !== ")") update = parseExpression();
      expect("OP", ")");
      const body = parseStatement();
      return { type: "For", init, cond, update, body };
    }

    function parseWhile() {
      expect("KW", "while");
      expect("OP", "(");
      const cond = parseExpression();
      expect("OP", ")");
      const body = parseStatement();
      return { type: "While", cond, body };
    }

    function parseDoWhile() {
      expect("KW", "do");
      const body = parseStatement();
      expect("KW", "while");
      expect("OP", "(");
      const cond = parseExpression();
      expect("OP", ")");
      expect("OP", ";");
      return { type: "DoWhile", body, cond };
    }

    function parseSwitch() {
      expect("KW", "switch");
      expect("OP", "(");
      const expr = parseExpression();
      expect("OP", ")");
      expect("OP", "{");
      const cases = [];
      while (peek().type !== "EOF" && peek().value !== "}") {
        if (match("KW", "case")) {
          const test = parseExpression();
          expect("OP", ":");
          const stmts = [];
          while (peek().value !== "}" && peek().value !== "case" && peek().value !== "default") {
            stmts.push(parseStatement());
          }
          cases.push({ test, stmts });
        } else if (match("KW", "default")) {
          expect("OP", ":");
          const stmts = [];
          while (peek().value !== "}" && peek().value !== "case" && peek().value !== "default") {
            stmts.push(parseStatement());
          }
          cases.push({ test: null, stmts });
        } else {
          throw new Error(`Dòng ${peek().line}: Cú pháp switch không hợp lệ.`);
        }
      }
      expect("OP", "}");
      return { type: "Switch", expr, cases };
    }

    /* Expressions */
    function parseExpression() {
      return parseAssignment();
    }

    function parseAssignment() {
      const left = parseTernary();
      const t = peek();
      if (t.type === "OP" && ["=", "+=", "-=", "*=", "/=", "%="].includes(t.value)) {
        next();
        const right = parseAssignment();
        return { type: "Assign", op: t.value, left, right };
      }
      return left;
    }

    function parseTernary() {
      const cond = parseOr();
      if (match("OP", "?")) {
        const thenExpr = parseExpression();
        expect("OP", ":");
        const elseExpr = parseTernary();
        return { type: "Ternary", cond, thenExpr, elseExpr };
      }
      return cond;
    }

    function parseOr() {
      let left = parseAnd();
      while (match("OP", "||")) {
        left = { type: "Binary", op: "||", left, right: parseAnd() };
      }
      return left;
    }

    function parseAnd() {
      let left = parseEquality();
      while (match("OP", "&&")) {
        left = { type: "Binary", op: "&&", left, right: parseEquality() };
      }
      return left;
    }

    function parseEquality() {
      let left = parseComparison();
      while (peek().type === "OP" && (peek().value === "==" || peek().value === "!=")) {
        const op = next().value;
        left = { type: "Binary", op, left, right: parseComparison() };
      }
      return left;
    }

    function parseComparison() {
      let left = parseAdditive();
      while (peek().type === "OP" && ["<", "<=", ">", ">="].includes(peek().value)) {
        const op = next().value;
        left = { type: "Binary", op, left, right: parseAdditive() };
      }
      return left;
    }

    function parseAdditive() {
      let left = parseMultiplicative();
      while (peek().type === "OP" && (peek().value === "+" || peek().value === "-")) {
        const op = next().value;
        left = { type: "Binary", op, left, right: parseMultiplicative() };
      }
      return left;
    }

    function parseMultiplicative() {
      let left = parseUnary();
      while (peek().type === "OP" && ["*", "/", "%"].includes(peek().value)) {
        const op = next().value;
        left = { type: "Binary", op, left, right: parseUnary() };
      }
      return left;
    }

    function parseUnary() {
      const t = peek();
      if (t.type === "OP" && ["!", "-", "+", "++", "--"].includes(t.value)) {
        next();
        return { type: "Unary", op: t.value, prefix: true, arg: parseUnary() };
      }
      // Type cast e.g. (int) x, (double) a
      if (t.value === "(" && isTypeStart(1) && peek(2).value === ")") {
        next();
        const castType = parseType();
        expect("OP", ")");
        return { type: "Cast", castType, arg: parseUnary() };
      }
      return parsePostfix();
    }

    function parsePostfix() {
      let expr = parsePrimary();
      while (true) {
        if (match("OP", ".")) {
          const prop = expect("ID", undefined, "Thiếu tên thuộc tính hoặc phương thức sau dấu '.'.").value;
          if (match("OP", "(")) {
            const args = parseArgs();
            expr = { type: "MethodCall", object: expr, method: prop, args };
          } else {
            expr = { type: "Member", object: expr, prop };
          }
        } else if (match("OP", "[")) {
          const index = parseExpression();
          expect("OP", "]");
          expr = { type: "Index", object: expr, index };
        } else if (match("OP", "(")) {
          const args = parseArgs();
          expr = { type: "Call", callee: expr, args };
        } else if (peek().type === "OP" && (peek().value === "++" || peek().value === "--")) {
          const op = next().value;
          expr = { type: "Unary", op, prefix: false, arg: expr };
        } else {
          break;
        }
      }
      return expr;
    }

    function parseArgs() {
      const args = [];
      if (peek().value !== ")") {
        do {
          args.push(parseExpression());
        } while (match("OP", ","));
      }
      expect("OP", ")");
      return args;
    }

    function parsePrimary() {
      const t = peek();
      if (t.type === "NUMBER") {
        next();
        return { type: "Literal", value: t.value, isInt: t.isInt };
      }
      if (t.type === "STRING" || t.type === "CHAR") {
        next();
        return { type: "Literal", value: t.value, isChar: t.type === "CHAR" };
      }
      if (t.type === "KW" && t.value === "true") {
        next();
        return { type: "Literal", value: true };
      }
      if (t.type === "KW" && t.value === "false") {
        next();
        return { type: "Literal", value: false };
      }
      if (t.type === "KW" && t.value === "null") {
        next();
        return { type: "Literal", value: null };
      }
      if (t.type === "KW" && t.value === "new") {
        next();
        const typeName = next().value;
        if (match("OP", "[")) {
          const dims = [];
          dims.push(parseExpression());
          expect("OP", "]");
          while (match("OP", "[")) {
            dims.push(parseExpression());
            expect("OP", "]");
          }
          return { type: "NewArray", elemType: typeName, dims };
        }
        expect("OP", "(");
        const args = parseArgs();
        return { type: "NewObject", className: typeName, args };
      }
      if (t.type === "ID" || (t.type === "KW" && t.value === "String")) {
        next();
        return { type: "Identifier", name: t.value };
      }
      if (match("OP", "(")) {
        const expr = parseExpression();
        expect("OP", ")");
        return expr;
      }
      throw new Error(`Dòng ${t.line}: Biểu thức không hợp lệ gần '${t.value}'.`);
    }

    return parseTopLevel();
  }

  /* -------------------- 3. INTERPRETER -------------------- */
  function createScanner(inputStr) {
    const raw = String(inputStr || "");
    const lines = raw.split(/\r?\n/);
    let lineIdx = 0;
    const tokens = raw.trim() ? raw.trim().split(/\s+/) : [];
    let tokIdx = 0;

    return {
      __type: "Scanner",
      nextInt() {
        if (tokIdx >= tokens.length) throw new Error("Scanner.nextInt(): Hết dữ liệu đầu vào.");
        const v = parseInt(tokens[tokIdx++], 10);
        if (Number.isNaN(v)) throw new Error("Scanner.nextInt(): Dữ liệu không phải số nguyên.");
        return v;
      },
      nextLong() {
        return this.nextInt();
      },
      nextDouble() {
        if (tokIdx >= tokens.length) throw new Error("Scanner.nextDouble(): Hết dữ liệu đầu vào.");
        const v = parseFloat(tokens[tokIdx++]);
        if (Number.isNaN(v)) throw new Error("Scanner.nextDouble(): Dữ liệu không phải số thực.");
        return v;
      },
      next() {
        if (tokIdx >= tokens.length) throw new Error("Scanner.next(): Hết dữ liệu đầu vào.");
        return tokens[tokIdx++];
      },
      nextLine() {
        if (lineIdx >= lines.length) return "";
        return lines[lineIdx++];
      },
      hasNext() {
        return tokIdx < tokens.length;
      },
      hasNextInt() {
        return tokIdx < tokens.length && /^-?\d+$/.test(tokens[tokIdx]);
      },
      close() {}
    };
  }

  function createStringBuilder(initStr) {
    let buf = initStr === undefined ? "" : String(initStr);
    const sb = {
      __type: "StringBuilder",
      append(v) { buf += String(v); return sb; },
      reverse() { buf = buf.split("").reverse().join(""); return sb; },
      toString() { return buf; },
      length() { return buf.length; }
    };
    return sb;
  }

  function formatPrintf(fmt, args) {
    let idx = 0;
    return String(fmt).replace(/%(?:\.(\d+))?([dfsbc%n])/g, (m, prec, spec) => {
      if (spec === "%") return "%";
      if (spec === "n") return "\n";
      const val = args[idx++];
      if (spec === "d") return String(Math.trunc(Number(val)));
      if (spec === "f") return prec !== undefined ? Number(val).toFixed(parseInt(prec, 10)) : Number(val).toFixed(6);
      return String(val);
    });
  }

  function runAST(ast, inputStr) {
    let steps = 0;
    let callDepth = 0;
    let output = "";

    const BREAK_SIG = { __signal: "BREAK" };
    const CONT_SIG = { __signal: "CONTINUE" };

    function tick() {
      if (++steps > MAX_STEPS) {
        throw new Error("Chương trình chạy quá giới hạn bước (có thể bị vòng lặp vô hạn).");
      }
    }

    function createEnv(parent = null) {
      return { parent, vars: Object.create(null), types: Object.create(null) };
    }

    function defineVar(env, name, value, varType) {
      env.vars[name] = value;
      env.types[name] = varType || "var";
    }

    function getVar(env, name) {
      let cur = env;
      while (cur) {
        if (Object.prototype.hasOwnProperty.call(cur.vars, name)) return cur.vars[name];
        cur = cur.parent;
      }
      if (name === "System") return { __type: "System" };
      if (name === "Math") return { __type: "Math" };
      if (name === "Arrays") return { __type: "Arrays" };
      if (name === "Integer") return { __type: "Integer" };
      if (name === "Double") return { __type: "Double" };
      if (name === "String") return { __type: "StringStatic" };
      throw new Error(`Biến '${name}' chưa được khai báo.`);
    }

    function setVar(env, name, value) {
      let cur = env;
      while (cur) {
        if (Object.prototype.hasOwnProperty.call(cur.vars, name)) {
          const t = cur.types[name];
          cur.vars[name] = (t === "int" || t === "long") ? Math.trunc(Number(value)) : value;
          return cur.vars[name];
        }
        cur = cur.parent;
      }
      throw new Error(`Biến '${name}' chưa được khai báo.`);
    }

    function defaultVal(typeName) {
      if (typeName === "int" || typeName === "long" || typeName === "double" || typeName === "float") return 0;
      if (typeName === "boolean") return false;
      if (typeName === "char") return "\0";
      return null;
    }

    function makeMultiArray(dims, elemType) {
      const size = Math.trunc(Number(dims[0]));
      if (size < 0 || size > 50000) throw new Error("Kích thước mảng không hợp lệ.");
      const arr = new Array(size);
      if (dims.length === 1) {
        const dv = defaultVal(elemType);
        for (let i = 0; i < size; i++) arr[i] = dv;
      } else {
        for (let i = 0; i < size; i++) arr[i] = makeMultiArray(dims.slice(1), elemType);
      }
      return arr;
    }

    function execBlock(block, parentEnv) {
      const env = createEnv(parentEnv);
      for (const stmt of block.stmts) {
        const res = execStmt(stmt, env);
        if (res) return res;
      }
      return null;
    }

    function execStmt(stmt, env) {
      tick();
      switch (stmt.type) {
        case "Empty": return null;
        case "Block": return execBlock(stmt, env);
        case "ExprStmt":
          evalExpr(stmt.expr, env);
          return null;
        case "VarDecl":
          for (const v of stmt.vars) {
            let val = v.init ? evalExpr(v.init, env) : defaultVal(v.varType);
            if ((v.varType === "int" || v.varType === "long") && typeof val === "number") {
              val = Math.trunc(val);
            }
            defineVar(env, v.name, val, v.varType);
          }
          return null;
        case "If":
          if (evalExpr(stmt.cond, env)) return execStmt(stmt.thenBranch, env);
          if (stmt.elseBranch) return execStmt(stmt.elseBranch, env);
          return null;
        case "While":
          while (evalExpr(stmt.cond, env)) {
            tick();
            const res = execStmt(stmt.body, env);
            if (res === BREAK_SIG) break;
            if (res === CONT_SIG) continue;
            if (res) return res;
          }
          return null;
        case "DoWhile":
          do {
            tick();
            const res = execStmt(stmt.body, env);
            if (res === BREAK_SIG) break;
            if (res === CONT_SIG) continue;
            if (res) return res;
          } while (evalExpr(stmt.cond, env));
          return null;
        case "For": {
          const loopEnv = createEnv(env);
          if (stmt.init) execStmt(stmt.init, loopEnv);
          while (!stmt.cond || evalExpr(stmt.cond, loopEnv)) {
            tick();
            const res = execStmt(stmt.body, loopEnv);
            if (res === BREAK_SIG) break;
            if (res && res !== CONT_SIG) return res;
            if (stmt.update) evalExpr(stmt.update, loopEnv);
          }
          return null;
        }
        case "ForEach": {
          const arr = evalExpr(stmt.iterable, env);
          if (!Array.isArray(arr)) throw new Error("Vòng lặp for-each yêu cầu mảng.");
          for (const item of arr) {
            tick();
            const loopEnv = createEnv(env);
            defineVar(loopEnv, stmt.varName, item, stmt.varType);
            const res = execStmt(stmt.body, loopEnv);
            if (res === BREAK_SIG) break;
            if (res === CONT_SIG) continue;
            if (res) return res;
          }
          return null;
        }
        case "Switch": {
          const val = evalExpr(stmt.expr, env);
          let matched = false;
          for (const c of stmt.cases) {
            if (!matched && (c.test === null || evalExpr(c.test, env) === val)) {
              matched = true;
            }
            if (matched) {
              for (const s of c.stmts) {
                const res = execStmt(s, env);
                if (res === BREAK_SIG) return null;
                if (res) return res;
              }
            }
          }
          return null;
        }
        case "Break": return BREAK_SIG;
        case "Continue": return CONT_SIG;
        case "Return":
          return { __signal: "RETURN", value: stmt.expr ? evalExpr(stmt.expr, env) : undefined };
        case "TryCatch": {
          try {
            const res = execBlock(stmt.tryBlock, env);
            if (res) return res;
          } catch (err) {
            if (stmt.catchBlock) {
              const cEnv = createEnv(env);
              defineVar(cEnv, stmt.catchVar, { getMessage: () => err.message }, "Exception");
              const res = execBlock(stmt.catchBlock, cEnv);
              if (res) return res;
            }
          } finally {
            if (stmt.finallyBlock) execBlock(stmt.finallyBlock, env);
          }
          return null;
        }
        default:
          throw new Error(`Câu lệnh chưa được hỗ trợ: ${stmt.type}`);
      }
    }

    function applyAssignOp(op, cur, val) {
      if (op === "=") return val;
      if (op === "+=") return (typeof cur === "string" || typeof val === "string") ? String(cur) + String(val) : cur + val;
      if (op === "-=") return cur - val;
      if (op === "*=") return cur * val;
      if (op === "/=") {
        if (val === 0) throw new Error("Lỗi chia cho 0 (ArithmeticException).");
        return (Number.isInteger(cur) && Number.isInteger(val)) ? Math.trunc(cur / val) : cur / val;
      }
      if (op === "%=") return cur % val;
      return val;
    }

    function evalExpr(expr, env) {
      tick();
      switch (expr.type) {
        case "Literal": return expr.value;
        case "Identifier": return getVar(env, expr.name);
        case "ArrayLiteral": return expr.elements.map((e) => evalExpr(e, env));
        case "NewArray": {
          const dims = expr.dims.map((d) => evalExpr(d, env));
          return makeMultiArray(dims, expr.elemType);
        }
        case "NewObject": {
          if (expr.className === "Scanner") return createScanner(inputStr);
          if (expr.className === "StringBuilder") {
            const initVal = expr.args.length ? evalExpr(expr.args[0], env) : "";
            return createStringBuilder(initVal);
          }
          throw new Error(`Lớp '${expr.className}' chưa được hỗ trợ trong trình chấm cục bộ.`);
        }
        case "Cast": {
          const v = evalExpr(expr.arg, env);
          if (expr.castType === "int" || expr.castType === "long") return Math.trunc(Number(v));
          if (expr.castType === "double" || expr.castType === "float") return Number(v);
          if (expr.castType === "char") return typeof v === "number" ? String.fromCharCode(v) : String(v)[0];
          return v;
        }
        case "Unary": {
          if (expr.op === "!") return !evalExpr(expr.arg, env);
          if (expr.op === "-") return -evalExpr(expr.arg, env);
          if (expr.op === "+") return +evalExpr(expr.arg, env);
          if (expr.op === "++" || expr.op === "--") {
            const delta = expr.op === "++" ? 1 : -1;
            if (expr.arg.type === "Identifier") {
              const oldVal = getVar(env, expr.arg.name);
              const newVal = oldVal + delta;
              setVar(env, expr.arg.name, newVal);
              return expr.prefix ? newVal : oldVal;
            }
            if (expr.arg.type === "Index") {
              const arr = evalExpr(expr.arg.object, env);
              const idx = Math.trunc(Number(evalExpr(expr.arg.index, env)));
              const oldVal = arr[idx];
              arr[idx] = oldVal + delta;
              return expr.prefix ? arr[idx] : oldVal;
            }
          }
          throw new Error(`Toán tử một ngôi không hợp lệ: ${expr.op}`);
        }
        case "Binary": {
          if (expr.op === "&&") return Boolean(evalExpr(expr.left, env)) && Boolean(evalExpr(expr.right, env));
          if (expr.op === "||") return Boolean(evalExpr(expr.left, env)) || Boolean(evalExpr(expr.right, env));
          const l = evalExpr(expr.left, env);
          const r = evalExpr(expr.right, env);
          switch (expr.op) {
            case "+": return (typeof l === "string" || typeof r === "string") ? String(l) + String(r) : l + r;
            case "-": return l - r;
            case "*": return l * r;
            case "/":
              if (r === 0) throw new Error("Lỗi chia cho 0 (ArithmeticException).");
              return (Number.isInteger(l) && Number.isInteger(r)) ? Math.trunc(l / r) : l / r;
            case "%":
              if (r === 0) throw new Error("Lỗi chia lấy dư cho 0.");
              return l % r;
            case "==": return l === r;
            case "!=": return l !== r;
            case "<": return l < r;
            case "<=": return l <= r;
            case ">": return l > r;
            case ">=": return l >= r;
            default: throw new Error(`Toán tử không hỗ trợ: ${expr.op}`);
          }
        }
        case "Ternary":
          return evalExpr(expr.cond, env) ? evalExpr(expr.thenExpr, env) : evalExpr(expr.elseExpr, env);
        case "Assign": {
          const val = evalExpr(expr.right, env);
          if (expr.left.type === "Identifier") {
            const cur = expr.op === "=" ? null : getVar(env, expr.left.name);
            return setVar(env, expr.left.name, applyAssignOp(expr.op, cur, val));
          }
          if (expr.left.type === "Index") {
            const arr = evalExpr(expr.left.object, env);
            const idx = Math.trunc(Number(evalExpr(expr.left.index, env)));
            const cur = arr[idx];
            arr[idx] = applyAssignOp(expr.op, cur, val);
            return arr[idx];
          }
          throw new Error("Phép gán không hợp lệ.");
        }
        case "Index": {
          const obj = evalExpr(expr.object, env);
          const idx = Math.trunc(Number(evalExpr(expr.index, env)));
          if (!Array.isArray(obj)) throw new Error("Chỉ có thể truy cập chỉ số trên mảng.");
          if (idx < 0 || idx >= obj.length) throw new Error(`ArrayIndexOutOfBoundsException: chỉ số ${idx}.`);
          return obj[idx];
        }
        case "Member": {
          const obj = evalExpr(expr.object, env);
          if (obj && obj.__type === "System" && expr.prop === "out") return { __type: "PrintStream" };
          if (obj && obj.__type === "System" && expr.prop === "in") return { __type: "InputStream" };
          if (Array.isArray(obj) && expr.prop === "length") return obj.length;
          if (obj && obj.__type === "Integer" && expr.prop === "MAX_VALUE") return 2147483647;
          if (obj && obj.__type === "Integer" && expr.prop === "MIN_VALUE") return -2147483648;
          if (obj && obj.__type === "Math" && expr.prop === "PI") return Math.PI;
          throw new Error(`Thuộc tính '${expr.prop}' không được hỗ trợ.`);
        }
        case "Call": {
          if (expr.callee.type === "Identifier") {
            const m = ast.methods[expr.callee.name];
            if (!m) throw new Error(`Không tìm thấy phương thức '${expr.callee.name}'.`);
            const args = expr.args.map((a) => evalExpr(a, env));
            return callMethod(m, args);
          }
          throw new Error("Lời gọi hàm không hợp lệ.");
        }
        case "MethodCall": {
          const obj = evalExpr(expr.object, env);
          const args = expr.args.map((a) => evalExpr(a, env));
          const m = expr.method;

          // System.out
          if (obj && obj.__type === "PrintStream") {
            if (m === "println") {
              output += (args.length ? String(args[0]) : "") + "\n";
              return undefined;
            }
            if (m === "print") {
              output += args.length ? String(args[0]) : "";
              return undefined;
            }
            if (m === "printf") {
              output += formatPrintf(args[0], args.slice(1));
              return undefined;
            }
          }
          // Scanner
          if (obj && obj.__type === "Scanner" && typeof obj[m] === "function") {
            return obj[m](...args);
          }
          // StringBuilder
          if (obj && obj.__type === "StringBuilder" && typeof obj[m] === "function") {
            return obj[m](...args);
          }
          // Math
          if (obj && obj.__type === "Math") {
            if (typeof Math[m] === "function") return Math[m](...args);
          }
          // Arrays
          if (obj && obj.__type === "Arrays") {
            if (m === "sort" && Array.isArray(args[0])) {
              args[0].sort((a, b) => (typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b))));
              return undefined;
            }
            if (m === "toString" && Array.isArray(args[0])) {
              return "[" + args[0].join(", ") + "]";
            }
          }
          // Integer / Double / String static
          if (obj && obj.__type === "Integer" && m === "parseInt") return parseInt(String(args[0]), 10);
          if (obj && obj.__type === "Double" && m === "parseDouble") return parseFloat(String(args[0]));
          if (obj && obj.__type === "StringStatic" && m === "valueOf") return String(args[0]);

          // String instance methods
          if (typeof obj === "string") {
            if (m === "length") return obj.length;
            if (m === "charAt") return obj.charAt(args[0]);
            if (m === "substring") return args.length === 1 ? obj.substring(args[0]) : obj.substring(args[0], args[1]);
            if (m === "toLowerCase") return obj.toLowerCase();
            if (m === "toUpperCase") return obj.toUpperCase();
            if (m === "trim") return obj.trim();
            if (m === "equals") return obj === String(args[0]);
            if (m === "equalsIgnoreCase") return obj.toLowerCase() === String(args[0]).toLowerCase();
            if (m === "contains") return obj.includes(String(args[0]));
            if (m === "indexOf") return obj.indexOf(String(args[0]));
            if (m === "replace") return obj.split(String(args[0])).join(String(args[1]));
            if (m === "isEmpty") return obj.length === 0;
            if (m === "split") return obj.split(new RegExp(String(args[0])));
            if (m === "startsWith") return obj.startsWith(String(args[0]));
            if (m === "endsWith") return obj.endsWith(String(args[0]));
          }
          // Exception
          if (obj && typeof obj[m] === "function") return obj[m](...args);

          throw new Error(`Phương thức '.${m}()' chưa được hỗ trợ trong trình chấm cục bộ.`);
        }
        default:
          throw new Error(`Biểu thức chưa được hỗ trợ: ${expr.type}`);
      }
    }

    function callMethod(method, args) {
      if (++callDepth > MAX_CALL_DEPTH) {
        throw new Error("StackOverflowError: Đệ quy vượt quá giới hạn cho phép.");
      }
      try {
        const mEnv = createEnv(null);
        method.params.forEach((p, idx) => {
          defineVar(mEnv, p.name, args[idx], p.type);
        });
        const res = execBlock(method.body, mEnv);
        if (res && res.__signal === "RETURN") return res.value;
        return undefined;
      } finally {
        callDepth--;
      }
    }

    callMethod(ast.methods.main, [[]]);
    return output;
  }

  function normalizeOutput(str) {
    return String(str || "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => line.trimEnd())
      .join("\n")
      .trim();
  }

  /* -------------------- 4. PUBLIC GRADING API -------------------- */
  const JLHGrading = {
    detectUnsupportedFeatures(code) {
      const found = [];
      for (const item of UNSUPPORTED_PATTERNS) {
        if (item.regex.test(code)) found.push(item.label);
      }
      return found;
    },

    runSingle(code, input) {
      const trimmed = String(code || "").trim();
      if (!trimmed) {
        return { ok: false, output: "", error: "Bạn chưa nhập mã nguồn Java." };
      }

      const unsupported = this.detectUnsupportedFeatures(trimmed);
      if (unsupported.length > 0) {
        return {
          ok: false,
          unsupported: true,
          unsupportedList: unsupported,
          output: "",
          error: `Mã nguồn sử dụng thư viện Java nâng cao (${unsupported.join(", ")}) cần JDK Compiler / Backend thật để biên dịch. Trình duyệt không giả lập việc thực thi các API này.`
        };
      }

      try {
        const tokens = tokenize(trimmed);
        const ast = parseProgram(tokens);
        const out = runAST(ast, input);
        return { ok: true, output: normalizeOutput(out), rawOutput: out, error: null };
      } catch (err) {
        return { ok: false, output: "", error: err.message || String(err) };
      }
    },

    gradeExercise(code, exercise) {
      const testCases = (exercise && exercise.testCases && exercise.testCases.length)
        ? exercise.testCases.slice(0, 5)
        : [];
      const details = [];
      let totalScore = 0;
      let maxScore = 0;
      let passedCount = 0;
      let failedCount = 0;
      let unsupportedNotice = null;

      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const pts = Number(tc.points) || 2;
        maxScore += pts;

        const runRes = this.runSingle(code, tc.input);
        if (runRes.unsupported) {
          unsupportedNotice = runRes.error;
        }
        const expectedNorm = normalizeOutput(tc.expectedOutput);
        const actualNorm = runRes.ok ? normalizeOutput(runRes.output) : "";
        const passed = runRes.ok && actualNorm === expectedNorm;

        if (passed) {
          passedCount++;
          totalScore += pts;
        } else {
          failedCount++;
        }

        details.push({
          index: i + 1,
          input: tc.input,
          expectedOutput: expectedNorm,
          actualOutput: runRes.ok ? actualNorm : `(Lỗi: ${runRes.error})`,
          passed,
          points: passed ? pts : 0,
          maxPoints: pts,
          error: runRes.error
        });
      }

      const status = maxScore > 0 && totalScore >= maxScore * 0.5 ? "Hoàn thành" : "Chưa đạt";

      return {
        engine: "JavaScript Safe Subset Interpreter (Không dùng eval)",
        unsupportedNotice,
        passedCount,
        failedCount,
        totalTests: testCases.length,
        score: totalScore,
        maxScore: maxScore || 10,
        status,
        details
      };
    },

    /* Architecture stub ready for external Java Compiler / Backend (e.g. Judge0 / Spring Boot JDK) */
    JavaCompilerAdapter: {
      isConfigured() {
        if (!global.JLHStorage) return false;
        const cfg = global.JLHStorage.getCompilerConfig();
        return Boolean(cfg && cfg.backendUrl && cfg.backendUrl.trim());
      },
      async submitToBackend(code, stdin) {
        const cfg = global.JLHStorage ? global.JLHStorage.getCompilerConfig() : {};
        if (!cfg.backendUrl) {
          throw new Error("Chưa cấu hình URL Backend Java Compiler (ví dụ: Judge0 API hoặc Spring Boot JDK Runner).");
        }
        const res = await fetch(cfg.backendUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(cfg.apiKey ? { "X-API-Key": cfg.apiKey } : {})
          },
          body: JSON.stringify({ language: "java", source_code: code, stdin })
        });
        if (!res.ok) throw new Error(`Backend trả về mã lỗi HTTP ${res.status}`);
        return res.json();
      }
    }
  };

  global.JLHGrading = JLHGrading;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { JLHGrading };
  }
})(typeof window !== "undefined" ? window : globalThis);
