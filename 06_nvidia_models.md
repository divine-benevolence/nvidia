---
title: NVIDIA’s own models
dek: A chip company that gives away models. What they are, which ones to try, and why it bothers.
hero: nemo
quiz:
  - q: "What do “30B” and “3B active” mean for Nemotron 3 Nano?"
    a: "The model stores about 30 billion parameters and uses about 3 billion for any one token. Memory follows the first number, and speed the second."
  - q: "Is Alpamayo a chat model?"
    a: "No. It is a vision-language-action model for driving. It looks at camera images and proposes a path, with reasons."
  - q: "What does NVIDIA gain by giving models away?"
    a: "Everyone who builds on them needs hardware to run them. The models also act as a public test of new features, such as 4-bit training."
ten: |
  NVIDIA makes the ovens. But it also writes recipe books and gives them away for free. Why? Because people who bake more need more ovens.

  Some of its recipes teach computers to chat. Some teach robots to pick things up, or cars to see the road. Anyone may take them and change them.
try: "Invent a toy, then invent a free game that makes people want the toy. Which one would you tell your friends about first?"
src: [nemotron3, nemotron-ultra, alpamayo, groot, cosmos, modelopt, nemorl, nvfp4, pypi]
---
## Nemotron: language

The figure shows the three sizes of Nemotron 3. The outer square is everything the model stores. The inner one is what it uses for a single token. They are mixtures of experts, so most of the model rests at any moment.

- **Nano**, 30 billion parameters with 3 billion active, December 2025. It runs on one good GPU.
- **Super**, 120 billion with 12 billion active, March 2026. It accepts a million tokens. NVIDIA describes it as the first of the family pre-trained in NVFP4.
- **Ultra**, 550 billion with 55 billion active, June 2026. It is meant for a server.

A newer 3.5 series began to appear in the autumn, including a Super version that reads images.

Inside, they combine three things. Most layers are **Mamba** layers, which carry a fixed-size memory in place of an ever-growing cache. A few are ordinary attention. And the feed-forward parts are experts. The result is a model that reads long documents cheaply.

What sets the family apart is openness. NVIDIA publishes the weights, much of the training data and the recipes. Read the licence of each model before you ship it. They are not all the same.

## Models that act

**Isaac GR00T** controls humanoid robots. It takes camera images and an instruction, and returns motor commands.

**Alpamayo** is a 10-billion-parameter model for driving. It explains its choices in words as it plans a path, which helps engineers to find out why it was wrong.

**Cosmos** is a group of *world models*. They generate video of plausible physical scenes. The aim is not films but training data: rare events, such as a child running into the road at dusk, that no one wants to collect for real.

## Models for science and speech

**BioNeMo** covers proteins, molecules and DNA. **Clara** covers medical images. **Nemotron Speech** covers recognition and spoken replies, and its small models regularly rank high on public recognition tests.

## How to run one

The quickest way is any engine that speaks the usual interface. After `vllm serve <model>`, this works for NVIDIA’s models and everyone else’s:

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="none")
reply = client.chat.completions.create(
    model="nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-FP8",
    messages=[{"role": "user", "content": "Why is the sky blue? Two sentences."}],
)
print(reply.choices[0].message.content)
```

**NIM** is NVIDIA’s packaged alternative: a container with the model, an engine and settings already tuned for each GPU. It is convenient, and running it in production needs a paid licence.

## Changing one

**NeMo** is the umbrella name for the tools NVIDIA uses to train these models. The parts you may meet are Megatron-Bridge for large-scale training, NeMo RL for learning from rewards, Curator for cleaning data, and Guardrails for rules around a finished system.

For a small fine-tune on one GPU, you need none of them. Hugging Face’s tools are simpler. NeMo pays for itself when the model spans many machines.

## Why give them away?

Three reasons, and none is charity. Open models create demand for chips. They let NVIDIA prove a feature, for instance training in 4 bits, before asking customers to trust it. And they reduce the industry’s dependence on a handful of closed models whose owners are also designing their own chips.

That does not make the models worse. It does mean that NVIDIA’s benchmarks, like everybody’s, are chosen by the people selling something. Test on your own questions.
