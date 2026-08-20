---
title: "Anatomy of One Instruction: Fetch, Decode, Execute, Memory, Writeback"
track: how-cpu-works
order: 2
summary: "Walk lw x5, 0(x6) through all five pipeline stages and see exactly where your variable lives, cycle by cycle."
prerequisites: [hcw-m1-cpu-boot-and-fetch]
unlocks: []
widget: pipeline-stepper
---

<!-- widget mode: single-instruction, no hazards, just narrate the five stages -->

## One instruction, followed the whole way

PC has been incrementing along — using the same fetch mechanism from the last
module — and it now happens to hold the address of this instruction:

```
lw x5, 0(x6)
```

If you've done any RISC-V baremetal work this is recognizable: load a 4-byte
word from the address in `x6`, put it in `x5`. Maybe `x6` holds the address of
a memory-mapped peripheral register. We're not going to decode the bit
encoding yet — that's Module 6 — for now, just trust that the hardware
somehow knows `x5` is the destination, `x6` is the base address, and the
offset is `0`.

What we're following here is the *journey*: the same five-step story every
instruction takes, whether it's this load, an add, or a branch.

## Fetch

The fetch unit reads the instruction word stored at the address PC currently
holds. It's just a memory read — instruction memory (or an I-cache, more on
that in a later track) returns 32 bits, and the fetch stage hands them
forward. PC is updated to point at the next instruction (`PC + 4` for a
32-bit instruction, unless something later overrides that).

At this point the CPU doesn't know it's a load yet. It's just 32 bits.

## Decode

Those 32 bits get split apart. Certain bit ranges are the opcode (says "this
is a load"), certain ranges say which register is the destination (`x5`),
which register is the base (`x6`), and certain ranges encode the immediate
offset (`0`). The decode stage also reads the register file — it fetches the
*current value* sitting in `x6`, because Execute is going to need it.

## Execute

The ALU computes the effective address: `x6 + 0`. For an arithmetic
instruction this stage would be doing the actual arithmetic; for a load or
store, it's doing address calculation. Same ALU, different job depending on
what decode told it to do.

## Memory

The address computed in Execute goes out on the data memory interface, and
whatever 4 bytes live there come back. This is the stage that's a no-op for
most instructions (an `add` doesn't touch memory) but is the entire point for
a `lw`.

## Writeback

The value that came back from Memory gets written into `x5` in the register
file. Only now — five stages after fetch — does the destination register
actually hold the loaded value.

## The part worth sitting with

Every one of those five boxes did real, physical work for this one
instruction. "The CPU executed a load" is a sentence that's hiding five
distinct, separately-timed operations, each of which took one clock cycle in
a simple pipelined design. If you've debugged a peripheral by single-stepping
in a debugger and watching a register update, this is what was happening
underneath each step — you were watching Writeback complete, five cycles
after Fetch started.

Use the widget above to step through this cycle by cycle and watch each stage
light up in turn.

## What's next

Right now we're only picturing one instruction moving through an empty
pipeline. Real programs have many instructions in flight simultaneously,
overlapping across these same five stages — which is the entire reason
pipelining exists, and the entire reason hazards exist. That's next.
