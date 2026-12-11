---
code: new
name: Compilers for Machine Learning
ltpc: 3-1-0-4
faculty: [Suresh Purini]
half: full
---

## Prerequisites

Compiler construction, including intermediate representations and basic program analysis; data structures and algorithms; computer architecture; Python/C++ programming; basic machine learning and linear algebra.

## Course Outcomes

1. Analyze ML execution pipelines and identify compute, memory and compilation bottlenecks using profiling and performance models.
2. Represent tensor computations in graph and multi-level intermediate representations, and implement semantics-preserving rewrites and lowering passes.
3. Design and evaluate CPU and GPU tensor schedules using tiling, fusion, vectorization and parallel mapping.
4. Evaluate compiled ML execution across input shapes, accounting for specialization, memory planning, runtime dispatch and compilation overhead.
5. Build and evaluate learned cost models and optimization policies against heuristic and search baselines using held-out workloads and equal tuning budgets.
6. Conduct a team compiler project through literature review, problem scoping, implementation and reproducible experiments, and communicate results in a report and presentation.

## Syllabus

The first three quarters of the course will focus on Compilers for ML, and the final quarter will focus on ML for Compilers.

1. **ML execution stack and performance analysis** — Framework execution, graph capture, tracing, static and dynamic shapes, specialization, latency and throughput, arithmetic intensity and profiling.
   - Tutorial: trace and benchmark a small inference workload.
2. **Tensor representations and progressive lowering** — Tensor semantics, graph IR, SSA, MLIR operations and dialects, structured tensor and loop representations, rewrite legality and lowering.
   - Tutorial: inspect representations and implement a simple rewrite.
3. **Graph and tensor optimizations** — Algebraic simplification, operator fusion, layout transformations, dependence analysis, loop interchange, tiling, locality and vectorization. Introduce transformation schedules through TensorIR and the MLIR Transform dialect.
   - Tutorial: optimize matrix multiplication and validate numerical results.
4. **Hardware mapping and runtime systems** — GPU execution model, thread and block mapping, memory coalescing, shared memory and matrix instructions; bufferization, allocation, memory planning, dynamic dispatch and asynchronous execution.
   - Tutorial: compare schedules and analyze memory use.
5. **Model compilation and autotuning** — PyTorch compilation pipeline, framework integration, compile-time and steady-state measurements, legal schedule search spaces and measurement-driven autotuning.
   - Tutorial: benchmark compiled inference across shapes and collect schedule measurements.
6. **ML for compiler optimization** — Program and schedule features, learned performance prediction and ranking, training data collection, optimization selection, phase ordering and reinforcement learning formulations. Evaluate generalization across shapes and workloads, distribution shift, tuning overhead and fallback policies.
   - Tutorial: train a cost model from Module 5 data and compare with fixed heuristics and search under equal budgets.

## Textbooks & References

- Machine Learning Compiler, online book. Selected chapters on tensor program abstraction, end-to-end execution, automatic optimization, GPU acceleration and graph optimization. https://book.mlc.ai/
- Aho, Lam, Sethi and Ullman, Compilers: Principles, Techniques, and Tools, second edition. Background reference for IRs, analysis and optimization.
- Aussie AI online book. Selected background reading on AI execution and optimization. https://www.aussieai.com/book/toc

## Online Resources

- Machine Learning Compiler online book. https://book.mlc.ai/
- ApX, ML Compiler & Runtime Optimization Techniques. https://apxml.com/courses/compiler-runtime-optimization-ml
- UIUC, Machine Learning for Compilers and Architecture, Fall 2023. https://mlcomp.cs.illinois.edu/fa2023/
- UIUC, Machine Learning for Compilers and Architecture, Fall 2022. https://charithm.web.illinois.edu/cs598cm/fa2022/
- UIUC CS 526, Advanced Compiler Construction, Spring 2026. https://charithm.web.illinois.edu/cs526/sp2026/
- Aussie AI online book contents. https://www.aussieai.com/book/toc
- PyTorch ASPLOS 2024 workshop. https://github.com/meta-pytorch/workshops/blob/master/ASPLOS_2024/README.md
- Stanford CS149, Domain-Specific Programming Systems and AI-Driven Performance Optimization. https://gfxcourses.stanford.edu/cs149/fall25/lecture/aiperfoptimization/
- MLIR Transform dialect documentation. https://mlir.llvm.org/docs/Dialects/Transform/

## Grading

- Quiz-1: 10%
- Mid Sem Exam: 10%
- Quiz-2: 10%
- End Sem Exam: 25%
- Assignments: 10%
- Project: 30%
- Class Participation: 5%
