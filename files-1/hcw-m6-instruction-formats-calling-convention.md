---
title: "Naming What You've Seen: RV32I Formats and the Calling Convention"
track: how-cpu-works
order: 6
summary: "Everything Decode was doing in the background, made explicit — the actual bit layout of lw x5, 0(x6) and the register conventions your C compiler already relies on."
prerequisites: [hcw-m5-control-hazards-branch-squash]
unlocks: []
widget: null
---

## What we glossed over

Back in Module 2, Decode "somehow knew" that `lw x5, 0(x6)` meant destination
`x5`, base `x6`, offset `0`. That wasn't hand-waving forever — it was
deliberate sequencing. Now that you've watched five modules of a pipeline
actually behaving, formalizing the encoding underneath it has something
concrete to attach to.

## RV32I's six instruction formats

Every RV32I instruction is a fixed 32 bits, and falls into one of six
formats:

| Format | Used for | Example |
|---|---|---|
| R | register-register ops | `add x9, x10, x11` |
| I | immediate ops, loads | `lw x5, 0(x6)`, `addi x5, x6, 4` |
| S | stores | `sw x5, 0(x6)` |
| B | branches | `beq x5, x6, target` |
| U | large immediates | `lui`, `auipc` |
| J | jumps | `jal` |

The genuinely clever part of the design, worth noticing explicitly: the
register fields (`rd`, `rs1`, `rs2`) sit in the **same bit positions across
every format that uses them**. Decode hardware doesn't need a different
circuit per instruction type to figure out "which bits are the destination
register" — it's always the same bit range, regardless of whether the
instruction turns out to be an R-type or an I-type. That's a deliberate
simplification that keeps the Decode stage from Module 2 small and fast.

## Decoding lw x5, 0(x6) for real

`lw` is I-type. Its 32 bits break down as:

```
imm[11:0]      rs1     funct3   rd      opcode
000000000000   00110   010      00101   0000011
```

- `opcode = 0000011` says "this is a load"
- `funct3 = 010` narrows it to "load word" (as opposed to load byte, load
  halfword)
- `rs1 = 00110` is register 6 (`x6`) — the base address
- `rd = 00101` is register 5 (`x5`) — the destination
- `imm = 0` is the offset

That's the exact information Decode extracted in Module 2. There was no
magic — it's a fixed lookup into a fixed-width word.

## The calling convention

Once you can decode register numbers, the ABI (application binary interface)
convention layered on top of them stops being arbitrary trivia and starts
being "oh, this is just a rule everyone agreed to follow":

| Registers | Role |
|---|---|
| `x0` | hardwired zero |
| `x1` (`ra`) | return address |
| `x2` (`sp`) | stack pointer |
| `x10`–`x17` (`a0`–`a7`) | function arguments / return values |
| `x5`–`x7`, `x28`–`x31` (`t0`–`t6`) | caller-saved temporaries |
| `x8`, `x9`, `x18`–`x27` (`s0`–`s11`) | callee-saved |

None of this is enforced by hardware — `x10` is just a register, the CPU has
no idea it's "supposed to" hold a function argument. It's a convention your
compiler, your linker, and every function you call all agree to honor, so
that code compiled separately can call each other correctly. If you've ever
read a disassembly and wondered why arguments always seem to show up in
`a0`–`a7`, this is why.

## What's next

You now have vocabulary for everything the earlier modules showed you in
motion. The next module puts a number on all of it — how much do stalls and
squashes actually cost, and how do you reason about whether a fix is worth
building.
