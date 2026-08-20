# The Embedded & Silicon Design Question Bank

200 **open-ended design** questions spanning firmware, real-time systems, and
silicon architecture — from a single-peripheral thermometer up to designing the
processor for an Android phone. Every question carries concrete **design
constraints** (the numbers that force real tradeoffs) and a **probes** line (what
a strong answer should reach).

## How it's organized

Twelve parts by domain. Because firmware design and silicon microarchitecture are
different skill axes, **difficulty is ordered within each part** rather than
globally; the parts themselves run roughly foundational → real-time → silicon →
platform.

1. Foundations & Single-Function Devices — Q1–18
2. Multi-Peripheral Products — Q19–38
3. Real-Time & RTOS Systems — Q39–58
4. Processor & Core Microarchitecture — Q59–76
5. Heterogeneous & Multi-Core Architecture — Q77–92
6. Memory Hierarchy & Systems — Q93–108
7. Interconnect & Bus Fabric — Q109–122
8. Interrupts, Timers & Determinism — Q123–136
9. Power, Clock & Thermal — Q137–150
10. Security & Functional Safety — Q151–166
11. Connectivity & Protocols — Q167–180
12. SoC & Platform Architecture (capstone) — Q181–200

**How to use it:** drive the loop an interviewer wants — clarify requirements →
choose the hardware/compute model → decompose into tasks/ISRs/blocks → define data
flow and memory → handle failure, power, security, and updates → state tradeoffs
out loud. The *constraints* are what should shape the architecture; the *probes*
are the concepts a complete answer touches.

Questions tagged **[scenario]** are framed as a real on-the-job situation rather
than a clean spec. Constraint figures are representative targets for calibration,
not spec — adjust them to the product you have in mind.

---

## Part 1 — Foundations & Single-Function Devices (Q1–18)
*Single MCU, bare-metal, one clear function.*

1. **Digital thermometer** reading a sensor onto a 7-segment display.
   - *Constraints:* 8-bit MCU, ≤2 KB RAM, ±0.5 °C, ≥2 Hz update, <$2 BOM, coin-cell months.
   - *Probes:* ADC scaling, fixed-point, display multiplexing, super-loop timing.
2. **Button-controlled LED dimmer** via PWM.
   - *Constraints:* one timer, ≥8-bit PWM, flicker-free (>200 Hz), <50 ms perceived response.
   - *Probes:* PWM resolution, gamma correction, debounce.
3. **Reaction-timer game** — LED lights, user presses, measure response.
   - *Constraints:* 1 ms resolution, randomized 1–5 s start, zero false starts.
   - *Probes:* input capture, ISR timestamping, PRNG seeding.
4. **Button debounce subsystem** for N buttons.
   - *Constraints:* tolerate 10 ms bounce, <20 ms latency, one timer ISR for all.
   - *Probes:* sampled debounce, hysteresis, state per button.
5. **Ultrasonic rangefinder (HC-SR04)** over UART.
   - *Constraints:* 2 cm–4 m, ±1 cm, 20 Hz, timeout on no echo.
   - *Probes:* input capture, echo timing, timeout handling.
6. **Temperature-driven fan controller.**
   - *Constraints:* proportional above 40 °C, ≥20% min duty (anti-stall), 2 °C hysteresis, silent when cool.
   - *Probes:* control law, hysteresis, PWM stall behavior.
7. **Interrupt-driven rotary encoder reader.**
   - *Constraints:* up to 1000 pulses/s, no missed edges, direction + velocity.
   - *Probes:* quadrature decoding, ISR budget, robustness.
8. **4×4 keypad matrix scanner.**
   - *Constraints:* full scan ≤10 ms, ghosting handled, debounced.
   - *Probes:* row/column scan, ghosting, timing vs responsiveness.
9. **Battery-voltage monitor with warning LED.**
   - *Constraints:* ±2%, configurable threshold, µA quiescent, filtered.
   - *Probes:* divider, ADC reference, low-pass filter, hysteresis.
10. **HD44780 character-LCD driver, 4-bit parallel.**
    - *Constraints:* respect busy/timing, non-blocking API, <5% CPU.
    - *Probes:* init sequence, busy-flag vs delay, nibble writes.
11. **Single-intersection traffic-light FSM.**
    - *Constraints:* all-red safe default on fault, configurable timings, pedestrian request.
    - *Probes:* finite state machine, fail-safe state, timed transitions.
12. **Frequency counter** on an input square wave.
    - *Constraints:* 1 Hz–1 MHz, ±0.1%, 1 s gate window.
    - *Probes:* input capture, gating, overflow, range vs accuracy.
13. **Servo positioner from a potentiometer.**
    - *Constraints:* 50 Hz frame, 1–2 ms pulse, ±1° stability, input smoothing.
    - *Probes:* ADC-to-pulse mapping, timing, jitter.
14. **Capacitive touch on/off switch.**
    - *Constraints:* works through 3 mm plastic, baseline-drift tracking, <100 ms, noise-immune.
    - *Probes:* charge-transfer sensing, drift tracking, threshold + hysteresis.
15. **Stopwatch with lap** using two buttons.
    - *Constraints:* 10 ms resolution, coin-cell months, debounced.
    - *Probes:* tick counter, elapsed vs lap state, display rate.
16. **Soil-moisture plant monitor.**
    - *Constraints:* duty-cycled sensing (once/min), µA average, field-calibratable.
    - *Probes:* thresholding, duty cycling, calibration.
17. **Kitchen timer** with rotary encoder + buzzer.
    - *Constraints:* 1 s–99 min, >70 dB alarm, sub-1 s UI latency.
    - *Probes:* encoder decode, countdown, buzzer tones.
18. **UART command console.**
    - *Constraints:* 115200 baud, no dropped chars at line rate, ≤256 B buffer.
    - *Probes:* ring buffer, line parsing, command dispatch.

---

## Part 2 — Multi-Peripheral Products (Q19–38)
*Multiple peripherals, super-loop or light RTOS, comms and storage.*

19. **Digital bathroom scale.**
    - *Constraints:* ±0.1 kg to 150 kg, 24-bit ADC, auto-off <10 µA, AAA-months.
    - *Probes:* load cell, moving-average filter, tare/calibration, auto-off.
20. **Programmable thermostat.**
    - *Constraints:* ±0.5 °C, weekly schedule in NVM, relay anti-short-cycle ≥3 min, mains-safe.
    - *Probes:* RTC scheduling, hysteresis, persistence, relay control.
21. **Accelerometer step counter.**
    - *Constraints:* >95% accuracy walking, <30 µA, 7-day battery.
    - *Probes:* peak detection, false-step rejection, duty cycling.
22. **SD-card data logger.**
    - *Constraints:* 10 kSPS aggregate, power-loss-safe writes, FAT32, days of capacity.
    - *Probes:* DMA, filesystem, buffering/flush, atomicity.
23. **Garage-door controller.**
    - *Constraints:* reverse on obstruction <0.5 s, fail-safe stop, UL 325 mindset.
    - *Probes:* safety FSM, obstruction handling, limit switches.
24. **Metering smart plug.**
    - *Constraints:* ±1% power, mains isolation, 10 A relay, brown-out-safe.
    - *Probes:* RMS computation, isolation, relay control.
25. **I2C sensor hub with unified register interface.**
    - *Constraints:* 400 kHz bus, 8 sensors, recover from a stuck bus.
    - *Probes:* master scheduling, register-map design, error recovery.
26. **Closed-loop DC motor speed controller (PID + encoder).**
    - *Constraints:* 1 kHz loop, <2% steady-state error, anti-windup.
    - *Probes:* PID tuning, loop rate, encoder feedback.
27. **WAV player to an I2S DAC.**
    - *Constraints:* 44.1 kHz/16-bit stereo, zero underruns, DMA double-buffer.
    - *Probes:* I2S streaming, DMA, buffer management.
28. **E-ink price tag on a low-power radio.**
    - *Constraints:* <15 µA sleep, <5 s update, 5-year coin cell, radio duty <0.1%.
    - *Probes:* deep sleep, wake scheduling, energy budget, e-ink refresh.
29. **Coffee-machine controller.**
    - *Constraints:* dry-boil cutoff, over-temp <150 °C, watchdog-protected.
    - *Probes:* brew FSM, thermal control, safety cutoffs.
30. **Bike computer.**
    - *Constraints:* hall pulses to 60 km/h, low-power display, months battery, persistent odometer.
    - *Probes:* pulse counting, wheel config, persistence.
31. **CAN sensor node.**
    - *Constraints:* 500 kbps, message priority, bus-off recovery, <5 ms report jitter.
    - *Probes:* CAN framing, recovery, periodic vs event tx.
32. **Smoke detector.**
    - *Constraints:* <10 µA quiescent, 10-year battery, mandated chirp, self-test.
    - *Probes:* chamber sensing, alarm logic, ultra-low-power.
33. **RFID access reader.**
    - *Constraints:* <300 ms read-to-unlock, offline credential cache, tamper log.
    - *Probes:* protocol, caching, lock control, tamper.
34. **CC/CV battery charger.**
    - *Constraints:* ±1% current/voltage, thermal cutoff, safe termination, fault latch.
    - *Probes:* charge state machine, regulation, safety.
35. **PPG heart-rate monitor.**
    - *Constraints:* ±3 BPM at rest, ambient-light rejection, <5 mA active.
    - *Probes:* LED drive, bandpass filtering, peak detection.
36. **Sous-vide controller.**
    - *Constraints:* ±0.1 °C, slow thermal plant, safe over-temp, setpoint UI.
    - *Probes:* PID on slow plant, safety, UI.
37. **Gas-leak detector with shutoff valve.**
    - *Constraints:* sensor warm-up handling, confirm 2× before alarm, fail-safe valve close.
    - *Probes:* calibration, false-alarm rejection, fail-safe actuation.
38. **Solar-powered weather station.**
    - *Constraints:* multi-sensor I2C, hourly logging for 30 days, calibrated, solar + battery.
    - *Probes:* sampling schedule, storage, energy harvesting.

---

## Part 3 — Real-Time & RTOS Systems (Q39–58)
*RTOS, hard real-time deadlines, power budgets, wireless stacks.*

39. **Smartwatch firmware architecture.**
    - *Constraints:* 18 h battery, <200 ms UI wake, tickless idle, BLE + sensors + display.
    - *Probes:* task decomposition, power tiers, sensor batching.
40. **Drone flight controller.**
    - *Constraints:* 1–8 kHz control loop, <500 µs jitter, IMU fusion, failsafe on link loss, arming.
    - *Probes:* control loop, ISR timing budget, sensor fusion, failsafe.
41. **BLE fitness band, 7-day battery.**
    - *Constraints:* ≤100 µA avg, 90 mAh, sensor duty cycling, tuned BLE connection interval.
    - *Probes:* energy budget, sleep states, wake sources.
42. **WiFi thermostat with cloud + OTA.**
    - *Constraints:* control loop unaffected by network stalls, A/B OTA, reconnect backoff, 24/7 uptime.
    - *Probes:* blocking-call isolation, OTA, resilience.
43. **Wireless earbud.**
    - *Constraints:* <40 ms audio latency, L/R sync <100 µs, 5 h play, ear-detect, case comms.
    - *Probes:* audio pipeline, sync, power tiers.
44. **Robot vacuum.**
    - *Constraints:* obstacle stop <100 ms, 90-min runtime, coverage mapping, dock-seek.
    - *Probes:* real-time sensing, scheduling, navigation, fault handling.
45. **Deterministic PLC-style controller.**
    - *Constraints:* fixed 1 ms scan, <50 µs jitter, WCET-bounded, watchdog.
    - *Probes:* determinism, WCET analysis, scan cycle.
46. **Real-time audio effects pedal.**
    - *Constraints:* <5 ms round-trip latency, 48 kHz, fixed-point DSP, no underruns.
    - *Probes:* block size vs latency, DMA I/O, DSP.
47. **Infusion pump.** **[scenario]**
    - *Constraints:* ±5% dose accuracy, occlusion detect <30 s, redundant monitor, IEC 60601.
    - *Probes:* motor accuracy, alarm priority, redundancy.
48. **Cellular GPS tracker.**
    - *Constraints:* one fix/5 min, cellular current spikes buffered, 30-day battery, geofencing.
    - *Probes:* GNSS strategy, power spikes, store-and-forward.
49. **Camera module.**
    - *Constraints:* 30 fps 1080p, zero dropped frames, DMA triple-buffer, <100 ms startup.
    - *Probes:* sensor config, DMA, buffering.
50. **Thread/Zigbee mesh light with OTA.**
    - *Constraints:* <200 ms command latency across 5 hops, OTA over mesh, group sync.
    - *Probes:* mesh routing, latency, OTA-over-mesh.
51. **EV charging-station controller.**
    - *Constraints:* IEC 61851 control pilot, ±1% metering, GFCI trip <100 ms, contactor safety.
    - *Probes:* pilot state machine, metering, fault detection.
52. **Legged-robot joint controller.**
    - *Constraints:* 1 kHz joint loop, synchronized multi-axis, balance sensing, deterministic.
    - *Probes:* real-time control, gait scheduling, sync.
53. **POS payment terminal.** **[scenario]**
    - *Constraints:* secure PIN entry, tamper wipe <1 s, EMV L1/L2, PCI-PTS.
    - *Probes:* secure input, tamper response, EMV flow.
54. **Continuous glucose monitor.**
    - *Constraints:* <10 µA sensing, 14-day life, drift calibration, BLE bursts.
    - *Probes:* micro-power sensing, calibration, connectivity.
55. **Solar-inverter MPPT control.**
    - *Constraints:* 20 kHz control loop, anti-islanding <2 s, thermal derate, >97% efficiency.
    - *Probes:* fast control loop, MPPT, protection.
56. **3D-printer motion controller.**
    - *Constraints:* coordinated 4-axis, lookahead planning, thermal PID, sub-ms step timing.
    - *Probes:* motion planning, real-time coordination, thermal.
57. **BLDC field-oriented control drive.**
    - *Constraints:* current sampling synced to 20 kHz PWM, <1° angle error, over-current trip <10 µs.
    - *Probes:* FOC math, synchronized sampling, fault trip.
58. **Hearing aid.**
    - *Constraints:* <8 ms latency, <1 mW, feedback cancellation, tiny fixed-point DSP.
    - *Probes:* ultra-low latency, micro-power, DSP.

---

## Part 4 — Processor & Core Microarchitecture (Q59–76)
*Silicon: designing the core itself.*

59. **5-stage in-order RISC-V pipeline.**
    - *Constraints:* single-issue, ~100 MHz on FPGA, minimal area, correct hazard handling.
    - *Probes:* pipeline stages, forwarding, stalls, branch resolution.
60. **Hazard detection & forwarding for an in-order pipeline.**
    - *Constraints:* no NOP-padding for common cases, ≤1-cycle load-use penalty.
    - *Probes:* forwarding paths, load-use interlock, stall logic.
61. **Branch predictor for an embedded core.**
    - *Constraints:* <2 KB state, >90% accuracy on control-heavy code, 1-cycle predict.
    - *Probes:* BHT/BTB, gshare, misprediction recovery.
62. **Instruction fetch unit with a small I-cache.**
    - *Constraints:* 16 KB, sustain 1 instr/cycle, tolerate misses without stalling the frontend.
    - *Probes:* fetch buffer, prefetch, miss handling.
63. **2-wide superscalar in-order core.**
    - *Constraints:* dual-issue with dependency checks, area budget, mobile-class IPC.
    - *Probes:* issue logic, structural hazards, register-file ports.
64. **Out-of-order execution engine (Tomasulo-style).**
    - *Constraints:* 8-entry ROB, precise exceptions, single-cycle common ops.
    - *Probes:* register renaming, reservation stations, ROB, precise state.
65. **Load/store unit for an OoO core.**
    - *Constraints:* memory disambiguation, store-to-load forwarding, TSO-like ordering.
    - *Probes:* load/store queue, disambiguation, forwarding, ordering.
66. **Single-cycle MAC unit for a DSP core.**
    - *Constraints:* 16×16 MAC, saturating, pipelined for throughput.
    - *Probes:* pipelining, saturation, accumulator width.
67. **FPU for an embedded core.**
    - *Constraints:* IEEE-754 single precision, area-limited, defined subnormal policy.
    - *Probes:* pipeline, rounding, exceptions, area/perf tradeoff.
68. **128-bit SIMD/vector unit for a mobile core.**
    - *Constraints:* shared or separate register file, power-gateable, lane masking.
    - *Probes:* lane datapath, masking, register file, power.
69. **Exception/trap handling logic (RISC-V).**
    - *Constraints:* precise exceptions, <5-cycle trap entry, nesting support.
    - *Probes:* pipeline flush, CSR save, vectoring, precise state.
70. **Deterministic no-speculation real-time core.**
    - *Constraints:* bounded WCET, locked/absent caches, single-cycle-predictable timing.
    - *Probes:* determinism vs performance, TCM, predictability.
71. **Register file for a 2-issue core.**
    - *Constraints:* 4 read / 2 write ports, low area, timing closure at target freq.
    - *Probes:* port banking, area, timing.
72. **Decode/microcode unit for a variable-length ISA.**
    - *Constraints:* variable-length decode, sustain issue width, area.
    - *Probes:* length decode, micro-op mapping, decode bandwidth.
73. **Always-on sensor-hub core.**
    - *Constraints:* <100 µW active, wake <10 µs, tiny footprint, runs light DSP.
    - *Probes:* micro-power design, wake latency, minimal pipeline.
74. **Scalar core with a tightly-coupled accelerator interface.**
    - *Constraints:* <10-cycle offload latency, coherent or DMA data path.
    - *Probes:* accelerator coupling, offload cost, coherency.
75. **MMU/MPU for an application core.**
    - *Constraints:* page tables or region MPU, TLB, <5% overhead.
    - *Probes:* TLB, page walk, protection, RTOS vs Linux needs.
76. **Lockstep dual-core for safety.**
    - *Constraints:* cycle-by-cycle compare, fault detect <1 µs, ASIL-D.
    - *Probes:* lockstep, comparator, diverse timing, fault reaction.

---

## Part 5 — Heterogeneous & Multi-Core Architecture (Q77–92)
*big.LITTLE, coherency, AMP/SMP, accelerators.*

77. **big.LITTLE architecture for a smartphone SoC.**
    - *Constraints:* 4 big + 4 little, shared coherent LLC, migration <5 ms, thermal-bound.
    - *Probes:* cluster design, task migration, coherency, scheduler hints, DVFS.
78. **Cache-coherency protocol for a 4-core cluster.**
    - *Constraints:* MESI/MOESI, scalable to 8 cores, bandwidth-aware.
    - *Probes:* coherency states, snoop vs directory, false sharing, ordering.
79. **AMP: real-time core + Linux application core on one SoC.**
    - *Constraints:* RT core deterministic, shared-memory IPC, hardware isolation.
    - *Probes:* partitioning, IPC, memory protection, boot sequencing.
80. **DVFS + scheduling for a heterogeneous multi-core.**
    - *Constraints:* per-cluster V/f, 4 W thermal cap, race-to-idle vs pacing.
    - *Probes:* DVFS domains, energy-aware placement, thermal.
81. **Inter-core comms for a 3-domain SoC (RT + apps + DSP).**
    - *Constraints:* <1 µs mailbox latency, lock-free queues, coherency boundaries.
    - *Probes:* mailboxes, shared memory, synchronization.
82. **Many-core embedded processor (16+ cores).**
    - *Constraints:* NoC interconnect, scalable/non-coherent, memory bandwidth.
    - *Probes:* NoC, coherency at scale, programming model.
83. **Cluster power-gating and idle management.**
    - *Constraints:* retain-or-off, wake <50 µs, leakage budget.
    - *Probes:* power domains, retention, wake latency, race-free transitions.
84. **Multi-core SoC boot and core bring-up.**
    - *Constraints:* secure boot on primary, staged secondary release, <500 ms to app.
    - *Probes:* boot core, secondary release, secure chain, sync.
85. **Heterogeneous CPU + GPU + NPU compute SoC.**
    - *Constraints:* shared memory, IO-coherent, bandwidth arbitration, power.
    - *Probes:* accelerator integration, coherency, bandwidth, scheduling.
86. **Task migration between asymmetric cores.**
    - *Constraints:* preserve state, <5 ms, account for cache-warmup cost.
    - *Probes:* context migration, cache effects, scheduler policy.
87. **Real-time safety island inside an application SoC.**
    - *Constraints:* isolated RT core, freedom from interference, watchdogs the main SoC.
    - *Probes:* isolation, monitoring, safe state.
88. **Memory-bandwidth arbitration across CPU/GPU/display/camera.**
    - *Constraints:* guarantee display refresh (no tearing), QoS classes, DRAM efficiency.
    - *Probes:* QoS, arbitration, isochronous guarantees, DRAM scheduling.
89. **Cache partitioning for mixed-criticality workloads.**
    - *Constraints:* isolate RT from best-effort, way-partitioning, bounded interference.
    - *Probes:* way/set partitioning, WCET, isolation.
90. **Coherent accelerator interface (CXL/CCIX-style).**
    - *Constraints:* coherent shared memory with accelerator, ordering, latency.
    - *Probes:* coherency extension, ordering, protocol.
91. **Core allocation on a phone under thermal throttling.** **[scenario]**
    - *Constraints:* sustain UI + background sync under a 3 W skin-temp cap.
    - *Probes:* thermal management, scheduling, DVFS, perceived performance.
92. **Dual-OS SoC (secure RTOS + rich OS) with a hypervisor.**
    - *Constraints:* TrustZone-style isolation, <10% virtualization overhead.
    - *Probes:* virtualization, secure world, resource partitioning.

---

## Part 6 — Memory Hierarchy & Systems (Q93–108)
*Caches, TCM, DMA, controllers, reliability.*

93. **L1 data cache for an embedded core.**
    - *Constraints:* 32 KB, 4-way, 1-cycle hit, write-back, target freq.
    - *Probes:* associativity, replacement, write policy, timing.
94. **Two-level cache hierarchy.**
    - *Constraints:* L1 32 KB / L2 512 KB, inclusion policy, miss-latency budget.
    - *Probes:* inclusion/exclusion, L2 design, latency, bandwidth.
95. **Tightly-coupled memory (TCM) alongside a cache.**
    - *Constraints:* deterministic single-cycle access, DMA-accessible, no cache pollution.
    - *Probes:* TCM vs cache, determinism, DMA, address mapping.
96. **Cache replacement policy for a workload.**
    - *Constraints:* beat LRU on streaming, low hardware cost.
    - *Probes:* LRU/PLRU/RRIP, scan/streaming resistance, cost.
97. **Write buffer and store handling.**
    - *Constraints:* hide write latency, maintain ordering, coalesce.
    - *Probes:* write buffer, coalescing, ordering, store-forwarding.
98. **DMA controller and its memory arbitration.**
    - *Constraints:* N channels, scatter-gather, priority, don't starve the CPU.
    - *Probes:* descriptors, arbitration, cache coherency.
99. **DRAM memory controller.**
    - *Constraints:* LPDDR4, bank/row scheduling, refresh, QoS, power-down.
    - *Probes:* scheduling, refresh, open/close-page, power states.
100. **CPU↔DMA cache coherency.**
     - *Constraints:* no stale data, minimal flush overhead, correctness.
     - *Probes:* IO-coherency, cache-maintenance ops, ordering.
101. **Scratchpad + cache hybrid for a DSP.**
     - *Constraints:* deterministic data buffers + cached code, DMA-fed.
     - *Probes:* scratchpad, double-buffering, determinism.
102. **MPU regions for an RTOS.**
     - *Constraints:* per-task isolation, <5% overhead, limited region count.
     - *Probes:* MPU regions, isolation, fault handling.
103. **TLB and page-walk cache.**
     - *Constraints:* good hit rate on typical workload, bounded walk latency, multi-level.
     - *Probes:* TLB, walk cache, ASIDs, coverage.
104. **Memory system for a deterministic real-time core.**
     - *Constraints:* no cache jitter, locked cache or TCM, bounded access.
     - *Probes:* cache locking, TCM, WCET.
105. **ECC and memory reliability for a safety system.**
     - *Constraints:* SECDED, scrubbing, error reporting, latency impact.
     - *Probes:* ECC codes, scrubbing, fault handling.
106. **Wear-leveling layer over flash/FRAM.**
     - *Constraints:* 100k-cycle endurance, power-loss-safe, low RAM overhead.
     - *Probes:* wear leveling, journaling, power-loss atomicity.
107. **MMIO address decoding and access.**
     - *Constraints:* peripheral map, alignment, device-memory ordering, access width.
     - *Probes:* MMIO, memory types, ordering, decode.
108. **Memory for an always-on low-power domain.**
     - *Constraints:* state retention in deep sleep, µW leakage, fast wake.
     - *Probes:* retention RAM, leakage, partitioning, wake.

---

## Part 7 — Interconnect & Bus Fabric (Q109–122)
*On-chip and chip-to-chip communication.*

109. **On-chip bus for a simple MCU.**
     - *Constraints:* CPU + a few peripherals, low area, single master.
     - *Probes:* bus protocol, arbitration, address decode.
110. **AMBA AXI interconnect.**
     - *Constraints:* multi-master/slave, outstanding transactions, QoS.
     - *Probes:* AXI channels, arbitration, ordering, outstanding depth.
111. **Network-on-Chip for a many-core SoC.**
     - *Constraints:* mesh topology, low latency, deadlock-free routing, bandwidth.
     - *Probes:* topology, routing, flow control, deadlock, QoS.
112. **Bus arbitration with real-time guarantees.**
     - *Constraints:* bounded worst-case access latency, priority + fairness.
     - *Probes:* arbitration policy, WCET, starvation avoidance.
113. **Fast-fabric to slow-APB peripheral bridge.**
     - *Constraints:* clock-domain crossing, latency, backpressure.
     - *Probes:* bridging, CDC, buffering.
114. **QoS arbitration for display + camera + CPU.**
     - *Constraints:* guarantee isochronous display, best-effort CPU.
     - *Probes:* QoS classes, isochronous traffic, arbitration.
115. **Clock-domain crossing for a multi-clock SoC.**
     - *Constraints:* metastability-safe, low latency, throughput.
     - *Probes:* synchronizers, async FIFOs, handshakes, MTBF.
116. **Coherent interconnect (ACE-style).**
     - *Constraints:* snoop channels, ordering, scalability.
     - *Probes:* coherent fabric, snoop, ordering.
117. **Low-power interconnect with clock gating.**
     - *Constraints:* gate idle paths, wake latency, power domains.
     - *Probes:* clock gating, power domains, wake.
118. **Debug/trace bus for an SoC.**
     - *Constraints:* non-intrusive trace, bandwidth, on-chip buffer vs export.
     - *Probes:* trace, timestamping, bandwidth, intrusiveness.
119. **Interrupt distribution interconnect for many cores.**
     - *Constraints:* route interrupts to any core, affinity, latency.
     - *Probes:* interrupt routing, affinity, distribution.
120. **Chiplet die-to-die interconnect.**
     - *Constraints:* high bandwidth, low latency, coherency across die, power.
     - *Probes:* die-to-die link, coherency, SerDes, latency.
121. **Modular sensor bus.**
     - *Constraints:* hot-plug, addressing, error detection, cable length.
     - *Probes:* bus protocol, addressing, robustness.
122. **Bus error handling and recovery.**
     - *Constraints:* detect timeouts/faults, recover without hang, report.
     - *Probes:* error responses, timeouts, recovery.

---

## Part 8 — Interrupts, Timers & Determinism (Q123–136)
*Interrupt controllers, timing, real-time scheduling.*

123. **Interrupt controller for a single-core MCU.**
     - *Constraints:* N sources, priority levels, <10-cycle latency, nesting.
     - *Probes:* priority, masking, nesting, vectoring.
124. **RISC-V CLINT (timer + software interrupts).**
     - *Constraints:* per-hart mtime/mtimecmp, software IPIs, multi-hart.
     - *Probes:* timer compare, IPI, memory-mapped design, multi-hart.
125. **RISC-V CLIC (fast vectored interrupts).**
     - *Constraints:* hardware vectoring, preemption, <10-cycle latency, many levels.
     - *Probes:* vectoring, preemption, priority/level, tail-chaining.
126. **RISC-V APLIC (advanced PLIC).**
     - *Constraints:* many sources across harts, MSI support, delivery modes.
     - *Probes:* PLIC/APLIC, MSI, routing, hart targeting.
127. **Interrupt-latency guarantees for hard real-time.**
     - *Constraints:* bounded worst-case latency, no priority inversion, WCET.
     - *Probes:* latency budget, inversion, nesting, WCET.
128. **High-resolution timer subsystem.**
     - *Constraints:* ns resolution, low jitter, many concurrent timers.
     - *Probes:* timer wheels, capture/compare, jitter.
129. **Priority-inversion-free RTOS interrupt handling.**
     - *Constraints:* priority inheritance/ceiling, bounded blocking.
     - *Probes:* inheritance, ceiling protocol, blocking analysis.
130. **Watchdog and fault-recovery subsystem.**
     - *Constraints:* windowed watchdog, independent clock, defined recovery path.
     - *Probes:* windowed WDT, clock independence, recovery.
131. **Deferred interrupt processing (top/bottom half).**
     - *Constraints:* minimize ISR time, bounded latency for deferred work.
     - *Probes:* top/bottom half, tasklets, latency.
132. **Timer distribution and sync across cores.**
     - *Constraints:* synchronized global time, <1 µs skew.
     - *Probes:* global timer, sync, skew.
133. **Real-time scheduler (RMS/EDF).**
     - *Constraints:* schedulability guarantee, low overhead, bounded jitter.
     - *Probes:* RMS/EDF, schedulability test, overhead.
134. **Interrupt coalescing for a high-rate peripheral.**
     - *Constraints:* tame ISR storms, bound latency, sustain throughput.
     - *Probes:* coalescing, moderation, latency/throughput tradeoff.
135. **Tickless idle timing system.**
     - *Constraints:* wake only on need, accurate timekeeping, low power.
     - *Probes:* tickless, next-event scheduling, timekeeping.
136. **Nested preemptive interrupts with shared resources.**
     - *Constraints:* reentrancy, critical sections, bounded latency.
     - *Probes:* nesting, critical sections, reentrancy.

---

## Part 9 — Power, Clock & Thermal (Q137–150)

137. **Power architecture for a 7-day wearable.**
     - *Constraints:* ≤100 µA avg, small LiPo, sleep states, defined wake sources.
     - *Probes:* power states, duty cycling, energy budget.
138. **DVFS for an application processor.**
     - *Constraints:* multiple OPPs, transition <100 µs, thermal cap.
     - *Probes:* operating points, transitions, governors.
139. **Multi-power-domain SoC with retention.**
     - *Constraints:* independent domains, retention vs off, race-free transitions.
     - *Probes:* domains, retention, isolation cells, sequencing.
140. **Thermal management for a phone SoC.** **[scenario]**
     - *Constraints:* 3 W skin-temp cap, throttle gracefully, sustain UX.
     - *Probes:* thermal sensors, throttling policy, DVFS, UX tradeoff.
141. **Clock tree and gating strategy.**
     - *Constraints:* many domains, gate idle logic, skew budget, PLL management.
     - *Probes:* clock gating, PLLs, skew.
142. **Energy-harvesting power management.**
     - *Constraints:* intermittent input, energy storage, brown-out-safe compute.
     - *Probes:* harvesting, storage, intermittent computing, checkpointing.
143. **Deep-sleep/wake with fast resume.**
     - *Constraints:* wake <50 µs, state retention, low leakage.
     - *Probes:* sleep states, retention, wake latency.
144. **Battery fuel gauging.**
     - *Constraints:* ±3% SOC, coulomb counting + voltage, account for aging.
     - *Probes:* SOC estimation, coulomb counting, OCV.
145. **SoC power sequencing at boot/shutdown.**
     - *Constraints:* ordered rails, timing, brown-out handling.
     - *Probes:* sequencing, timing, PMIC coordination.
146. **Thermal throttling for sustained workloads.**
     - *Constraints:* predictive throttling, avoid oscillation, keep headroom.
     - *Probes:* control loop, prediction, hysteresis.
147. **Always-on voice-trigger power management.**
     - *Constraints:* <1 mW listening, fast wake to main SoC.
     - *Probes:* always-on domain, low-power DSP, wake.
148. **Adaptive voltage scaling with PVT compensation.**
     - *Constraints:* AVS with on-die sensors, margin reduction, reliability.
     - *Probes:* AVS, sensors, margining.
149. **Connected-idle strategy.**
     - *Constraints:* maintain connectivity, minimize radio-on, wake efficiently.
     - *Probes:* connected idle, radio duty, wake sources.
150. **Power/thermal for an AR headset.** **[scenario]**
     - *Constraints:* all-day battery, no facial hot-spots, sustained compute.
     - *Probes:* DVFS, thermal, workload partitioning, comfort.

---

## Part 10 — Security & Functional Safety (Q151–166)

151. **Secure boot chain.**
     - *Constraints:* HW root of trust, verify each stage, anti-rollback, <500 ms boot.
     - *Probes:* RoT, signature chain, anti-rollback, fault-injection resistance.
152. **Secure key storage + crypto for IoT.**
     - *Constraints:* no cleartext keys in flash, secure element or PUF, side-channel aware.
     - *Probes:* key storage, PUF/SE, side channels.
153. **Hardware-wallet security architecture.**
     - *Constraints:* isolated secure element, secure display/input, attestation.
     - *Probes:* SE, secure UI, attestation, tamper.
154. **EV BMS with functional safety.**
     - *Constraints:* ISO 26262 ASIL-C/D, redundant cell monitoring, safe state.
     - *Probes:* safety mechanisms, redundancy, diagnostics.
155. **TrustZone-style secure/non-secure partition.**
     - *Constraints:* isolate secure world, <10% overhead, secure peripherals.
     - *Probes:* isolation, secure monitor, peripheral partitioning.
156. **IEC 61508 SIL-3 industrial safety controller.**
     - *Constraints:* high diagnostic coverage, redundancy, safe state, proof test.
     - *Probes:* DC, redundancy, safe state, systematic-fault avoidance.
157. **Pacemaker firmware safety architecture.**
     - *Constraints:* ultra-reliable, redundant, fail-safe therapy, decade battery.
     - *Probes:* redundancy, fail-safe, reliability.
158. **Secure OTA for a device fleet.**
     - *Constraints:* signed images, A/B rollback, anti-bricking, staged rollout.
     - *Probes:* signing, A/B, rollback, staging.
159. **Tamper detection/response for a payment device.**
     - *Constraints:* detect mesh/probe/temperature attacks, wipe keys <1 s.
     - *Probes:* tamper sensors, response, key zeroization.
160. **Fault-tolerant flight-control computer.**
     - *Constraints:* triple redundancy, voting, dissimilar channels, fail-operational.
     - *Probes:* TMR, voting, dissimilarity, failover.
161. **Radiation-tolerant satellite computer.** **[scenario]**
     - *Constraints:* SEU mitigation, EDAC, watchdog, autonomous recovery.
     - *Probes:* rad-hardening, EDAC, scrubbing, safe mode.
162. **Secure comms stack for a medical device.**
     - *Constraints:* mutual auth, encryption, key rotation, regulatory.
     - *Probes:* TLS/DTLS, PKI, key management.
163. **Mixed-criticality partitioning with freedom from interference.**
     - *Constraints:* safety + non-safety on one SoC, spatial + temporal isolation.
     - *Probes:* partitioning, MPU, time partitioning.
164. **Runtime integrity / attestation subsystem.**
     - *Constraints:* detect code tampering at runtime, measure, report.
     - *Probes:* measured boot, runtime + remote attestation.
165. **Safety watchdog and monitoring architecture.**
     - *Constraints:* independent monitor, plausibility checks, safe reaction.
     - *Probes:* independent monitor, plausibility, reaction.
166. **Automotive gateway security architecture.** **[scenario]**
     - *Constraints:* firewall CAN/Ethernet, SecOC, intrusion detection, rate limiting.
     - *Probes:* firewalling, SecOC, IDS.

---

## Part 11 — Connectivity & Protocols (Q167–180)

167. **BLE peripheral stack integration.**
     - *Constraints:* power-tuned connection intervals, GATT design, OTA.
     - *Probes:* BLE stack, GATT, power, OTA.
168. **WiFi-device network resilience.**
     - *Constraints:* reconnect backoff, offline buffering, cloud sync.
     - *Probes:* reconnection, buffering, sync.
169. **CAN/CAN-FD node.**
     - *Constraints:* message scheduling, priority, bus-off recovery, UDS diagnostics.
     - *Probes:* CAN scheduling, recovery, diagnostics.
170. **Thread/Zigbee mesh node.**
     - *Constraints:* multi-hop latency, self-healing, OTA over mesh.
     - *Probes:* mesh routing, healing, OTA.
171. **Cellular IoT (LTE-M/NB-IoT) device.**
     - *Constraints:* PSM/eDRX power modes, coverage handling, data budget.
     - *Probes:* PSM/eDRX, coverage, power.
172. **USB device stack for a peripheral.**
     - *Constraints:* enumeration, endpoints, throughput, low latency.
     - *Probes:* descriptors, endpoints, DMA.
173. **Ethernet-connected industrial device.**
     - *Constraints:* deterministic (TSN?), full stack, real-time + best-effort mix.
     - *Probes:* Ethernet, TSN, stack, determinism.
174. **Time-synchronized sensor network.**
     - *Constraints:* <1 µs sync (PTP), drift compensation, scalable.
     - *Probes:* PTP, sync, drift.
175. **LoRa/LoRaWAN node.**
     - *Constraints:* duty-cycle limits, downlink windows, years of battery.
     - *Probes:* LoRaWAN, duty cycle, power.
176. **Multi-radio coexistence (BLE + WiFi).**
     - *Constraints:* shared antenna/spectrum, arbitration, latency.
     - *Probes:* coexistence, arbitration, scheduling.
177. **Robust serial protocol over an unreliable link.**
     - *Constraints:* framing, CRC, retransmit, flow control.
     - *Probes:* framing, error detection, ARQ.
178. **Wireless audio streaming protocol.**
     - *Constraints:* low latency, loss concealment, clock sync.
     - *Probes:* latency, PLC, sync.
179. **Firmware update over a constrained link.**
     - *Constraints:* resumable, verified, small RAM, power-loss-safe.
     - *Probes:* chunking, resume, verify, atomicity.
180. **Device provisioning/onboarding at scale.**
     - *Constraints:* secure identity, zero-touch, millions of devices.
     - *Probes:* provisioning, identity, PKI, scale.

---

## Part 12 — SoC & Platform Architecture (Q181–200)
*Capstone: whole-system and platform architecture.*

181. **Design the processor/SoC for an Android smartphone.**
     - *Constraints:* big.LITTLE CPU + GPU + NPU + ISP + modem, <4 W sustained, 5 nm-class, coherent memory, all-day battery.
     - *Probes:* cluster design, accelerator integration, memory/interconnect, power/thermal, coherency, boot/security.
182. **Application-processor SoC for a smartwatch.**
     - *Constraints:* tiny power envelope, always-on co-processor, display + sensors + BLE, days of battery.
     - *Probes:* heterogeneous cores, always-on domain, power, integration.
183. **Reusable firmware platform (HAL + RTOS + services) across an MCU line.**
     - *Constraints:* portable HAL, driver model, CI/test, versioning.
     - *Probes:* abstraction boundaries, portability, testing, tech-debt strategy.
184. **SoC for an AR/VR headset.**
     - *Constraints:* multiple cameras, display pipeline, motion-to-photon <20 ms, thermal, battery.
     - *Probes:* sensor/display pipeline, latency, thermal, compute partitioning.
185. **Automotive zonal/central compute architecture.**
     - *Constraints:* dozens of ECUs → zonal + central, Ethernet backbone, safety + security, OTA.
     - *Probes:* E/E architecture, in-vehicle networking, safety, service-oriented SW, OTA.
186. **Autonomous-vehicle domain controller.**
     - *Constraints:* sensor fusion, ASIL-D, redundant fail-operational, high compute + determinism.
     - *Probes:* fusion, redundancy, safety, compute, timing.
187. **Delivery-drone fleet architecture.**
     - *Constraints:* onboard autonomy, comms resilience, fleet OTA, observability, scale.
     - *Probes:* onboard/edge/cloud split, autonomy, comms, fleet management.
188. **IoT platform for millions of devices.**
     - *Constraints:* provisioning, PKI, OTA, telemetry, cost/power, lifecycle.
     - *Probes:* scale, identity, OTA, telemetry pipeline, security lifecycle.
189. **Humanoid-robot compute architecture.**
     - *Constraints:* perception + motion + safety + connectivity across domains, real-time + best-effort.
     - *Probes:* domain partitioning, RT vs BE, safety layer, resource arbitration.
190. **Mars rover / deep-space probe architecture.** **[scenario]**
     - *Constraints:* autonomy under comms delay, radiation tolerance, fault tolerance, decades of life, power/thermal.
     - *Probes:* autonomy, redundancy, rad-hardening, safe mode, longevity.
191. **SoC for a mirrorless camera.**
     - *Constraints:* high-throughput ISP, burst buffering, real-time autofocus, battery.
     - *Probes:* ISP pipeline, memory bandwidth, real-time AF, power.
192. **Smart-speaker SoC and firmware.**
     - *Constraints:* always-on voice, far-field DSP, streaming, low idle power.
     - *Probes:* always-on domain, DSP, connectivity, power.
193. **Network switch/router embedded architecture.**
     - *Constraints:* line-rate packet processing, offload engines, low latency, QoS.
     - *Probes:* packet pipeline, offload, buffering, QoS.
194. **Edge-AI inference device.**
     - *Constraints:* NPU integration, memory bandwidth, power/perf, model updates.
     - *Probes:* NPU dataflow, memory, quantization support, updates.
195. **Industrial multi-axis motion-control platform.**
     - *Constraints:* synchronized real-time (EtherCAT/TSN), safety, scalability.
     - *Probes:* distributed real-time, sync, safety, scale.
196. **Medical-imaging device architecture.**
     - *Constraints:* high-throughput acquisition, DSP, regulatory, reliability.
     - *Probes:* acquisition, processing pipeline, safety, regulatory.
197. **Base-station / RAN embedded compute.**
     - *Constraints:* real-time signal processing, high throughput, tight timing, accelerators.
     - *Probes:* DSP/accelerators, throughput, timing, partitioning.
198. **Satellite-constellation node architecture.**
     - *Constraints:* autonomy, inter-satellite links, radiation tolerance, power, updates.
     - *Probes:* autonomy, comms, rad-hardening, fleet.
199. **Implantable medical-device platform.**
     - *Constraints:* decade battery, ultra-reliable, secure telemetry, tiny size.
     - *Probes:* ultra-low-power, reliability, security, miniaturization.
200. **General-purpose embedded compute module (SoM) for reuse.**
     - *Constraints:* flexible I/O, fits many products, BSP, longevity/supply.
     - *Probes:* modularity, BSP, I/O flexibility, lifecycle/supply chain.

---

*Note: constraint numbers are representative calibration targets, not authoritative
specs. Before shipping this in a paid product, pass it through your own bring-up
experience — difficulty ordering is genuinely arguable at the boundaries, and which
framings match what specific companies actually ask is exactly the domain judgment
that differentiates this from a generic bank.*
