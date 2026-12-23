---
title: Inside one SM
dek: The streaming multiprocessor is the part you are really programming. Everything larger is copies of it.
hero: sm
quiz:
  - q: "One thread in a warp takes the ‘true’ side of a branch and 31 take the ‘false’ side. Both sides are 10 instructions. How long does it take?"
    a: "20 cycles, twice as long as if all had agreed. On average half the lanes do useful work."
  - q: "Your kernel uses 64 registers per thread. How many warps can live on an H100 SM?"
    a: "65,536 / (64 × 32) = 32 warps, half of the 64 the scheduler can handle."
  - q: "Why does an H100 have 132 SMs when the die has 144?"
    a: "Dies of that size nearly always have a flaw. Selling them with up to 12 SMs switched off means most can be used."
ten: |
  Think of a rowing boat with 32 rowers and one person beating a drum. On each beat everybody makes the same stroke. It is very efficient, as long as everyone wants to do the same thing.

  If one rower needs to tie a shoe, all the others must stop and wait. A GPU has thousands of these boats. Good programmers try not to let shoelaces come undone.
try: "Get four people to clap together. Call out ‘clap’ or ‘stamp’. Now give half of them the rule ‘do the opposite’, but only one kind of sound is allowed at a time. How much longer does a song of ten sounds take?"
src: [hopper-wp, ampere-wp, volta-wp, cuda-guide, nv-blackwell, cutlass]
---
## A tour of the drawing

The figure above is a Hopper SM, slightly simplified. It has four identical quarters. Each has:

- a **scheduler** that picks one ready warp every cycle and issues its next instruction;
- 64 KB of **registers**, the fastest memory on the chip;
- **32 lanes** for ordinary arithmetic in 32-bit floating point and integers;
- one **tensor core** for multiplying small matrices;
- units for loading and storing, for double precision, and for functions such as sine and reciprocal.

Below them sit 256 KB that the four quarters share. Part acts as an automatic L1 cache, and part is **shared memory**, which you control from code.

An H100 has 132 of these SMs: 132 × 128 = 16,896 lanes and 132 × 4 = 528 tensor cores.

## One instruction, many threads

NVIDIA’s name for its model of execution is **SIMT**: single instruction, multiple threads. You write code for one thread. The hardware runs 32 of them in lockstep as a warp.

It differs from the vector instructions of a CPU in one helpful way. Each thread has its own registers and may read any address, and you may write an `if` without thinking about vectors. The price arrives when threads of one warp disagree.

<div class="lab" data-lab="warp"></div>

This is **divergence**. The rule for avoiding it is simpler than it looks. A branch hurts only when threads *within the same warp* disagree. If whole warps go different ways, nothing is lost. So sort the data to put similar items next to each other, or replace the branch with arithmetic when both sides are short.

Since Volta each thread has its own program counter. Diverged threads can make progress independently, so some code that used to deadlock no longer does. Divergence still costs just as much time.

## Never waiting: warps in reserve

An access to main memory takes several hundred cycles. A CPU would hide that with a cache and clever guessing. A GPU hides it by having other warps to run. Switching between them costs nothing, because every resident warp keeps its registers in place the whole time.

That last part is the catch. Registers are finite. The more each thread uses, the fewer warps fit. The share of the 64 warp slots that you fill is called **occupancy**.

<div class="lab" data-lab="occ"></div>

Try 64 registers per thread and no shared memory: occupancy falls to half. High occupancy is a means and not an end. A kernel that spends its time in tensor cores often runs best with a few large blocks that use all the registers they like.

## Tensor cores

A tensor core takes three small matrices A, B and C, and returns A × B + C. One instruction replaces dozens of ordinary multiply-adds. Four things have changed since the first ones in 2017:

<div class="tw" markdown="1">

| Generation | New number formats | Also new |
|---|---|---|
| Volta, 2017 | FP16 in, FP32 sums | The idea itself |
| Turing, 2018 | INT8, INT4 | Tensor cores in gaming cards |
| Ampere, 2020 | BF16, TF32 | Skips half the weights when two of every four are zero |
| Hopper, 2022 | FP8 in two forms | Works directly from shared memory, asynchronously |
| Blackwell, 2024 | FP6, FP4, NVFP4 | Scales handled in hardware |
| Rubin, 2026 | Faster NVFP4 | More control over when operands are released |

</div>

Notice the direction. Each generation accepts smaller numbers and accumulates in larger ones. [Chapter 7](14_quantization.md) explains how a 4-bit number can be enough.

Two lines in a specification deserve suspicion. “With sparsity” doubles the figure by assuming half the weights are zero in the right pattern, which few real models satisfy. This guide quotes dense figures. And peak speed assumes data is already in place, which is the subject of the next section.

## Five kinds of memory

<figure class="plate" data-fig="memladder"><figcaption>Sizes and speeds for an H100 SXM. Wider bars are larger and slower.</figcaption></figure>

**Registers** belong to one thread. The compiler assigns them. If it runs out, it *spills* to main memory, which is slow, and a profiler will show it.

**Shared memory** belongs to one block of threads. You decide what goes in. The standard trick of GPU programming is to copy a tile of data here once and let every thread in the block use it.

**L2** is shared by the whole chip: 50 MB on an H100. It works automatically.

**HBM** is main memory: large, fast for its size, and still the bottleneck. It works best when neighbouring threads read neighbouring addresses. The hardware then merges 32 small requests into one or two large ones. This is **coalescing**. Reading down the columns of a matrix stored by rows defeats it.

**CPU memory** is reached over a much narrower road. [Chapter 10](09_nvidia_cpus.md) is about making that road wider.

## Copying without waiting

Hopper added two features that changed how fast kernels are written.

The **Tensor Memory Accelerator** is a small engine that copies whole tiles from main memory to shared memory. One thread asks once. Before, every thread computed addresses and issued its own loads, spending registers and instructions on housekeeping.

**Thread block clusters** let a group of blocks read each other’s shared memory. Several SMs working on parts of the same matrix can fetch a shared row once and pass it round, instead of each asking main memory.

With both, a matrix kernel becomes a pipeline: the accelerator fills one tile while the tensor cores work on another. This is how CUTLASS kernels come close to peak. You are unlikely to write one. You will certainly run them.
