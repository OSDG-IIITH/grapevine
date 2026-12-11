---
code: CS1.403
name: Compilers
ltpc: 3-1-0-4
faculty: [Venkatesh Choppella]
half: full
---

## Prerequisites

Computer Programming. Data structures and algorithms. Computer Systems Organization. Operating Systems. Automata Theory.

## Course Outcomes

1. Explain the principles and practices underlying production quality compilers such as GCC and LLVM (Cognitive Level: Understand).
2. Modify open source compilers such as GCC and LLVM to support new languages and processor architectures; and write custom analysis and transformation passes (Cognitive Level: Apply).
3. Identify problems or sub-problems in real world projects which can be solved by building custom compilers and interpreters of varying scale and complexity (Cognitive Levels: Analyze, Evaluate and Create).
4. Employ software engineering principles and practices to design, develop and manage complex software engineering tasks. Examples include object oriented design and programming, choosing appropriate design patterns, good support for debugging the system with ease and, develop comprehensive test suite with good coverage (Cognitive Levels: Analyze, Evaluate and Create).
5. Use software management tools such as GIT, build systems such as Make/Ant etc. Write proper software design documents and end-user manuals (Cognitive Levels: Apply).

## Syllabus

1. **Syntax Analysis**
   - Micro and macro syntax specification using regular expressions and context free grammars
   - Lexical Analysis
   - Top-down (LL(1)) and bottom-up (LR(1), LALR(1)) parsing
2. **Semantic Analysis and IR Generation**
   - Abstract Syntax Tree (AST) construction
   - Static and Dynamically typed language
   - Type Checking
3. **Intermediate Representations and their Generation**
   - Intermediate representations such as three address tuples, stack code
   - AST to linear intermediate representation generation
   - Basic blocks and control flow graphs
   - Static Single Assignment Form (SSA)
   - LLVM IR case study
4. **Machine Independent Optimizations**
   - Local and regional optimizations using value numbering optimization as a case study
   - Global optimizations like constant propagation and dead code elimination
   - Data flow analysis theory and practice. Examples include available expressions analysis and live variable analysis.
   - Compiler phase sequencing problem
5. **Code Generation and Register Allocation**
   - Runtime environment for C-like programming languages
   - Scope and lifetime of variables. Parameter passing mechanisms.
   - Generating machine code with virtual registers from machine independent linear intermediate representation.
   - Local and global register allocation. Mapping virtual registers to physical registers.
   - Basics of instruction scheduling

## Textbooks & References

1. Keith Cooper and Linda Torczon. 2011. Engineering a Compiler, Second Edition. Morgan Kaufmann Publishers Inc., San Francisco, CA, USA.
2. Alfred V. Aho, Monica S. Lam, Ravi Sethi, and Jeffrey D. Ullman. 2006. Compilers: Principles, Techniques, and Tools (2nd Edition). Pearson.

## Grading

- Mini Homeworks (7 to 8): 15%
- Course Project:
  - Syntax Analysis: 10%
  - AST Construction: 10%
  - Semantic Analysis: 10%
  - LLVM IR Generation: 10%
- Mid Term Quiz: 15%
- Final Theory Exam: 30%
