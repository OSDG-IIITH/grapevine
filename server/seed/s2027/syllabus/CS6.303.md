---
code: CS6.303
name: Foundations for Trustworthy Parallel Computing
ltpc: 3-1-0-2
faculty: [Abhishek Kumar Singh]
half: H1
---

## Prerequisites

Discrete Mathematics, Fundamentals of Programming, and Computer Organisation

## Course Outcomes

1. Model and analyze concurrent programs using classical interleaving semantics and identify fundamental concurrency hazards.
2. Explain the hardware and semantic reasons for weak memory models and contrast them with the sequential consistency model.
3. Formally specify and verify the correctness of concurrent algorithms using program logics and model checking principles.
4. Learn about the state-of-the-art testing and verification techniques for detecting bugs in programs running under weak memory models.
5. Critically analyze and discuss current research trends in the domain of trustworthy parallel computing.

## Syllabus

1. **Classical Concurrency**
   - **Lecture 1:** Concurrency as Abstraction: Concurrency vs. Parallelism; Processes, Threads, Shared Memory; Challenges: Non-Determinism, Heisenbugs, The Fallacy of Sequential Reasoning.
   - **Lecture 2:** Interleaving Semantics: Sequential Consistency (SC) / Interleaving Semantics; Atomicity and Non-Interference; The Critical Section Problem: Mutual Exclusion, Progress, Bounded Waiting; Case Studies: Producer-Consumer, Readers-Writers, Dining Philosophers.
   - **Lecture 3:** Verification of Concurrent Programs: Inadequate Software Solutions; Formal Specification: Invariants, Temporal Logics (LTL/CTL); Inductive Proofs; Case Study: Proof of Dekker's Algorithm for Mutual Exclusion and Liveness.
   - **Lecture 4:** Advanced Algorithms for Critical Section Problem: The Bakery Algorithm (Software-only for N threads); Dijkstra's Semaphores (P, V operations); Binary vs. Counting Semaphores; Monitors and Condition Variables (wait, signal).
2. **Causal Consistency**
   - **Lecture 5:** Modern Shared-Memory Architecture: Exploring the hardware basis for weak models: Multicore architecture, Caches, and the Cache Coherence problem. Distinguishing Coherence (per-location order) from Consistency (global order). How processor optimizations like Store Buffers and Invalidate Queues break Sequential Consistency. A survey of Hardware Memory Models: x86-TSO, ARM/POWER's weak model, and RISC-V.
   - **Lecture 6:** Causal Consistency: The performance cost of SC motivates weaker models. Weak Memory Models (WMMs) as a contract between programmer, compiler, and hardware. Defining the "Happens-Before" relation as a partial order. Causal Consistency (CC) as a intuitive model that preserves this causal order, contrasting it with the strictness of SC and the permissiveness of Eventual Consistency.
   - **Lecture 7:** Weak Memory Model Formalism: Formalizing WMMs using Operational (state-transition) and Axiomatic (declarative constraints) semantics. Execution Graphs as a framework. Defining key relations: Program Order (po), Read-From (rf), Modification Order (mo).
   - **Lecture 8:** Software Memory Models & The DRF Guarantee: Specifying coherence axioms and formally capturing the synchronization semantics of the Release-Acquire (RA) fragment. Addressing the Out-of-Thin-Air problem in the formal semantics. The model's core tenet: Data Races on non-atomics are Undefined Behavior, leading to the foundational guarantee of the DRF (Data-Race-Free) theorem.
3. **Trustworthy Shared Memory Concurrency**
   - **Lecture 9:** Program Logic: Extending sequential Hoare logic to concurrency, confronting the Problem of Interference. The Owicki-Gries method, which requires proving Local Correctness and Interference-Freedom for each thread. Exploring the adaptation of these proof techniques for weaker models like Causal Consistency, where interference is redefined by the memory model's axioms.
   - **Lecture 10:** Unbounded Verification of WMM: Modeling program execution under WMMs with Labelled Transition Systems. The State Reachability problem as the core verification question. Theoretical limits: undecidability for the general Release-Acquire (RA) model. Identifying tractable, decidable fragments like WRA, SRA, and LRA by restricting synchronization patterns, and a look at remaining open problems.
   - **Lecture 11:** Bounded Model Checking, Testing and Fuzzing: Practical automated verification techniques. Bounded Model Checking (BMC) for exhaustive exploration up to a bound. Dynamic methods: Stateless Model Checking (SMC) with tools like GenMC for systematic exploration; Probabilistic Concurrency Testing (PCT) to find rare interleavings; and Greybox Fuzzing to efficiently discover bugs.
   - **Lecture 12:** Looking Ahead/Future Research: Synthesizing the course's journey from classical concurrency to modern verification. A look at the frontier: Semantics-Guided Greybox Fuzzing, which uses the formal rules of a memory model to intelligently guide test generation. A brief overview of current research efforts by our group.

## References

1. Lahav, O. Verification Under Causally Consistent Shared Memory.
2. Ben-Ari, M. Principles of Concurrent and Distributed Programming.
3. Kokologiannakis, M., et al. GenMC: A Model Checker for Weak Memory Models.
4. Owicki, S., & Gries, D. An Axiomatic Proof Technique for Parallel Programs I.

## Grading

- Lecture Scribing: 20%
- Class Participation: 10%
- Quiz 1: 20%
- End Sem: 50%
