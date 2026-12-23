---
title: The wires between
dek: How fast two chips can talk decides whether they are one computer or two.
hero: fabric
quiz:
  - q: "NVLink 5 is advertised as 1,800 GB/s per GPU. How fast can you send in one direction?"
    a: "900 GB/s. NVIDIA adds both directions together. Network cards are quoted per direction, so halve NVLink before you compare."
  - q: "What is the difference between scaling up and scaling out?"
    a: "Scaling up joins GPUs so tightly that they can read each other’s memory, over NVLink. Scaling out joins separate machines that send messages, over InfiniBand or Ethernet."
  - q: "Why does an NVL72 use copper inside the rack?"
    a: "Copper needs no lasers. NVIDIA says it saves about 20 kW per rack. It works only because the distances are short."
ten: |
  If you share a desk with a friend, you can both use the same pencils. If your friend is in another room, you have to pass notes under the door. If they are in another school, you post a letter.

  Computer chips have the same problem. The closer they sit, the faster they can share. So engineers squeeze as many as they can around one desk.
try: "Play a guessing game with someone next to you. Then play it through a closed door, using only written notes. How many questions can you ask in two minutes each way?"
src: [nvlink, nvlink-fusion, nccl, cpo, gb200, gb200-reg, gb200-semi, rubin-cut, nv-vr]
---
## Nine roads

<div class="lab" data-lab="roads"></div>

Set the size to 140 GB, a 70-billion-parameter model in 16 bits. Over NVLink it moves in about a sixth of a second. Over PCIe it takes more than two seconds, and from a disk about ten.

## The road that was too narrow

GPUs began life as plug-in cards on the **PCIe** bus. It is universal, and has doubled in speed with each version. It has never kept up. An H100 reads its own memory about fifty times faster than PCIe 5 can deliver data to it.

So in 2016 NVIDIA added a private road, **NVLink**.

<div class="tw" markdown="1">

| Version | Year | First chip | Per GPU, both directions |
|---|---|---|---|
| NVLink 1 | 2016 | P100 | 160 GB/s |
| NVLink 2 | 2017 | V100 | 300 GB/s |
| NVLink 3 | 2020 | A100 | 600 GB/s |
| NVLink 4 | 2022 | H100 | 900 GB/s |
| NVLink 5 | 2024 | Blackwell | 1,800 GB/s |
| NVLink 6 | 2026 | Rubin | 3,000 GB/s (3,600 at launch) |

</div>

What makes NVLink different is not only speed. One GPU can read and write another’s memory by address, as if it were its own. A kernel can do it with an ordinary pointer. That is the meaning of **scale up**.

## A switch in the middle

With two GPUs, a cable is enough. With eight, joining each pair directly would split every GPU’s bandwidth seven ways. An **NVSwitch** solves this. Every GPU connects to every switch chip, and any pair can then talk at full speed.

Until Hopper the switched group was usually 8 GPUs in one box. Blackwell raised it to **72 in one rack**. In total, 72 × 1.8 TB/s makes 130 TB/s. The switches can also add numbers as they pass through, so an all-reduce need not visit every GPU. NVIDIA calls that **SHARP**.

Why does the size of the group matter? Because of the expert layers in [chapter 8](07_parallelism.md), where everyone sends to everyone. When all 72 are one hop apart, a model’s experts can be spread across a whole rack.

## Between racks

Beyond the rack, machines send messages. Two technologies compete, and NVIDIA sells both, thanks to its purchase of Mellanox in 2020.

**InfiniBand** was built for supercomputers. It never drops a packet because a sender waits for permission, and it can also reduce data inside the switch.

**Ethernet** is what the rest of the world uses. In its basic form it drops packets when busy, which is ruinous when thousands of GPUs wait for the slowest message. **Spectrum-X** is NVIDIA’s version with congestion control and adaptive routing for AI traffic. Cloud companies tend to prefer Ethernet because they already know how to run it.

Three ideas keep the CPU out of the way:

- **RDMA.** A network card reads and writes a remote machine’s memory without asking its operating system.
- **GPUDirect.** The card reaches *GPU* memory directly, skipping a copy through CPU memory.
- **DPU.** A network card with its own processor, such as BlueField, which takes over security, storage and virtual networks.

## Light instead of copper

At these speeds a copper cable works over a couple of metres. Farther than that you need optical fibre, and each end needs a **transceiver**, a pluggable module that turns electricity into light. A big hall has hundreds of thousands. They use a surprising share of the power and they fail.

**Co-packaged optics** moves the conversion into the switch chip’s own package. NVIDIA claims 3.5 times better power efficiency than pluggable modules. It is selling this first in its InfiniBand and Ethernet switches. For NVLink it is planned for a later generation.

## Opening the private road

In 2025 NVIDIA announced **NVLink Fusion**, which lets other companies’ CPUs or accelerators connect to its switches. It helps customers who design their own chips, and keeps NVIDIA’s network at the centre of the rack. AMD and others back an open alternative, **UALink**.

## When it goes wrong

`nvidia-smi topo -m` prints how each pair of GPUs is connected. If two that should be linked by NVLink show `SYS`, their traffic is crossing the CPU sockets. `NCCL_DEBUG=INFO` shows what NCCL found. A single bad cable slows the whole job, because every step waits for the slowest link. Test all pairs before a long run.
