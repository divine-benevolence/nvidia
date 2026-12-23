---
title: Splitting the work
dek: There are only four ways to cut a neural network across chips. Large training runs use all of them at once.
hero: fourcuts
quiz:
  - q: "You add more data-parallel copies of a model that does not fit in memory. Does it fit now?"
    a: "No. Each copy still holds the whole model. You need to cut the model itself, or share the optimiser state."
  - q: "How much data does each GPU send in a ring all-reduce over 72 GPUs, for 1 GB of gradients?"
    a: "2 × 71/72 GB, about 1.97 GB. It barely depends on the number of GPUs."
  - q: "Why does tensor parallelism stay inside one rack?"
    a: "It must combine partial results twice in every layer, forward and back. Only NVLink is quick enough for that to be worthwhile."
ten: |
  A class has to colour a very big poster. You can do it in different ways. Everyone colours their own small copy, then you compare. Or each person takes a strip of the same poster. Or one does the sky, passes it on, and the next does the trees.

  Each way needs a different amount of talking. If you sit side by side, talking is easy. If you are in different buildings, choose a way that needs very little.
try: "Draw a large picture with a friend using each of the three ways. Count how many times you had to speak to each other. Which picture was finished first?"
src: [megatron-paper, zero, gpipe, ringattn, ring, nccl, megatron, nemorl]
---
## Does it fit?

Training needs far more memory than the model file suggests. For each parameter, the usual recipe keeps a 16-bit weight, a 16-bit gradient, and 12 bytes for the optimiser: a full-precision copy and two running averages. That makes **16 bytes per parameter**. A 70-billion model needs 1.1 TB before it has seen any data.

<div class="lab" data-lab="split"></div>

## Cut 1: the data

Give every GPU a full copy of the model and a different slice of the batch. Afterwards, average the gradients so all copies stay identical. This is **data parallelism**. It needs only one conversation per step, and scales very well, as long as the model fits.

That one conversation is an **all-reduce**, and the way it works is worth knowing.

<div class="lab" data-lab="ring"></div>

The elegant part is the cost. Each GPU sends its data about twice in total, however many GPUs take part. What does grow with their number is the count of steps, so for small messages, trees are better. NCCL chooses.

**ZeRO** improves on this. If every GPU holds the same optimiser state, that is waste. Give each a different slice. In stage 1 only the optimiser is shared out, in stage 2 the gradients, and in stage 3 the weights, which are fetched when needed. PyTorch’s version is called **FSDP**.

```python
from torch.distributed.fsdp import fully_shard

for block in model.layers:                           # one shard group per block
    fully_shard(block, reshard_after_forward=True)
fully_shard(model)
```

## Cut 2: across each layer

**Tensor parallelism** cuts the big matrices. Half the columns live on one GPU, half on another. Each computes its part, and they add the results.

This makes every GPU hold less *and* compute less, so it speeds up a single request as well. The price is talk: two all-reduces in each layer going forward and two coming back. With 80 layers that is 320 per step, and all of them are on the critical path. It is why this cut is kept inside one NVLink domain.

## Cut 3: between layers

**Pipeline parallelism** gives the first twenty layers to one GPU, the next twenty to another. Little needs to be sent: only the activations at each border. This cut can cross racks.

The problem is idle time. While the first batch works its way down, later stages have nothing to do. The cure is to chop the batch into many small pieces and send them one after another. With *m* pieces and *p* stages, the idle share is:

<div class="eq">idle = (p − 1) / (m + p − 1)<small>4 stages and 4 pieces: 43% idle. 4 stages and 32 pieces: 9%.</small></div>

## Cut 4: the experts

In a **mixture of experts**, each layer holds many small networks, and each token visits only a few. The natural cut puts different experts on different GPUs. Tokens travel to their experts and back.

So every GPU must send a little to every other GPU, twice per layer. That is an **all-to-all**, the hardest pattern for a network. It is a large part of why NVIDIA made 72 GPUs share one switch fabric.

There is also a fifth cut for very long inputs, along the **sequence**. Each GPU holds part of the document, and keys and values travel round a ring.

## Putting them together

Match the chattiest cut to the fastest wire:

<div class="tw" markdown="1">

| Wire | Cut | Talks |
|---|---|---|
| Inside a rack: NVLink | Tensor, experts | Several times per layer |
| Rack to rack | Pipeline | Once per border |
| Across the hall | Data, with ZeRO | Once per step |

</div>

Megatron Core is NVIDIA’s library for combining them. NeMo RL uses it for reinforcement learning, where some GPUs generate answers while others learn from them.

## Rules of thumb

1. **Do not cut until you must.** One GPU has no network to wait for.
2. **Data first, with FSDP.** It covers most fine-tuning.
3. **Tensor next**, up to the size of your NVLink domain.
4. **Pipeline last**, when a model will not fit in one rack.
5. **Save often.** A run on thousands of GPUs will meet a broken one. The mean time to failure of the whole falls as the parts multiply.
