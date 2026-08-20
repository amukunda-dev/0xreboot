---
title: "Data Hazards and Forwarding"
track: how-cpu-works
order: 4
summary: "What happens when one instruction needs a value the pipeline hasn't finished computing yet — and the one case even forwarding can't fix."
prerequisites: [hcw-m3-why-pipeline-throughput-latency]
unlocks: [hazard-detection-forwarding-for-an-in-order-pipeline]
widget: pipeline-stepper
---

<!-- widget mode: hazard — inject a dependent instruction pair, animate forwarding paths, then the load-use bubble -->

## The setup

Take two instructions, back to back:

```
add x7, x5, x6
sub x8, x7, x5
```

The second instruction needs `x7` — but `x7` doesn't exist yet when the
first instruction is issued. It's the *result* of the first instruction,
and in a pipelined CPU, the first instruction hasn't reached Writeback (where
`x7` actually gets stored into the register file) by the time the second
instruction reaches Decode (where it reads `x7` out of the register file).

Walk the cycle timing: if `add` enters the pipeline in cycle 1, its
Writeback happens in cycle 5. `sub` enters one cycle behind it, so its
Decode — where it reads register operands — happens in cycle 3. Cycle 3 is
two cycles before `x7` is actually written. Without intervention, `sub`
reads a stale, wrong value out of `x7`.

This is a **data hazard**: correctness depends on values arriving in an
order the naive pipeline doesn't guarantee.

## The fix: forwarding

The value `sub` needs doesn't actually appear out of nowhere at Writeback —
it was computed by the ALU back in `add`'s Execute stage, in cycle 3. It's
just sitting in a pipeline register, waiting to be written back two cycles
later. Forwarding (also called bypassing) adds a direct wire from the output
of Execute straight into the input of Execute for a later instruction,
skipping the register file entirely.

So instead of `sub` reading a stale `x7` from the register file, hardware
detects "this instruction needs a value that's currently sitting in the
pipeline, one stage ahead" and routes it directly into the ALU input at the
moment it's needed. No stall required — the pipeline keeps moving at one
instruction per cycle, and the result is still correct.

This is the thing to actually watch happen in the widget: forwarding paths
lighting up as the value takes a shortcut instead of the long way through
the register file.

## The case forwarding can't save

Now swap the first instruction for a load:

```
lw x7, 0(x6)
add x8, x7, x5
```

`lw`'s result isn't ready until the *end of its Memory stage* — one stage
later than an ALU result, which is ready at the end of Execute. But `add`
needs `x7` as an input to *its own* Execute stage, which happens one cycle
before `lw`'s Memory stage even finishes.

Run the timing: even with forwarding, the earliest the loaded value exists
anywhere is the end of `lw`'s Memory stage — and `add` needed it one cycle
before that. Forwarding can shorten the wait, but it can't deliver a value
before it's computed. This is the **load-use hazard**, and it's the one data
hazard that plain forwarding structurally cannot eliminate.

The only fix is to stall — insert one bubble cycle so `add`'s Execute lines
up with (or after) the cycle where the loaded value actually becomes
available. That's one wasted cycle, every single time a load is immediately
followed by an instruction that uses its result.

## Why compilers care about this

Because that stall is predictable and avoidable in one specific way: if
there's *any* independent instruction available, the compiler can slot it in
between the load and its use, filling what would otherwise be a bubble with
real work. This is instruction scheduling, and it's a big part of what a
compiler's backend is doing when it reorders code that looks, to you,
functionally identical to what you wrote.

## What's next

Data hazards are about values arriving late. The next module covers a
different kind of hazard entirely — not "the data isn't ready," but
"we're not even sure these are the right instructions to be running."

For a formal treatment of hazard detection and forwarding logic — the kind
of design question this comes up as in an interview — see Q60 in the
question bank.
