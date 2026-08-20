---
title: "Inside Execute: Integer and Floating-Point Arithmetic"
track: how-cpu-works
order: 8
summary: "What the ALU is actually doing in the Execute stage you've been watching all track, and why floating point needs its own hardware entirely."
prerequisites: [hcw-m7-quantifying-pipeline-cpi-amdahl]
unlocks: []
widget: null
---

## The stage you've been trusting

Every module so far has treated Execute as a black box that "computes the
result." Time to open it.

## Integer arithmetic: mostly single-cycle

RV32I's base integer operations — add, subtract, shift, compare, bitwise
and/or/xor — are all designed to complete in a single ALU pass, which is
exactly why they fit cleanly into one pipeline stage the way Module 2 showed.
The ALU is, at its simplest, one adder circuit with some extra logic to
select between operations and to compute the address calculations that loads
and stores need (which is also just addition — `x6 + 0` from Module 2's
`lw`).

## Multiply and divide: a different budget

A 32×32-bit multiply doesn't fit the same single-cycle budget as an add —
the hardware to do it in one cycle at a competitive clock speed is
significantly larger and burns more power, which matters a lot on an
embedded core where area and power are the actual constraints, not raw
throughput. This is why multiply/divide live in RISC-V's separate "M"
extension rather than the mandatory base ISA: a core can be RV32I-only and
skip that hardware entirely if the target application doesn't need it, or
implement multiply as a multi-cycle operation (several passes through a
smaller multiplier) instead of a single-cycle dedicated unit. Whether M is
present, and how it's implemented, is a real design decision with a real
area/power/latency tradeoff — not just "did they remember to include
multiply."

## Floating point: why it can't just reuse the integer ALU

IEEE-754 floating point represents a number as sign, exponent, and mantissa
— fundamentally different bits doing fundamentally different jobs than a
plain two's-complement integer. Adding two floats isn't "run them through
the same adder" — it requires aligning the exponents first, adding the
aligned mantissas, then normalizing and rounding the result back into valid
IEEE-754 form. That's several distinct steps, not one, and none of them are
what the integer ALU is built to do.

This is why floating point gets its own extension ("F" for single precision,
"D" for double) with its own dedicated datapath, and why plenty of small
embedded cores skip it entirely and do floating-point-like work in fixed-point
integer arithmetic instead — the FPU's area and power cost is a real line
item, and a huge fraction of embedded workloads (control loops, filtering,
fixed-rate sensor math) don't need true floating point to hit their accuracy
targets.

## Closing the loop

Here's the full arc this track just walked, in one pass: a CPU starts from a
hardwired reset address (Module 1), fetches an instruction through five
concrete stages (Module 2), and pipelines many instructions at once for
throughput (Module 3) — which only works if the pipeline is protected from
data hazards (Module 4) and control hazards (Module 5). The bits it's all
operating on have a formal, fixed structure (Module 6), the cost of every
stall and squash can be measured and weighed against fixing it (Module 7),
and the arithmetic sitting inside Execute the whole time is its own set of
real hardware tradeoffs (this module).

That's a complete, concrete model of a real pipeline — not an abstraction
you took on faith, but something you watched happen, one hazard at a time.

## What's next

The next track, **Making the Pipeline Smarter**, picks up exactly where this
one left off: what happens when static branch prediction (Module 5) isn't
good enough, when one pipeline isn't enough instructions per cycle, and when
instructions are allowed to execute out of program order entirely. That
track maps directly onto Q60 through Q65 in the question bank — branch
prediction, superscalar issue, and out-of-order execution as full open-ended
design problems, now with the pipeline fundamentals underneath them already
in place.
