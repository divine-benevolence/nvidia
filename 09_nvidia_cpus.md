---
title: Grace and Vera
dek: Why a graphics company makes processors of the ordinary kind. The answer is the wire, not the core.
hero: superchip
quiz:
  - q: "What is special about NVLink-C2C compared with PCIe?"
    a: "It is roughly ten times faster, and it is coherent. The CPU and GPU can use the same address for the same data, and hardware keeps their caches in agreement."
  - q: "A 64,000-token conversation with a 70B model leaves about 21 GB of notes. How long does it take to bring them back over PCIe 5?"
    a: "About a third of a second. Over Vera’s link it takes around 23 milliseconds."
  - q: "Vera has more cores than Grace, and each core gets more memory bandwidth. Why does that matter for AI agents?"
    a: "Agents run tools: compilers, browsers, database queries. That is CPU work, and while it runs an expensive GPU may be waiting."
ten: |
  A brilliant chef needs a good kitchen helper. The helper finds the ingredients, reads the orders and washes the pots. If the helper is slow, or the pantry is far away, the chef just stands there.

  The GPU is the chef. NVIDIA got tired of slow helpers, so it trained its own, and put the pantry right next to the stove.
try: "Set the table with everything stored in the next room. Then do it again after moving it all to a chair beside you. You moved at the same speed both times. What changed?"
src: [vera-doc, vera-sth, vera-hc, vera-sr, vera-rack, rubin-blog, rubin-tt, nvlink-fusion]
---
## The odd one out

Every GPU server also has a CPU. It loads data, runs Python, tells the GPU what to do and handles the network. For years that CPU came from Intel or AMD and spoke to the GPU over PCIe.

Then the GPUs grew so fast that the CPU’s *connection* became the bottleneck. NVIDIA could not widen another company’s road. So it built its own CPU, mostly to own both ends of the wire.

**Grace**, from 2022, has 72 cores that Arm designed. **Vera**, from 2026, has 88 cores that NVIDIA designed itself, called Olympus. Both use the Arm instruction set.

<div class="tw" markdown="1">

| | Grace | Vera |
|---|---|---|
| Cores | 72, Arm Neoverse V2 | 88, Olympus, two threads each |
| L2 cache per core | 1 MB | 2 MB |
| Shared L3 cache | 114 MB | 164 MB |
| Memory | up to 480 GB LPDDR5X | up to 1.5 TB LPDDR5X |
| Peak memory speed | up to 512 GB/s | up to 1.2 TB/s |
| Time to reach memory | 170 ns | 120 ns |
| Link to GPU, both ways | 900 GB/s | 1,800 GB/s |

</div>

Two choices stand out. The memory is **LPDDR**, the kind in phones and thin laptops, because it moves more data per watt than ordinary server memory. And the cores were chosen for strong single-thread performance, since much of the CPU’s work in an AI server does not divide neatly.

These are NVIDIA’s figures. Independent testers have since confirmed the memory speed: StorageReview measured 2,073 GB/s on a two-socket Vera system with the standard STREAM test, about 86% of the peak.

## One memory, two kinds of chip

**NVLink-C2C** joins CPU and GPU. It is fast, and it is **coherent**. If the CPU changes a value, the GPU sees the new one. No copy is made by the program and nobody has to flush a cache.

Without coherence, code is full of careful copying. With it, a GPU kernel can follow a pointer into CPU memory. That is slower than HBM, but far quicker than it used to be, and the CPU’s memory is several times bigger.

<div class="lab" data-lab="spill"></div>

That changes how you design a server. Old conversations, seldom-used experts, large embedding tables and the optimiser state in training can all live one step away in place of being thrown out or recomputed.

A **superchip** is this arrangement on one board: one CPU and two GPUs in the Blackwell and Rubin generations.

## The CPU sold on its own

Vera is also sold without GPUs. One rack holds 256 of them, and the target is not databases but **agents**.

Consider what an AI agent does. The model writes a command. Then something has to run the tests, open the web page or query the database. Reinforcement learning is similar: thousands of sandboxes execute code to find out whether the model was right. That is a great deal of ordinary computing, and expensive GPUs are kept waiting while it happens.

## Should you care which CPU you have?

If you rent a GPU by the hour, seldom. Two things to check:

- **Software.** Grace and Vera are Arm. Python packages with compiled parts need an `aarch64` wheel. Popular ones have it. An in-house C++ extension may need rebuilding, and container images must be built for both.
- **Memory placement.** On a superchip, CPU and GPU memory appear as separate NUMA nodes. If a program’s threads land far from its data, performance drops. `numactl --hardware` shows the layout.

For CPU-heavy work, measure your own program. Published comparisons depend on what was compiled, and how.
