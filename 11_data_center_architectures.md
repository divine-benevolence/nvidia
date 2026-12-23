---
title: The rack is the computer
dek: NVIDIA used to sell cards. Now the smallest thing it wants to sell you weighs more than a tonne and needs plumbing.
quiz:
  - q: "How many GPUs, CPUs, compute trays and switch trays are in a GB200 NVL72?"
    a: "72 GPUs, 36 CPUs, 18 compute trays and 9 switch trays. Each compute tray has 4 GPUs and 2 CPUs."
  - q: "A site has a PUE of 1.2 and its computers use 12 MW. What does the electricity meter read?"
    a: "14.4 MW. The extra 2.4 MW goes to cooling, power conversion and lights."
  - q: "Why can warm water, at 45 °C, cool a chip?"
    a: "The chip is hotter still, so heat flows into the water. Because the water leaves even warmer, outside air can cool it again without a chiller."
ten: |
  Once, a computer was a box under a desk. This one is a cupboard taller than a door. It has 72 powerful chips, a thick bundle of copper wires at the back, and water running through it to keep it cool.

  It uses as much electricity as sixty kettles boiling at once, all day and all night. That is why the people who build them now worry about power stations as much as about chips.
try: "Feel the back of a TV or games console after an hour. Nearly every bit of electricity a computer uses turns into heat. Now imagine sixty kettles in a cupboard. How would you keep it cool?"
src: [gb200, gb200-doc, gb200-reg, gb200-semi, nv-vr, lenovo-vr, pod, nv-blackwell, rubin-cut]
---
## Open the cabinet

<div class="lab" data-lab="rack"></div>

The order from top to bottom is not decoration. The switches sit in the middle so that the longest cable to any compute tray is as short as it can be. At these speeds an extra half-metre of copper matters.

## How we got here

**DGX-1, 2016.** Eight P100s in one box. NVIDIA had to build the whole machine to show what NVLink could do.

**HGX.** The same eight GPUs on a board that Dell, Supermicro and others build servers around. Most H100s in the world live in these. If you rent “an 8× H100 node”, this is it.

**NVL72, 2024.** The rack as one unit, with all 72 GPUs in a single NVLink domain. Each generation keeps its shape so that customers can reuse the floor space and pipes.

**Vera Rubin NVL72, 2026.** The same arrangement with new chips: 3,600 petaflops in NVFP4 by NVIDIA’s count, 20.7 TB of HBM4 and 216 TB/s of NVLink. Around it sits a family of racks that do other jobs: Vera CPUs, storage, networking, and Groq chips for very fast text generation. NVIDIA calls the full set of 40 racks a **POD**.

## Heat

A chip that uses 1,000 watts gives off 1,000 watts of heat, from a square not much larger than a biscuit. Air cannot carry it away quickly enough unless the fans become enormous. So metal **cold plates** sit on the chips, and coolant runs through them.

A GB200 rack draws about 120 kW. For Vera Rubin NVL72, Lenovo’s product guide plans for about **227 kW** of heat, 96% of it carried off by liquid. An ordinary server room was designed for 5 to 15 kW per rack.

Vera Rubin is designed for water that arrives at 45 °C. It sounds too warm, and that is the clever part. Water that warm can be cooled again by outside air in most climates, with no chillers.

## Power

<div class="lab" data-lab="hall"></div>

A hundred racks need about 14 MW. The largest sites being built are planned in gigawatts, so the scarce item is often the connection to the grid.

There is also a problem of rhythm. In training, thousands of GPUs compute together, then all pause to exchange gradients, several times a second. The power demand jumps up and down by megawatts. Racks now include capacitors and batteries to smooth it.

## Designing backwards

If you ever have to plan a cluster, work from the job to the machines and not the other way round.

1. **What is the job?** Training one large model needs a single big fabric. Serving many small ones does not.
2. **What must sit in one NVLink domain?** Tensor cuts and experts.
3. **How much network between racks?** A *non-blocking* network lets every GPU send at full speed at once. Many jobs run well on half that, at much lower cost.
4. **Where does the data come from?** A checkpoint of a large model is terabytes. If saving takes ten minutes, thousands of GPUs wait ten minutes.
5. **What breaks?** At this scale something fails every day. Keep spare racks, save often, and be able to restart without a human.

## Renting a slice

Not everyone needs a rack. There are three ways to share a single GPU:

- **MIG** cuts the hardware into as many as seven parts with their own memory and SMs. One tenant cannot slow another.
- **MPS** lets several processes run on one GPU at the same time. It is efficient and has little isolation.
- **Time slicing** takes turns. It is simple, and latency is unpredictable.
