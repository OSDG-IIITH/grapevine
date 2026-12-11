---
code: EC2.412
name: CMOS Oscillator Design
ltpc: 3-1-0-4
faculty: [Abhishek Pullela]
half: full
---

## Prerequisites

Analog Electronic Circuits, CMOS References and Regulators/Analog IC Design, mandatory knowledge of Cadence Virtuoso tool.

## Course Outcomes

1. Understand different types of clock generating circuits and their applications.
2. Understand the effect of Process/Supply/Temperature/Mismatch/Jitter/Phase Noise variations in oscillators.
3. Design voltage and current mode relaxation oscillators from scratch for given specifications.
4. Apply compensation techniques for different design constraints, for ex. comparator delay cancellation schemes for low power and switch leakage compensations for high-temperature applications.
5. Understand the challenges of integrating basic blocks like references, comparator, switching circuits, etc.
6. Understand ring and crystal oscillators and advantages and limitations of relaxation oscillators in comparison to ring and crystal oscillators.
7. Understand basic architecture of voltage-controlled oscillator which forms a part of Phase-locked loop.

## Syllabus

1. **Introduction to oscillators**
   - Relaxation, ring, and crystal oscillators; applications of each oscillator, advantages, limitations and trade-offs; block level diagrams of all oscillators and basic understandings; evaluating performance of oscillators and definitions of metrics; short review of noise concepts in resistors, capacitors and MOSFETs.
2. **Voltage mode relaxation oscillator**
   - Basic architecture of voltage mode relaxation oscillator with very less duty cycle; techniques to get 50% duty cycle; final architecture of voltage mode relaxation oscillator with 50% duty cycle; effect of comparator offset and delay on frequency; comparator offset cancellation scheme; different methods for reducing the effect of comparator delay; duty cycling approaches for extremely low power consumption; resistor-less architectures for area optimization; short review of current references and voltage references; analysis of PVT, mismatch and noise impact on frequency of relaxation oscillator.
3. **Leakage, switching and current mode relaxation oscillators**
   - Impact of switch leakage for high-temperature applications; subthreshold leakage compensation; drain/source bulk leakage compensation; bootstrapped switches for low voltage applications; comparator-less architectures; current mode relaxation oscillators, advantages, and limitations; choosing the architectures of references, comparators, and other components based on different specifications.
4. **Crystal oscillators**
   - Introduction to crystal oscillators; small signal model of the crystal; design of negative resistance to cancel the resistance of crystal; modes of operation of the crystal; Barkhausen's criterion for stability and positive feedback; basic crystal oscillator design; feedback circuits to rectify the variations in crystal oscillator; phase noise in crystal oscillators; final crystal oscillator design.
5. **Ring oscillators**
   - Introduction to ring oscillator; PVT variations impact on frequency of ring oscillator; advantages and disadvantages; small signal and large signal analysis of ring oscillator; stages of ring oscillator to get different frequencies and trade-offs; current starved ring oscillators and their frequency expressions; getting different frequencies using current starved ring oscillators; large impact of layout parasitic on ring oscillator frequency; compensation techniques to reduce impact of PVT variations on ring oscillator frequency; use of ring oscillator in voltage controlled oscillators.
6. **Phase-locked loops and VCOs**
   - Brief introduction to phase locked loops; introduction to voltage controlled oscillator and their functionality in phase locked loops; small signal model for VCO; deriving specs for VCO based on PLL specifications; calculating KVCO for ring oscillator; linearizing method for KVCO over frequency range; programmability for current starved ring oscillator to tune the frequency range; AC coupled inverter; use of PDAC and NDAC to control KVCO and output frequency variation; integrating ring oscillator, AC coupled inverter, PDAC and NDAC and running top level simulations; trade-offs and architectures for each application.

## Textbooks & References

1. Behzad Razavi. Design of Analog CMOS Integrated Circuits. 2005.
2. P. E. Allen and D. R. Holberg, "CMOS Analog Circuit Design," 2nd Edition, Oxford University Press, New York, 2004.
3. Gray, Paul R. and Robert G. Meyer. "Analysis and Design of Analog Integrated Circuits." (1993).

## Grading

- Assignments: 20%
- Quiz: 7.5%
- Mid Semester Exam: 10%
- End Semester Exam: 12.5%
- Mid Project: 20%
- End Project: 30%
