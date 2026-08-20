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

One thing worth adding, because it's the part that's genuinely analog: the
core doesn't start the instant voltage appears. A **power-on reset (POR)**
circuit holds the whole core in reset until the supply rail has climbed past a
threshold and settled. Digital logic misbehaves at half a volt, so the POR's
job is to guarantee nothing executes until the chip is in a state where
execution *means* anything. Only when POR releases does the reset logic seed
PC and let fetch run. This is also why a marginal or slowly-rising supply
produces the most maddening class of bug: the core comes out of reset into a
world that isn't ready yet.

<figure class="fig">
  <svg viewBox="0 0 760 110" xmlns="http://www.w3.org/2000/svg" role="img"
       aria-label="Boot sequence: the supply rail rises while power-on reset holds the core; NRST is released and reset logic runs; the program counter is loaded with a constant fixed in silicon; that address is placed on the bus as a read request; the returned opcode enters the instruction register for the first decode.">
    <defs>
      <marker id="fa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="var(--copper)"/>
      </marker>
    </defs>
    <rect class="f-box" x="2" y="38" width="126" height="56" rx="8"/>
    <rect class="f-hl step step-1" x="2" y="38" width="126" height="56" rx="8"/>
    <text class="f-t" x="65" y="64" text-anchor="middle">VDD rises</text>
    <text class="f-s" x="65" y="81" text-anchor="middle">POR holds core</text>
    <path class="f-ln" d="M134,66 L156,66" marker-end="url(#fa)"/>
    <rect class="f-box" x="160" y="38" width="126" height="56" rx="8"/>
    <rect class="f-hl step step-2" x="160" y="38" width="126" height="56" rx="8"/>
    <text class="f-t" x="223" y="64" text-anchor="middle">NRST released</text>
    <text class="f-s" x="223" y="81" text-anchor="middle">reset logic runs</text>
    <path class="f-ln" d="M292,66 L314,66" marker-end="url(#fa)"/>
    <rect class="f-box" x="318" y="38" width="126" height="56" rx="8"/>
    <rect class="f-hl step step-3" x="318" y="38" width="126" height="56" rx="8"/>
    <text class="f-t" x="381" y="64" text-anchor="middle">PC ← constant</text>
    <text class="f-s" x="381" y="81" text-anchor="middle">fixed in silicon</text>
    <path class="f-ln" d="M450,66 L472,66" marker-end="url(#fa)"/>
    <rect class="f-box" x="476" y="38" width="126" height="56" rx="8"/>
    <rect class="f-hl step step-4" x="476" y="38" width="126" height="56" rx="8"/>
    <text class="f-t" x="539" y="64" text-anchor="middle">Address on bus</text>
    <text class="f-s" x="539" y="81" text-anchor="middle">read request</text>
    <path class="f-ln" d="M608,66 L630,66" marker-end="url(#fa)"/>
    <rect class="f-box" x="634" y="38" width="126" height="56" rx="8"/>
    <rect class="f-hl step step-5" x="634" y="38" width="126" height="56" rx="8"/>
    <text class="f-t" x="697" y="64" text-anchor="middle">Opcode → IR</text>
    <text class="f-s" x="697" y="81" text-anchor="middle">first decode</text>
  </svg>
  <figcaption>the five hardware steps between power-good and the first decoded opcode — no software runs at any point here</figcaption>
</figure>

## Three real answers to the same question

Different architectures wire this differently. Worth seeing all three, since
you've probably touched at least two without connecting them to this:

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

**x86.** The outlier, and the one whose answer is pure archaeology. An x86
core comes out of reset in 16-bit real mode with its instruction pointer
effectively at `0xFFFFFFF0` — sixteen bytes below the 4 GB boundary. Sixteen
bytes is room for almost nothing, which is the point: what lives there is a
jump into the firmware ROM proper. Decades of backward compatibility have
been layered on top, but the seed constant underneath is the same idea as the
other two.

Same underlying question — "where does PC come from before software has run"
— answered with less hardware in one case and more in another, and with a
fixed address inherited from 1978 in the third. None is "correct"; they're
different points on a simplicity-vs-flexibility tradeoff, which is a shape
you'll see constantly once you start noticing it.

**Where this is written down.** All three claims above are worth reading
first-hand in the primary sources rather than taking on trust:

- **RISC-V** — [The RISC-V Instruction Set Manual, Volume II: Privileged
  Architecture](https://riscv.org/specifications/ratified/). Reset behaviour is
  defined here, and the manual deliberately pushes the actual reset and NMI
  vector *addresses* out to a platform specification — which is precisely why
  the value differs from chip to chip instead of being a number you can quote
  from the ISA.
- **Arm Cortex-M** — the [Armv7-M Architecture Reference Manual (DDI
  0403)](https://developer.arm.com/documentation/ddi0403/latest/), section *The
  vector table*, is where the two-word reset load is specified. The
  [Cortex-M4 Devices Generic User Guide (DUI
  0553)](https://developer.arm.com/documentation/dui0553/latest/) covers the
  same ground at user-guide level if the full architecture manual is heavy
  going.
- **x86** — the [Intel® 64 and IA-32 Architectures Software Developer's
  Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html),
  Volume 3A, in the *Processor Management and Initialization* chapter. Look for
  the description of the first instruction executed after reset.
- **Your own chip's reference manual** is the document that matters most in
  practice. The architecture spec tells you the *mechanism*; only the vendor's
  manual tells you the address the silicon in front of you actually uses.

## Boot pins, and a distinction worth getting right

If the reset address is wired into the silicon, how does the same chip boot
from application flash on one board and from a factory serial loader on
another? Boot strapping pins — GPIO straps on many RISC-V SoCs and on ESP32,
`BOOT0` on STM32. Their level is sampled once, as reset is released, and
latched.

The distinction worth getting right is that **the pins don't move the reset
address.** They can't; it's a constant. What changes is what the core finds
when it arrives — and the two architectures put that decision on opposite
sides of the hardware/software line:

- **RISC-V, usually in software.** The reset vector points into a small mask
  ROM. That ROM *is* the first code that runs, and it reads the strap pins
  itself before jumping on to flash, DRAM, or a serial loader. The choice is
  made by instructions you could in principle disassemble.
- **Cortex-M, usually in hardware.** `VTOR` comes out of reset as zero, so the
  core always reads its vector table from `0x00000000`. The pins drive a
  memory-remap multiplexer deciding which physical memory is *visible* at that
  address — main flash, bootloader ROM, or SRAM. The core performs the same
  two-word fetch either way and is none the wiser.

Same knob, opposite side of the line. That's the simplicity-versus-machinery
tradeoff again, and it's worth noticing how consistently RISC-V lands on the
"let software do it" side.

## The punchline

That address — wherever the reset vector points, or whatever the vector table
resolves to — is where the linker script places your reset handler.
`crt0.s`, `_start`, `Reset_Handler`, whatever your particular toolchain calls
it. If you've ever configured a linker script's entry point, or copy-pasted a
startup file from a vendor SDK without reading it closely, you've already
been working with this address. It isn't separate from "how the CPU works" —
it *is* how the CPU works, viewed from the software side instead of the
hardware side.

## Where the constant meets your build

The address is fixed in silicon and can't move, so the burden of agreement
falls entirely on your build. That agreement is the linker script's whole job.
Here is a minimal RV32 script for QEMU's `virt` board, whose boot ROM hands
control to `0x80000000`:

```text
MEMORY
{
  RAM (rwx) : ORIGIN = 0x80000000, LENGTH = 128M
}

ENTRY(_start)

SECTIONS
{
  .text : {
    KEEP(*(.text.init))     /* _start must land at the very base */
    *(.text*)
  } > RAM

  .bss : { *(.bss*) } > RAM

  _stack_top = ORIGIN(RAM) + LENGTH(RAM);
}
```

Two details earn their keep. `.text.init` is listed first, so `_start` lands
at exactly the address control arrives at — place it second and the hardware
jumps into whatever the linker happened to put there instead. And `KEEP()`
exists because nothing in your program ever *calls* `_start`; without it,
link-time garbage collection notices it's unreferenced and discards it,
producing a binary that is perfectly valid and completely unable to boot.

The startup file is where RISC-V's minimalism gets concrete:

```asm
.section .text.init
.globl _start
_start:
    la    sp, _stack_top    # nothing loaded sp for us — that is the point
    call  SystemInit        # clocks, PLL, wait states
    call  main
1:  j     1b                # main must never return
```

That first line is the whole architectural argument in one instruction.
The Cortex-M equivalent of this file never sets `sp` at all — the hardware
already loaded it out of word 0 of the vector table before any instruction
ran. On RISC-V no hardware did that, so `sp` holds whatever reset left behind
until software says otherwise. Less machinery in the silicon, one more line in
your startup file.

## Proving it on your own binary

None of this has to be taken on faith. Two commands on any ELF you've built:

```bash
riscv64-unknown-elf-readelf -h firmware.elf | grep 'Entry point'
# Entry point address:               0x80000000

riscv64-unknown-elf-nm firmware.elf | grep -E '_start|_stack_top'
# 80000000 T _start
# 88000000 A _stack_top
```

The entry point matches the address the boot ROM jumps to, and `_start` sits
exactly there — not one byte later. `_stack_top` is 128 MB above the base,
which is the value `la sp, _stack_top` materialises at runtime.

One RISC-V-specific detail worth pausing on while you're here: the target of a
jump must be instruction-aligned — four bytes normally, two if the compressed
(`C`) extension is enabled. A misaligned target raises an
`instruction-address-misaligned` exception rather than doing something
approximate. And unlike Cortex-M, which hides a Thumb-state flag in the low bit
of every code address, RISC-V keeps addresses plain: the address is just the
address, with no mode encoded in it.

<figure class="fig">
  <svg viewBox="0 0 760 320" xmlns="http://www.w3.org/2000/svg" role="img"
       aria-label="A gdb session attached to QEMU running a RISC-V target. At reset the program counter is 0x1000, inside the on-chip boot ROM. After five instructions control reaches _start at 0x80000000, where the stack pointer is still zero because no hardware loaded it — the first instruction of _start is what sets it.">
    <rect x="0" y="0" width="760" height="320" rx="10" fill="#24292e"/>
    <rect x="0" y="0" width="760" height="30" rx="10" fill="#1b1f23"/>
    <rect x="0" y="22" width="760" height="8" fill="#1b1f23"/>
    <circle cx="20" cy="15" r="5" fill="#3f4750"/>
    <circle cx="38" cy="15" r="5" fill="#3f4750"/>
    <circle cx="56" cy="15" r="5" fill="#3f4750"/>
    <text x="380" y="19" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="#8b949e">riscv64-unknown-elf-gdb — firmware.elf</text>
    <g font-family="var(--font-mono)" font-size="12.5" xml:space="preserve">
      <text class="tline" x="18" y="62" style="animation-delay:0.00s"><tspan fill="#e1a46e">$ </tspan><tspan fill="#e1e4e8">qemu-system-riscv32 -M virt -bios none -kernel firmware.elf -S -s &amp;</tspan></text>
      <text class="tline" x="18" y="82" style="animation-delay:0.55s"><tspan fill="#e1a46e">$ </tspan><tspan fill="#e1e4e8">riscv64-unknown-elf-gdb -q firmware.elf</tspan></text>
      <text class="tline" x="18" y="102" style="animation-delay:1.10s"><tspan fill="#e1a46e">(gdb) </tspan><tspan fill="#e1e4e8">target remote :1234</tspan></text>
      <text class="tline" x="18" y="122" style="animation-delay:1.65s"><tspan fill="#9aa5b1">Remote debugging using :1234</tspan></text>
      <text class="tline" x="18" y="142" style="animation-delay:2.20s"><tspan fill="#e1a46e">(gdb) </tspan><tspan fill="#e1e4e8">info registers pc</tspan></text>
      <text class="tline" x="18" y="162" style="animation-delay:2.75s"><tspan fill="#9aa5b1">pc    </tspan><tspan fill="#ecb98a">0x1000</tspan><tspan fill="#9aa5b1">        0x1000</tspan><tspan fill="#6e7681">      &lt;- reset vector: boot ROM</tspan></text>
      <text class="tline" x="18" y="182" style="animation-delay:3.30s"><tspan fill="#e1a46e">(gdb) </tspan><tspan fill="#e1e4e8">stepi 5</tspan></text>
      <text class="tline" x="18" y="202" style="animation-delay:3.85s"><tspan fill="#9aa5b1">_start () at startup.S:4</tspan></text>
      <text class="tline" x="18" y="222" style="animation-delay:4.40s"><tspan fill="#9aa5b1">4         la  sp, _stack_top</tspan></text>
      <text class="tline" x="18" y="242" style="animation-delay:4.95s"><tspan fill="#e1a46e">(gdb) </tspan><tspan fill="#e1e4e8">info registers pc sp</tspan></text>
      <text class="tline" x="18" y="262" style="animation-delay:5.50s"><tspan fill="#9aa5b1">pc    </tspan><tspan fill="#ecb98a">0x80000000</tspan><tspan fill="#9aa5b1">    0x80000000</tspan></text>
      <text class="tline" x="18" y="282" style="animation-delay:6.05s"><tspan fill="#9aa5b1">sp    </tspan><tspan fill="#ecb98a">0x0</tspan><tspan fill="#9aa5b1">           0x0</tspan><tspan fill="#6e7681">       &lt;- nothing loaded it</tspan></text>
      <text class="tline caret" x="18" y="302" style="animation-delay:6.6s" fill="#e1a46e">(gdb) <tspan fill="#e1e4e8">█</tspan></text>
    </g>
  </svg>
  <figcaption>a representative gdb session against QEMU's RISC-V <code>virt</code> board — reset lands in the boot ROM at 0x1000, and sp is still zero when _start begins</figcaption>
</figure>

## When it goes wrong

Blank memory is the classic case, and it runs through the same mechanism with
no special cases at all:

- Control reaches the reset address and fetches a word that is either all
  zeros (erased RAM) or all ones (unprogrammed flash).
- RISC-V reserves **both** of those encodings as permanently illegal, and does
  so on purpose — precisely so that running into blank memory traps at once
  instead of quietly executing something plausible. It's a rare case of a spec
  spending encoding space on making failure loud.
- The illegal instruction raises an exception, and the hart jumps to whatever
  `mtvec` holds. This early in boot that is often still zero, or garbage.
- So the trap handler is itself blank memory, which raises another illegal
  instruction, which traps again — a tight, silent loop that presents exactly
  like a dead chip.

Cortex-M reaches the same dead end by a more formalised route: the fault
escalates to **HardFault**, and a fault while handling that fault drops the
core into **lockup**, where it stops executing entirely until reset. (Lockup
is the Arm term; the x86 equivalent is the triple fault.)

Either way, the reason a brand-new blank chip doesn't scare anyone is that
this state is recoverable — a debugger can halt and reprogram the core,
because the debug hardware doesn't depend on the CPU making forward progress.

Worth separating two resets that reach the same place by different routes:

- **Cold reset** — power applied from zero. POR holds the core until the rail
  is stable, and every register and peripheral starts from its documented
  reset value.
- **Warm reset** — a watchdog timeout, a software-requested system reset, or
  the reset button, all while the supply stays up. Reset logic re-seeds PC to
  the same constant without waiting on POR, but some state (certain backup
  domains, reset-cause flags) deliberately survives. That surviving state is
  how firmware can tell on boot *why* it rebooted.

<figure class="fig">
  <svg viewBox="0 0 760 272" xmlns="http://www.w3.org/2000/svg" role="img"
       aria-label="Reset timing. The VDD rail ramps up and crosses the power-on-reset threshold. NRST is released shortly after. Only then does chip select go active low and the serial clock burst, as the core performs its first read from external flash.">
    <text class="f-s" x="66" y="51" text-anchor="end">VDD</text>
    <path class="f-axis" d="M80,60 L740,60"/>
    <text class="f-s" x="66" y="103" text-anchor="end">NRST</text>
    <path class="f-axis" d="M80,112 L740,112"/>
    <text class="f-s" x="66" y="155" text-anchor="end">CS</text>
    <path class="f-axis" d="M80,164 L740,164"/>
    <text class="f-s" x="66" y="207" text-anchor="end">SCLK</text>
    <path class="f-axis" d="M80,216 L740,216"/>
    <path class="f-wave" d="M80,60 L104,60 L170,34 L740,34"/>
    <path class="f-wave" d="M80,112 L215,112 L223,86 L740,86"/>
    <path class="f-wave" d="M80,138 L300,138 L304,164 L470,164 L474,138 L740,138"/>
    <path class="f-wave" d="M80,216 L304,216 L304,190 L311,190 L311,216 L318,216 L318,190 L325,190 L325,216 L332,216 L332,190 L339,190 L339,216 L346,216 L346,190 L353,190 L353,216 L360,216 L360,190 L367,190 L367,216 L374,216 L374,190 L381,190 L381,216 L388,216 L388,190 L395,190 L395,216 L402,216 L402,190 L409,190 L409,216 L416,216 L416,190 L423,190 L423,216 L430,216 L430,190 L437,190 L437,216 L444,216 L444,190 L451,190 L451,216 L458,216 L458,190 L465,190 L465,216 L472,216 L740,216"/>
    <g class="cue cue-1">
      <path class="f-mark" d="M170,24 L170,228"/>
      <text class="f-s" x="175" y="245">VDD threshold</text>
    </g>
    <g class="cue cue-2">
      <path class="f-mark" d="M223,24 L223,228"/>
      <text class="f-s" x="228" y="260">NRST released</text>
    </g>
    <g class="cue cue-3">
      <path class="f-mark" d="M304,24 L304,228"/>
      <text class="f-s" x="309" y="245">first fetch</text>
    </g>
    <path class="sweep f-mark" d="M80,20 L80,232" stroke="var(--copper)" stroke-dasharray="0" opacity="0.65"/>
  </svg>
  <figcaption>idealised reset timing, not a scope capture — nothing on CS or SCLK moves until the rail is good and NRST has been released</figcaption>
</figure>

## Check yourself

Suppose you drop the `KEEP()` from around `.text.init`, build with
`-ffunction-sections -Wl,--gc-sections`, and the link succeeds with no
warnings at all. What happens at power-on?

Work it through before reading on: the hardware's behaviour hasn't changed at
all, so the answer is fully determined by what now sits at the address it
jumps to.

Nothing in the program ever references `_start` — it's an entry point, not a
callee — so section garbage collection concludes it's dead and drops
`.text.init` entirely. The linker fills `0x80000000` with whatever section it
placed first instead. And `ENTRY(_start)` does not save you: that only writes
the entry field in the ELF header, which is read by loaders and debuggers, not
by a boot ROM. The ROM jumps to its fixed address regardless and executes
whatever landed there — most likely the middle of an unrelated function, and
from there straight into the illegal-instruction trap loop above.

## What's next

From here on, PC just holds whatever address comes next — sometimes because
it incremented, sometimes because a branch redirected it, sometimes because an
interrupt vectored it elsewhere. The next module follows one instruction all
the way through the pipeline once PC is pointing at it, using the same fetch
mechanism this module just described.
