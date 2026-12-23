---
title: The library shelf
dek: Most GPU code you will ever run was written by somebody else. Knowing who wrote what is a skill worth having.
quiz:
  - q: "You need to sort 100 million keys inside a C++ program. What do you reach for?"
    a: "`thrust::sort`, or `cub::DeviceRadixSort` if you want control over temporary memory. Writing your own would take weeks and be slower."
  - q: "Why would you use CUTLASS when cuBLAS exists?"
    a: "To fuse something into the multiplication, such as an activation or a dequantisation, or to use a shape or format that cuBLAS does not offer."
  - q: "Your two-GPU job hangs at start-up. Which library and which setting do you look at first?"
    a: "NCCL. Set `NCCL_DEBUG=INFO`. It prints which network interfaces and links it found."
ten: |
  If you want to make a cake, you do not grow the wheat, build an oven and keep a cow. You use flour, an oven and milk that other people made well.

  Programmers do the same. Somebody has already spent years making the fastest way to sort a list or multiply big tables of numbers. A good programmer first asks: is it already on the shelf?
try: "Choose something in your kitchen, like a jar of jam. List everything somebody else did so that you could open it. How long would it take you to do it all yourself?"
src: [cudalib, cccl, cutlass, nccl, warp, cuda-python, pypi]
---
## Ask first

<div class="lab" data-lab="shelf"></div>

These libraries are the larger part of what NVIDIA has built over nearly twenty years. A rival can design a fast chip in three. Persuading every scientific program and every deep learning framework to run on it takes much longer. When people speak of NVIDIA’s “moat”, this shelf is what they mean.

## Three levels of doing it yourself

Take one task, multiplying matrices, and see how far down you can go.

**Call it.** One function, the best kernel for your chip chosen at run time.

```cpp
// gemm.cu
#include <cublas_v2.h>

void multiply(cublasHandle_t h, int n, const float* A, const float* B, float* C) {
  const float one = 1, zero = 0;
  cublasSgemm(h, CUBLAS_OP_N, CUBLAS_OP_N, n, n, n, &one, A, n, B, n, &zero, C, n);
}
```

Mind the storage order. cuBLAS follows Fortran and stores columns together. C and NumPy store rows. Passing the wrong one gives a wrong answer and no error.

**Assemble it.** CUTLASS is a set of C++ templates for building matrix kernels out of parts: the tile size, the number formats, what happens to each result on its way out. Its Python form, CuTe DSL, offers the same control and compiles in seconds. Version 4.9 was released in December 2026 with more support for Rubin.

**Write it.** You did this in the last chapter. The tiled listing teaches the idea, and will run many times slower than cuBLAS because it never touches a tensor core.

Start at the top. Move down only when a profile shows that the level above is costing you something you can name.

## Parallel building blocks

CCCL, the CUDA Core Compute Libraries, collects three older projects. **Thrust** looks like the C++ standard library. **CUB** gives you the same algorithms at the level of a warp, a block or the device. **libcu++** is a standard library that works inside kernels.

```cpp
// topk.cu
#include <thrust/device_vector.h>
#include <thrust/sort.h>
#include <thrust/reduce.h>
#include <thrust/functional.h>

float mean_of_best(thrust::device_vector<float> score, int k) {   // by value: we sort a copy
  thrust::sort(score.begin(), score.end(), thrust::greater<float>());
  return thrust::reduce(score.begin(), score.begin() + k) / k;
}
```

That is a radix sort and a tree reduction on the GPU in two lines. Many kernels that people write by hand are a scan, a sort or a reduction in disguise. **Scan**, a running total, is the least known and most useful: it tells every thread where to write when each produces a different amount of output.

## Moving between GPUs

**NCCL** is the library behind every multi-GPU training run. It discovers how the GPUs are wired, and then chooses rings or trees that suit the wires. PyTorch’s `nccl` backend is a thin layer over calls like this one:

```cpp
// allreduce.cu
#include <nccl.h>

void sum_gradients(float* grad, size_t count, ncclComm_t comm, cudaStream_t stream) {
  ncclAllReduce(grad, grad, count, ncclFloat, ncclSum, comm, stream);   // in place
}
```

It runs on a stream, like a kernel, so communication can overlap with computing. [Chapter 8](07_parallelism.md) shows what happens inside.

## Reading a benchmark

The libraries come with claims of large speed-ups. Before repeating one, find out three things. What was the CPU: one core, or all of them with a tuned library? Did the time include moving the data? How large was the problem? A sort that is fifty times faster on a hundred million keys may be slower on ten thousand. The lab in [chapter 1](01_gpu_fundamentals.md) shows why.
