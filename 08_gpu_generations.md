---
title: Ten years of chips
dek: Six data-centre generations from Pascal to Rubin. What each one was for, and what the numbers leave out.
quiz:
  - q: "Peak arithmetic grew about 2,400 times from P100 to Rubin. How much did memory speed grow?"
    a: "About 26 times, from 732 GB/s to 19.2 TB/s. The gap is the reason so much software exists to avoid reading memory."
  - q: "With 0.1 flaws per square centimetre, about how many 814 mm² dies are flawless? And 407 mm² ones?"
    a: "About 44% and 67%. Two small dies are easier to get right than one large one."
  - q: "Which number in the table below is a promise and not a measurement?"
    a: "Rubin’s 50 petaflops. It is NVIDIA’s figure for inference with 4-bit numbers."
ten: |
  Every two years or so NVIDIA makes a new chip. It is like a bakery that keeps finding ways to bake more bread each day.

  First they made the ovens better. Then they made the loaves smaller, so more would fit. Then the oven could not get any bigger, so they joined two ovens together. Now the hard part is carrying in the flour fast enough.
try: "Find the oldest and the newest phone or toy with a screen in your home. Which changed more: its size, its weight, or what it can do?"
src: [pascal-wp, volta-wp, ampere-wp, hopper-wp, nv-blackwell, blackwell-at, ga100-wccf, nv-vr, rubin-blog, rubin-tt, rubin-cut, rubin-stmt, lenovo-vr, gpu-specs, nvlink, poisson]
---
## One lab, five yardsticks

<div class="lab" data-lab="gens"></div>

Spend a minute on the difference between the first two. Arithmetic grew by more than two thousand times. Memory speed grew by twenty-six. If you remember one fact about GPU history, make it that one.

## What each generation was for

**Pascal P100, 2016: the first chip made for this.** HBM stacked beside the die, a private link between GPUs, and fast 16-bit arithmetic. Before this, deep learning ran on hardware designed for something else.

**Volta V100, 2017: the tensor core.** A unit that only multiplies matrices gave a jump that ordinary lanes could never have delivered. Mixed-precision training became normal practice because of it.

**Ampere A100, 2020: one chip for every job.** It trains, serves, and can be cut into as many as seven isolated slices (Multi-Instance GPU). BF16 made 16-bit training far less fragile. Many of the first large language models were trained on it.

**Hopper H100, 2022: the right chip on the right day.** FP8 arithmetic, the memory accelerator from the last chapter, and a doubled NVLink. It was announced in March 2022. ChatGPT appeared in November, and demand outran supply for two years.

**Blackwell B200, 2024: two dies as one.** The die could not grow, so NVIDIA joined two with a 10 TB/s link. It added NVFP4 and was designed from the start to be sold as part of a 72-GPU rack. An “Ultra” version in 2025 raised memory from 180 to 288 GB and dense NVFP4 speed from about 10 to 15 petaflops.

**Rubin, 2026: the memory generation.** HBM4 runs at 19.2 TB/s per GPU. The chip has 224 SMs and 336 billion transistors, and pairs with a CPU that NVIDIA designed itself.

<div class="tw" markdown="1">

| | P100 | V100 | A100 | H100 | B200 | Rubin |
|---|---|---|---|---|---|---|
| Year | 2016 | 2017 | 2020 | 2022 | 2024 | 2026 |
| Transistors, billions | 15.3 | 21.1 | 54.2 | 80 | 208 | 336 |
| Memory, GB | 16 | 16 | 80 | 80 | 180 | 288 |
| Memory speed, TB/s | 0.73 | 0.9 | 2.04 | 3.35 | 8 | 19.2 |
| Best dense speed, PF | 0.021 | 0.125 | 0.312 | 1.98 | 9 | 50, claimed |
| …in this format | FP16 | FP16 | FP16 | FP8 | NVFP4 | NVFP4 |
| NVLink, GB/s | 160 | 300 | 600 | 900 | 1,800 | 3,000 |
| Power, W | 300 | 300 | 400 | 700 | 1,000 | 2,300 |

</div>

### A number that shrank

At its launch in January 2026 Rubin was given 22 TB/s of memory speed and 3.6 TB/s of NVLink. In the autumn NVIDIA’s own pages changed to 19.2 and 3.0. The company confirmed the change. Some NVIDIA pages still showed the older figures at the time of writing, so check the date on anything you read. This guide uses the lower ones.

## Three habits for reading a specification

1. **Ask which format.** “50 petaflops” in NVFP4 and “0.3 petaflops” in FP16 describe different calculations. Compare like with like, or compare time to finish your own job.
2. **Ask dense or sparse.** Hopper’s well-known 3,958 is a sparse figure. Dense is half that.
3. **Ask per what.** A Blackwell GPU is two dies. A superchip is two GPUs and a CPU. In 2025 NVIDIA counted dies instead of packages in some roadmap names, then went back.

## Why the die stopped growing

A lithography machine exposes a rectangle of at most 26 by 33 mm, or 858 mm², at a time. That is the **reticle limit**. GV100, GA100 and GH100 all press up against it.

The other limit is dirt. A wafer always has some flaws, and the larger the die, the more likely it is to contain one.

<div class="lab" data-lab="yield"></div>

There are three ways round. **Switch off** the damaged SMs and sell the rest, as with every H100. **Cut the design into chiplets** that are each easier to make, and join them on a slab of silicon called an interposer. Or **stack** dies vertically, which NVIDIA has announced for the generation after next. [Appendix B](appendix_b_future_roadmap.md) looks ahead.

## The other family

Gaming cards use sister designs, with GDDR memory on the circuit board in place of HBM. The GeForce RTX 5090 has 32 GB at 1.8 TB/s and supports NVFP4. For a model that fits, it is an excellent and comparatively cheap way to run one at home.

What it lacks is what a data centre pays for: NVLink, large memory with error correction throughout, partitioning, and a licence that allows data-centre use.
