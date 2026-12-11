---
code: CS7.506
name: Causal Inference
ltpc: 3-1-0-4
faculty: [Naresh Manwani]
half: full
---

## Prerequisites

Course: Statistical Methods in AI; Knowledge: Machine learning, probability theory, linear algebra

## Course Outcomes

In statistics, we are used to search for the best predictors of some random variable. In many situations, however, we are interested in predicting a system's behaviour under manipulations. For such an analysis, we require knowledge about the underlying causal structure of the system. In this course, we study concepts and theory behind causal inference. After doing this course, students will be able to:

1. Explain/describe differences and similarities between randomized and observational studies of effect.
2. Explain/describe the concepts of estimands and counterfactuals.
3. Explain/describe the basic assumptions needed for causal inference.
4. Explain/describe the basic rules of causal graph (DAG) theory.
5. Distinguish between different methods for handling confounding.
6. Learn and apply foundational causal estimation techniques using Pearl's Structural (graphical) causal models to real-world data, in the presence of observed and unobserved variables.
7. Explain different types of causal discovery algorithms, learn their underlying assumptions and shortcomings, and be able to apply them to data using available software.

## Syllabus

1. **Introduction:** Simpson's paradox, applications of causal inference, causality versus correlation.
2. **Potential Outcome:** Potential outcomes and individual treatment effects, the fundamental problem of causal inference.
3. **Association and Causation in Graphs:** Bayesian networks, causal graphs, chains and forks, colliders and their descendants, d-separation.
4. **Causal Models:** Do operator and interventional distributions, backdoor adjustment, and structural causal models (SCM).
5. **Randomized Experiments:** Comparability and co-variate balance, exchangeability, no backdoor paths.
6. **Frontdoor Adjustment:** do-calculus, Graph-Based Identification.
7. **Estimation:** Conditional outcome modeling, grouped conditional outcome modeling, propensity score, inverse probability weighting (IPW), doubly robust methods.
8. **Unobserved Confounding:** No-assumption bounds, monotone treatment response, monotone treatment selection, optimal treatment selection, sensitivity analysis in linear settings.
9. **Instrumental variables:** No-nonparametric identification of ATE, continuous linear setting, nonparametric identification of local ATE, principal stratification, local ATE.
10. **The Difference in Differences:** Introducing time, identification.
11. **Causal Discovery from Observational Data:** Independence-based causal discovery, the PC algorithm, semi-parametric causal discovery, no identifiability without parametric assumption, linear non-Gaussian noise.
12. **Causal Discovery from Interventions:** Structural interventions, parametric interventions, interventional Markov equivalence.

## Textbooks & References

- **Preferred Textbook:** Introduction to Causal Inference from a Machine Learning Perspective, Brady Neal, December 17, 2020.
- **Reference Books:**
  1. Judea Pearl. 2009. Causality: Models, Reasoning and Inference (2nd ed.). Cambridge University Press, USA.
  2. Hernán, M.A., and J.M. Robins. 2020. Causal Inference: What If? Boca Raton: Chapman & Hall / CRC.
  3. Jonas Peters, Dominik Janzing, and Bernhard Schölkopf. 2017. Elements of Causal Inference: Foundations and Learning Algorithms. The MIT Press.

## Grading

- Mid Sem Exam: 20%
- End Sem Exam: 40%
- Scribing: 6%
- Programming Assignments (2 x 8%): 16%
- Paper Presentation: 8%
- Use Case Development and Report Writing: 10%

## Notes

- Upper cap on the number of students: 30 (preference will be given to research students).
