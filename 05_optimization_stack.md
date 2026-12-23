---
title: Making a model fast
dek: Eight steps, cheapest first. Most teams skip the first two and start at the fifth.
hero: ladder
quiz:
  - q: "Your GPU computes for 40% of each step. You make the kernels twice as fast. How much faster is the step?"
    a: "The 40% becomes 20%, so the step takes 80% of the time: 1.25 times faster. Fix the other 60% first."
  - q: "`nvidia-smi` shows 100% utilisation. Is the GPU working hard?"
    a: "Not necessarily. It means at least one kernel was running at each moment sampled. That kernel may be using a small fraction of the chip."
  - q: "When does torch.compile make things slower?"
    a: "When shapes keep changing, because each new shape can trigger a fresh compilation. Also when the run is too short to repay the first one."
ten: |
  Imagine a very fast cook with a slow helper who brings the vegetables. The cook stands and waits. You could buy the cook a sharper knife. It would not help at all.

  Before you make something faster, watch it for a while. Find who is waiting. Help the slow one first.
try: "Next time you help make breakfast, watch who is waiting for what. Is it the toaster, the person, or the butter? What is the one change that would get breakfast on the table sooner?"
src: [aitune, aitune-doc, trtllm, modelopt, flashattn, amdahl, dynamo, pypi]
---
## Watch first

The ladder above goes from an hour of effort at the bottom to weeks at the top. The lower steps often give more.

<div class="lab" data-lab="step"></div>

Start with the default settings. The GPU computes for a little over a third of the step and then waits for the next batch. No faster chip or cleverer kernel would help. Now set eight workers and turn on background copying.

To see your own version of this picture, record a few steps:

```python
from torch.profiler import profile, schedule, ProfilerActivity

plan = schedule(wait=5, warmup=3, active=4)          # skip start-up, then record four steps
with profile(activities=[ProfilerActivity.CPU, ProfilerActivity.CUDA], schedule=plan) as prof:
    for batch in loader:
        train_step(batch)
        prof.step()
print(prof.key_averages().table(sort_by="self_cuda_time_total", row_limit=15))
```

For the whole machine, with libraries and network traffic, use **Nsight Systems** (`nsys profile python train.py`). For a single kernel and the reason it stalls, use **Nsight Compute**. In that order.

Do not trust `nvidia-smi` for this. Its “GPU utilisation” only says that *some* kernel was running.

## Feed it

- **More workers.** `DataLoader(num_workers=8, pin_memory=True, persistent_workers=True)`.
- **Copy in the background.** `batch.to("cuda", non_blocking=True)`, which works only with pinned memory.
- **Stop asking.** Each `loss.item()`, `print(tensor)` or `if tensor > 0` makes the CPU wait for the GPU to finish everything. Log every hundred steps.
- **Decode on the GPU** with DALI if images are the bottleneck.

## Use fewer bits

Modern GPUs do 16-bit arithmetic many times faster than 32-bit, and move half the bytes. In PyTorch it takes one line:

```python
with torch.autocast("cuda", dtype=torch.bfloat16):
    loss = model(batch).loss
loss.backward()                                      # weights stay in FP32
```

BF16 keeps the range of FP32, so it needs no loss scaling. This is the best return on effort in the chapter. The next step down is FP8, and [chapter 7](14_quantization.md) covers that.

## Compile

PyTorch normally runs one operation at a time, going back to Python between them. `torch.compile` records the operations, joins neighbours into single kernels and runs those.

```python
torch.set_float32_matmul_precision("high")
model = torch.compile(model)                         # the first call is slow; the rest repay it
```

Two habits help. Keep shapes steady, by padding to a few fixed lengths, because every new shape may mean compiling again. And read the warnings about **graph breaks**, the places where it had to give up and return to Python.

Attention deserves special mention. **FlashAttention** computes the same result in tiles that fit in fast memory and never writes the big square matrix out. Call `F.scaled_dot_product_attention` and you will usually get it.

## Swap the engine

For serving, a general framework is the wrong tool. The choices on NVIDIA hardware, briefly:

<div class="tw" markdown="1">

| Tool | For | What to know |
|---|---|---|
| TensorRT | Vision and other fixed graphs | Compiles for one chip. Rebuild when you change GPU |
| Torch-TensorRT | PyTorch models | Hands TensorRT the parts it can run and leaves the rest |
| TensorRT LLM | Language models | Built on PyTorch since version 1.0 |
| vLLM, SGLang | Language models | Community engines, also fast on NVIDIA chips |
| Dynamo | Many machines | Directs engines. It is not one itself |
| AITune | “Just try them all” | Explained below |

</div>

**AITune** is new. You give it a PyTorch model and it tries several backends, TensorRT, Torch-TensorRT, TorchAO and TorchInductor among them, and keeps the one that is fastest on your inputs. It can do so while the program runs, or ahead of time and save the result. It does not replace the tools in the table. It automates the afternoon you would have spent comparing them.

The [Inference guide](https://divine-benevolence.github.io/inference/) goes much further into serving.

## Make the model smaller

If you have done all that, the model itself is the cost. **Quantisation** stores the same weights in fewer bits. **Pruning** removes layers, heads or channels. **Distillation** trains a small model to imitate a large one. NVIDIA’s **Model Optimizer** does all three and exports to the engines above. Pruning followed by distillation is how several of NVIDIA’s smaller Nemotron models were made.

The order matters. Prune, then distil to recover quality, then quantise last. Measure your own task after every step and not only a public benchmark.

## Only then, a kernel

Write one when a profile shows a single operation taking a large share of the time, no library has it, and the compiler does not fuse it well. Use Triton or cuTile first. Go down to CUTLASS if a few per cent is worth weeks.
