---
code: CS2.502
name: Hardware for AI
ltpc: 3-1-0-4
faculty: [Priyesh Shukla]
half: full
---

## Prerequisites

Computer systems organization / processor architecture fundamentals, VLSI basics, and AI/ML fundamentals (preferable but not mandatory).

## Course Outcomes

1. Explain the processing techniques of specialized hardware accelerators for deep learning models
2. Apply the knowledge to solve the problem of energy and memory bottlenecks to process deep neural networks
3. Analyze complex trade-offs among AI/ML model accuracy, performance, energy, area and cost metrics for the target processing platform
4. Evaluate various hardware accelerator architectures for efficient processing of deep learning models and workloads
5. Design fast and energy-efficient AI hardware for varying model and workload complexities
6. Construct design-space exploration framework for sustainable computing architecture of AI/ML algorithms

## Syllabus

Each lecture is supported by hands-on exercises (profiling, CUDA kernels, mappers, quantization, MLIR passes) and expert talks; a semester-long group project runs from Lecture 4 onward.

- **A. Foundations and Workload Analysis**
  - **Lecture 1: Deep Learning for Hardware.** CNNs, RNNs, Transformers and agentic AI from a memory-compute view; computational graphs; von Neumann bottleneck
  - **Lecture 2: Workload Analysis & Performance Modeling.** Operation counting, BLAS L1-L3 (GEMV/GEMM), roofline model, compute vs. bandwidth bottlenecks; MLPerf
  - **Lecture 3: Number Systems & Arithmetic.** FP32/FP16/BF16/FP8 and INT8/INT4 formats; hardware cost of multipliers, adders and MAC units
- **B. CPU and GPU Platforms**
  - **Lecture 4: CPUs for ML Inference.** SIMD/vector, VLIW and multicore execution; cache hierarchy, prefetching and data layout
  - **Lecture 5: GPU Architecture Fundamentals.** SIMT model, warps and SMs, GPU memory hierarchy, occupancy and divergence; edge vs. cloud GPUs
  - **Lecture 6: Advanced GPU Microarchitecture.** Tensor cores, mixed-precision pipelines, structured sparsity, HBM controllers, async copy, warp specialization
  - **Lecture 7: CUDA Programming & Kernel Optimization.** Threads/blocks/grids; optimized GEMM, convolution, softmax and fused-attention kernels; cuBLAS/cuDNN
- **C. Specialized Accelerators and Co-Design**
  - **Lecture 8: Systolic Arrays & TPUs.** Data reuse and stationary dataflows; TPU matrix/vector units, on-chip memory and host interface
  - **Lecture 9: Dataflow & Spatial Accelerators.** Weight/output/input/row-stationary energy trade-offs; reconfigurable dataflow (SambaNova RDU, Cerebras, Groq TSP)
  - **Lecture 10: Mapping, Tiling & Design-Space Exploration.** Loop-nest tiling and scheduling; Timeloop/Accelergy cost models; latency-energy Pareto fronts for transformers
  - **Lecture 11: Hardware-Software Co-Design.** Post-training and quantization-aware training, sub-8-bit formats; pruning and sparsity; hardware-aware NAS
  - **Lecture 12: ML Compilers.** Graph to tensor to hardware IR; XLA, TVM and MLIR dialects; operator fusion, memory planning, autotuning
- **D. Memory-Centric and Emerging Paradigms**
  - **Lecture 13: Near-Memory & Digital In-Memory Computing.** Memory wall; processing-in-DRAM and near-cache; SRAM bit-serial/bit-parallel IMC macros
  - **Lecture 14: Analog In-Memory Computing.** ReRAM/PCM/MRAM crossbars, ADC/DAC overheads, noise and non-idealities; noise-aware DNN mapping
  - **Lecture 15: Neuromorphic Computing.** SNNs, surrogate gradients and ANN-to-SNN conversion; Loihi 2, SpiNNaker 2, TrueNorth
  - **Lecture 16: Photonic Accelerators.** MZI meshes, microring weight banks, O/E conversion overheads; photonic interconnects and co-packaged optics
- **E. AI Systems at Scale**
  - **Lecture 17: Memory Systems, Heterogeneous SoCs & Interconnects.** HBM/3D memories, chiplets and NoCs; NVLink/NVSwitch multi-GPU nodes, MIG partitioning
  - **Lecture 18: Distributed Training & ML Datacenters.** Data/tensor/pipeline/expert parallelism, ZeRO, collectives (NCCL); network fabrics, reliability; emerging directions

## Textbooks

- N/A

## References

- Sze, Vivienne, Yu-Hsin Chen, Tien-Ju Yang, and Joel S. Emer. *Efficient Processing of Deep Neural Networks*. Morgan & Claypool, 2020.
- Hwu, Wen-mei W., David B. Kirk, and Izzat El Hajj. *Programming Massively Parallel Processors: A Hands-on Approach*, 4th ed. Morgan Kaufmann, 2022.
- Hennessy, John L., and David A. Patterson. *Computer Architecture: A Quantitative Approach*, 6th ed. Morgan Kaufmann, 2017.
- Reagen, Brandon, Robert Adolf, Paul Whatmough, Gu-Yeon Wei, and David Brooks. *Deep Learning for Computer Architects*. Morgan & Claypool, 2017.
- Daneshtalab, Masoud, and Mehdi Modarressi. *Hardware Architectures for Deep Learning*. IET, 2020.

## Online Resources

- N/A

## Grading

- Mid-semester exam: 10%
- End-semester exam: 10%
- Project: 80%
