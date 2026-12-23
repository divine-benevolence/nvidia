---
title: What comes next
dek: The announced roadmap to 2028, which parts have already moved, and the limits that no roadmap can wish away.
hero: road
quiz:
  - q: "What was reported about the Kyber rack in July 2026?"
    a: "That it had slipped from 2027 to 2028 because of trouble making a large circuit board. NVIDIA replied that its roadmap was intact."
  - q: "Why stack dies on top of one another?"
    a: "A die cannot be printed larger than 858 mm², and side-by-side dies need long wires. Vertical wires are far shorter, so they are faster and use less energy. The difficulty is getting the heat out."
ten: |
  Companies like to tell you what they will make in three years. It is a bit like telling everyone what you will be when you grow up. You mean it, but things change.

  So it is good to ask two questions. Is it something I can hold today? Or is it a picture of something?
try: "Write down three things you will do next month. Put the list in an envelope. Open it in a month. How many came true? Companies get about the same mixture."
src: [roadmap, roadmap-hpc, kyber, kyber-dcd, intact, groq-deal, lpx, cpo, nv-vr, omdia]
---
## What NVIDIA has announced

At its March 2026 conference the company showed a plan with something new every year.

**2027: Rubin Ultra.** Four compute dies in one package and 1 TB of HBM4E. It was to sit in a new, denser rack called **Kyber**, with 144 GPU packages. A new Groq chip, LP35, adds NVFP4.

**2028: Feynman.** Dies stacked vertically, a custom kind of HBM, a new CPU called **Rosa**, and a scale-up domain of up to 1,152 GPUs. NVLink would leave copper for light in the largest version.

Rubin CPX, a cheaper chip for reading long prompts that was announced in 2025, was no longer on the slide. Groq’s chips seem to have taken its place in the story.

## What has moved

In July 2026 the research firm SemiAnalysis reported two changes. **Kyber** had slipped to 2028, because a very large, many-layered circuit board at its centre was hard to manufacture. And **Rubin Ultra** had been redesigned with two compute dies in place of four, so roughly half as fast as first planned.

NVIDIA did not confirm this. Its spokesperson said “our roadmap is intact”. Rubin’s own memory and link speeds were lowered in the autumn, which NVIDIA did confirm.

So treat the plan as a direction and not a delivery date. If you are buying for 2027, plan around machines that can be ordered now.

## Four limits

**Size.** A single die cannot exceed 858 mm². Every plan from here uses more dies, side by side or stacked.

**Memory.** Three companies make HBM. Its speed grows more slowly than arithmetic, so compute per byte keeps getting harder to use.

**Heat and power.** Racks went from 40 to 120 to more than 200 kW in three generations. The next steps need higher voltages to the rack, because the copper for low-voltage current would be too heavy.

**Numbers.** Going from 16 bits to 8 to 4 gave a large share of recent gains. There is little room below 4 for general arithmetic. That source of speed has nearly run dry.

## Safe guesses

It is easier to say what will *not* change.

- Moving data will cost more than computing with it.
- Software will take longer than silicon.
- Specifications will be quoted in the most flattering format.
- Whatever you learn about tiles, occupancy and collectives will outlive the chip you learned it on.

## Three things worth watching

1. **Splitting reading from writing.** Different chips for the prompt and for the answer. Groq beside Rubin is the first large trial.
2. **Optical links inside the rack.** If they become reliable, the size of a scale-up domain stops being set by the length of a copper cable.
3. **Whose chips the largest customers buy.** That will tell you more about 2028 than any keynote.
