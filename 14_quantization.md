---
title: Small numbers
dek: From 32 bits to 4. How a number can lose seven-eighths of its size and still do its job.
quiz:
  - q: "How many bytes does a 70-billion-parameter model take in BF16, and in NVFP4?"
    a: "140 GB and about 39 GB. NVFP4 costs 4.5 bits per weight: four for the value and half a bit for its share of the 8-bit scale."
  - q: "FP8 comes as E4M3 and E5M2. Which would you use for gradients, and why?"
    a: "E5M2. Gradients vary enormously in size, so range matters more than precision. E4M3 reaches only 448, and E5M2 reaches 57,344."
  - q: "One weight in a block is twenty times larger than its neighbours. What happens to them?"
    a: "The shared scale must stretch to cover it, so the small ones round to zero. Smaller blocks limit the damage to fewer neighbours."
ten: |
  If somebody asks how far it is to school, you do not say “812.4373 metres”. You say “about 800”. It is shorter to say and good enough to get there.

  AI models hold billions of numbers. Writing each one shorter means more fit in memory, and they can be fetched faster. The trick is knowing which numbers can be “about”, and which must be exact.
try: "Measure five things in your room with a ruler. Write each to the nearest millimetre. Then write them again to the nearest ten centimetres. Could you still tell which is longest? Did anything become zero?"
src: [fp8, nvfp4, mx, modelopt, nemotron3, cutlass, nv-blackwell]
---
## What the bits are for

A floating-point number has three parts: a sign, an **exponent** that says how big, and a **mantissa** that says exactly how much. More exponent bits give more range. More mantissa bits give more precision.

<div class="lab" data-lab="bits"></div>

Look at the pairs. **BF16 and FP16** are the same size, yet BF16 spends its bits on range and FP16 on precision. Training prefers range, which is why BF16 won. **E4M3 and E5M2** are the same choice again at 8 bits.

## Why smaller is faster, three times over

1. **Less to fetch.** Generating text is limited by memory speed. Half the bytes is nearly twice the tokens.
2. **Cheaper multipliers.** The area of a multiplier grows roughly with the square of the mantissa width. Four small ones fit where one large one stood. Compare formats in the lab in [chapter 3](08_gpu_generations.md).
3. **More fits.** Room saved on weights can hold more conversations.

## Four bits, one ruler

A 4-bit number has only sixteen possible values. In NVFP4 each is a tiny float called E2M1, and the sizes it can hold are 0, 0.5, 1, 1.5, 2, 3, 4 and 6. That would be useless on its own.

So sixteen neighbours share a **scale**: one 8-bit number that says how long the ruler is. Each weight is stored as its position on that ruler.

<div class="eq">weight ≈ scale × one of { 0, ½, 1, 1½, 2, 3, 4, 6 } × sign<small>cost: 4 bits + 8/16 bit for the shared scale = 4.5 bits per weight</small></div>

<div class="lab" data-lab="blockq"></div>

Move the outlier up and compare the two formats. **MXFP4** is the open industry version. It shares one scale among 32 values and allows only powers of two. **NVFP4** uses 16 values and a finer scale. Its bill is a quarter of a bit more per weight.

Blackwell and later chips read the scales in hardware. On older GPUs you can store weights this way, but they must be expanded before use. You save memory and gain no arithmetic speed.

## Three ways to get there

**After training.** Take a finished model, run a few hundred typical examples through it to see how large the numbers get, and choose scales. It takes minutes. FP8 this way is usually safe. For 4 bits, test carefully.

```python
import modelopt.torch.quantization as mtq

def calibrate(model):
    for batch in a_few_hundred_real_examples:        # real, not random: this sets the scales
        model(**batch)

model = mtq.quantize(model, mtq.NVFP4_DEFAULT_CFG, calibrate)
```

**With further training.** Continue training for a while with rounding switched on, so the model learns to live with it. In *quantisation-aware distillation* the original model acts as teacher. This is how NVIDIA prepared 4-bit versions of its Nemotron 3 models.

**From the start.** NVIDIA trained a 12-billion-parameter model on 10 trillion tokens using NVFP4 and compared it with an FP8 twin. The two scored 62.58% and 62.62% on MMLU-Pro. It was not a matter of simply switching formats: the recipe adds random rounding, a transform to spread outliers, and higher precision in a few places. The published result comes from NVIDIA itself.

## What to leave alone

Some parts tolerate little rounding. They are small, so leaving them in 16 bits costs almost nothing.

- The **first and last layers**, where tokens become numbers and numbers become tokens.
- **Normalisation** layers.
- The **router** of a mixture-of-experts model. A small error there sends a token to the wrong specialist.
- The **KV cache**, below 8 bits, for long documents. Errors in old notes come to light late.

And test what you care about. An average score can stay flat while arithmetic, long documents or a less common language gets worse.

For how each method works, see the [Quantization guide](https://divine-benevolence.github.io/quantization/).
