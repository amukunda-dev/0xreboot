---
title: "Before Instruction Zero: How a CPU Knows Where to Start"
track: how-cpu-works
order: 1
summary: "How the fetch unit gets its very first address, and why the reset handler in your vendor SDK is the answer."
prerequisites: []
unlocks: []
widget: null
---

## The chicken-and-egg problem

Right before you power up a CPU, nothing in memory means anything yet. There's
no stack. There's no `main()`. Nothing has been "loaded" — that word implies a
loader, and the loader is software, and software hasn't run yet.

So here's the question this module actually answers: at the exact instant
power is applied, how does the fetch unit know what address to read?

It's not a trick question, and the answer isn't complicated once you see it —
but almost nobody stops to ask it, because by the time you're writing embedded
C you've usually inherited a vendor SDK's boot code and never had a reason to
look underneath it.

## The answer: a hardwired constant

The program counter's very first value isn't computed by anything. It's a
hardware constant, wired into the core at design time. On power-on or reset,
dedicated reset logic forces PC to that fixed address — and then the fetch
unit does exactly what it always does: read instruction memory at PC.

That's the whole trick. There's no special "boot fetch" circuit that behaves
differently from normal fetch. Instruction #1 is fetched by the same logic
that fetches instruction #4,000,000 — it just happens to be the first time
that logic has run, with PC seeded to a value nobody computed.

## Two real answers to the same question

Different architectures wire this differently. Worth seeing both, since
you've probably touched both without connecting them to this:

**RISC-V.** The reset vector is implementation-defined by whoever built the
chip — commonly a fixed address like `0x1000` that points into an on-chip
boot ROM, sometimes configurable via strap pins at board design time. There's
no dedicated hardware mechanism beyond "force PC to this constant." Whatever
lives at that address is expected to set up a stack and jump to real code.

**Arm Cortex-M.** More machinery: the very first fetch doesn't even go
through the normal instruction path. The core reads a *vector table* at
address `0x00000000` — word 0 is loaded directly into the stack pointer, word
1 is loaded into PC as the reset handler address. There's dedicated silicon
for this two-word load, and only after both are set does normal instruction
fetch begin.

Same underlying question — "where does PC come from before software has run"
— answered with less hardware in one case and more in the other. Neither is
"correct"; they're different points on a simplicity-vs-flexibility tradeoff,
which is a shape you'll see constantly once you start noticing it.

## The punchline

That address — wherever the reset vector points, or whatever the vector table
resolves to — is where the linker script places your reset handler.
`crt0.s`, `_start`, `Reset_Handler`, whatever your particular toolchain calls
it. If you've ever configured a linker script's entry point, or copy-pasted a
startup file from a vendor SDK without reading it closely, you've already
been working with this address. It isn't separate from "how the CPU works" —
it *is* how the CPU works, viewed from the software side instead of the
hardware side.

## What's next

From here on, PC just holds whatever address comes next — sometimes because
it incremented, sometimes because a branch redirected it, sometimes because an
interrupt vectored it elsewhere. The next module follows one instruction all
the way through the pipeline once PC is pointing at it, using the same fetch
mechanism this module just described.
