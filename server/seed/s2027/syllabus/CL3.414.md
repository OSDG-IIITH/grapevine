---
code: CL3.414
name: Topics in Architectures for NLP
ltpc: 3-1-0-4
faculty: [Manish Shrivastava, Aparajitha Allamaraju]
half: full
---

## Prerequisites

Introduction to NLP or Advanced NLP (preferred)

## Course Outcomes

1. Compare autoregressive, latent-variable, flow and diffusion models on training objective, likelihood, sampling cost and controllability, and state when each is the right choice. Apply Diffusion LMs.
2. Derive the training objective of a masked (discrete) diffusion language model, implement one, and contrast its decoding with autoregressive decoding.
3. Derive the recurrent, convolutional and parallel-scan forms of a linear state space model, implement a selective SSM layer, and analyse its compute, memory and recall limits against attention.
4. Explain test-time memory models (Titans, Atlas, Nested Learning) as online learners that update fast weights and relate them to linear attention and the delta rule.
5. Adapt diffusion, flow and SSM models to speech, and diagnose why they train and converge differently on speech than on text.
6. Design, implement, and evaluate a non-autoregressive or sub-quadratic architecture, including a matched baseline and ablations, and report it reproducibly.

## Syllabus

This course studies the architectures that are challenging the autoregressive Transformer as the default for generative sequence modeling: diffusion and flow models for discrete data, state space models and modern RNNs, and memory-based models that learn at test time. Each family is taught from first principles, then applied to text and speech, and students build one in a substantial project.

1. **Foundations of generative sequence modeling (4 sessions)**
   - This unit provides a common vocabulary for comparing all architectures later in the course. It reviews the main generative paradigms, recaps the Transformer with a focus on its costs (quadratic attention, KV cache, left-to-right decoding), and sets up the three lenses used throughout: attention, recurrence, and convolution.
   - Generative paradigms: autoregressive models, VAEs, GANs, normalizing flows, energy-based models, diffusion
   - Transformer recap: attention, positional encoding, KV cache, sampling strategies, scaling behavior
   - Limits of autoregressive Transformers: quadratic cost, long-context memory, exposure bias, no parallel decoding
   - Evaluating generative models: perplexity, likelihood bounds, sample quality and diversity metrics, long-context benchmarks
2. **Diffusion and flow models for language (6 sessions)**
   - This unit explores text generation using iterative denoising rather than left-to-right processing. Discrete diffusion, its scaling to large language models, and hybrids with autoregressive decoding.
   - DDPM, score-based models and SDEs, flow matching and rectified flows, diffusion for inverse problems
   - Discrete diffusion: D3PM, score entropy (SEDD), masked diffusion language models (MDLM)
   - Large language diffusion models: LLaDA, instruction tuning and alignment of diffusion LMs
   - Block diffusion (BD3-LM): interpolating between autoregressive and diffusion decoding, variable-length generation
   - Inference: sampling schedules, remasking, few-step and distilled samplers, speed versus quality
3. **State space models and modern recurrent architectures (6 sessions)**
   - This unit covers the sub-quadratic alternatives to attention. It starts from linear attention as a recurrence and builds up to selective SSMs, then surveys the wider family and the hybrids now used in production models.
   - Linear attention as an RNN; why classic RNNs fell out of use and what changed
   - Structured SSMs: continuous-time state spaces, HiPPO, discretization, S4 and its convolutional form
   - Selective SSMs: Mamba, input-dependent parameters, hardware-aware parallel scan
   - Mamba-2 and state space duality; RetNet, RWKV, xLSTM, Griffin/Hawk
   - Long convolutions (Hyena) and hybrid models that mix attention with SSM layers (Jamba, Samba)
   - What SSMs cannot do: associative recall, copying, expressivity results, long-context evaluation
4. **Memory, test-time training and continual learning (5 sessions)**
   - Titans, Atlas and Nested Learning arrive as extensions of ideas students already know. A sequence model's state can be treated as the weights of a small network that is trained while the model reads.
   - Memory as weights: attention as associative memory, fast weight programmers, the delta rule and DeltaNet
   - Learning at test time: TTT layers, the inner-loop and outer-loop view, gated DeltaNet
   - Titans: a neural long-term memory driven by surprise, with forgetting; how it is combined with attention
   - Atlas: memorizing the context window rather than single tokens, and the general design space of memory objectives and optimizers
   - Nested Learning: models as nested optimization problems at different time scales; catastrophic forgetting and continual learning basics
5. **Diffusion and SSMs for speech (3 sessions)**
   - This unit applies Units 2 and 3 to speech.
   - Diffusion and flow for speech generation: DiffWave, WaveGrad, Grad-TTS, Voicebox, flow-matching TTS (F5-TTS)
   - SSMs for audio and speech: SaShiMi, Mamba-based ASR and speech enhancement
   - Text versus speech: continuous signals, sequence length, tokenization and codecs, and why convergence is harder for speech

## Textbooks

- None. Mostly research papers:
  - Ho, J., Jain, A., & Abbeel, P. (2020). Denoising diffusion probabilistic models. *NeurIPS*, 33, 6840-6851.
  - Nie, S., Zhu, F., You, Z., Zhang, X., Ou, J., Hu, J., et al. (2026). Large language diffusion models. *NeurIPS*, 38, 50608-50646.
  - Sahoo, S. S., Arriola, M., Schiff, Y., Gokaslan, A., Marroquin, E., Chiu, J. T., et al. (2024). Simple and effective masked diffusion language models. *NeurIPS*, 37, 130136-130184.
  - Arriola, M., Gokaslan, A., Chiu, J., Yang, Z., Qi, Z., Han, J., et al. (2025, May). Block diffusion: Interpolating between autoregressive and diffusion language models. *ICLR* (Vol. 2025, pp. 50726-50753).
  - Behrouz, A., Zhong, P., & Mirrokni, V. (2026). Titans: Learning to memorize at test time. *NeurIPS*, 38, 113506-113543.
  - Behrouz, A., Li, Z., Kacham, P., Daliri, M., Deng, Y., Zhong, P., et al. (2025). Atlas: Learning to optimally memorize the context at test time. arXiv:2505.23735.
  - Behrouz, A., Razaviyayn, M., Zhong, P., & Mirrokni, V. (2026). Nested learning: The illusion of deep learning architectures. *NeurIPS*, 38, 46968-47002.

## Textbooks & References

- None

## Project

Teams of 2-3 build and evaluate one architecture from the course against a matched autoregressive Transformer baseline (comment 9). Project types (pick one):

1. **Reproduce and extend:** reproduce a key result from a course paper at small scale, then test one change of your own (for example, block diffusion with a new remasking schedule).
2. **Apply to a new setting:** take an architecture to a new language, modality or task, such as Indic-language generation, speech synthesis or recognition, or long-document modeling.
3. **Comparative study:** train two or more architecture families under the same compute budget and analyse where each wins (for example, Mamba vs. DeltaNet vs. Transformer on a recall-heavy task).

## Project Milestones

- **Proposal (Week 4), 10%:** 2-page proposal: question, method, data, baseline, evaluation plan
- **Mid-review (Week 8), 15%:** Working baseline and first results; 10-minute check-in
- **Final report and code (Week 13), 25%:** 6-8 page paper in ACL format, plus the repository
- **Presentation and demo (Week 13), 10%:** 15-minute talk with Q&A

## Assessment / Grading (indicative)

- Mid-semester exam: 15%
- End-semester exam: 15%
- Project: 60%
- Seminar: 10%
