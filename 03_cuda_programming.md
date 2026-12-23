---
title: Writing CUDA
dek: Four small programs that teach the ideas behind all the large ones. Each listing compiles with nvcc 13.5.
quiz:
  - q: "You have 1,000 items and blocks of 256 threads. How many blocks do you launch?"
    a: "Four. Round up: (1000 + 255) / 256 = 4. Then guard with `if (i < n)`, because the last 24 threads have nothing to do."
  - q: "Two threads both run `count[0] += 1`. What can go wrong?"
    a: "Both read the old value, both add one, and one update is lost. Use `atomicAdd`, or better, let each thread keep its own count and reduce at the end."
  - q: "Why does timing a kernel with a CPU clock around the launch give a tiny number?"
    a: "A launch only puts work in a queue and returns. Call `cudaDeviceSynchronize()` before you stop the clock, or use CUDA events."
ten: |
  Imagine you are the head of a school and want every child to colour one square of a giant picture. You do not give a thousand different orders. You give one: “Look at the number on your desk. Colour that square.”

  That is how you write a program for a GPU. You write one short instruction, and thousands of workers follow it. Each uses their own number to know which bit is theirs.
try: "Put numbers on ten cards and give one to each toy. Write a single rule that tells every toy where to stand, using only its number. ‘Stand at your number times two’ is a good start. Can you make them form two rows with one rule?"
src: [cuda-guide, cuda-samples, cuda-133, cuda-python, cutile, cccl, nvcc-pypi, pmpp, triton]
---
## One rule for everyone

A CUDA program has two halves. The **host** half runs on the CPU, reserves memory and gives orders. The **device** half is a **kernel**: a function that thousands of threads run at the same time.

You launch a kernel over a **grid** of **blocks**, and each block holds up to 1,024 **threads**. Threads in a block run on the same SM and can cooperate. Blocks may run in any order and must not depend on one another. That independence is why the same program runs on a laptop and on a B200.

<div class="lab" data-lab="grid"></div>

Here is the whole thing, from start to finish.

```cpp
// saxpy.cu
#include <cstdio>
#include <vector>

__global__ void saxpy(float a, const float* x, float* y, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;   // which one am I?
  if (i < n) y[i] = a * x[i] + y[i];               // the last block may be part empty
}

int main() {
  const int n = 1 << 20, block = 256;
  std::vector<float> hx(n, 1.0f), hy(n, 2.0f);

  float *x, *y;                                    // addresses in GPU memory
  cudaMalloc(&x, n * sizeof(float));
  cudaMalloc(&y, n * sizeof(float));
  cudaMemcpy(x, hx.data(), n * sizeof(float), cudaMemcpyHostToDevice);
  cudaMemcpy(y, hy.data(), n * sizeof(float), cudaMemcpyHostToDevice);

  saxpy<<<(n + block - 1) / block, block>>>(3.0f, x, y, n);

  cudaMemcpy(hy.data(), y, n * sizeof(float), cudaMemcpyDeviceToHost);
  if (cudaGetLastError() != cudaSuccess) { std::puts("something failed"); return 1; }
  std::printf("%f\n", hy[0]);                      // 5.0
  cudaFree(x); cudaFree(y);
}
```

Build it with `nvcc -O3 saxpy.cu -o saxpy`. Three details cause most early mistakes:

- **The launch returns at once.** `<<<…>>>` puts work in a queue. Here the copy back waits for it. If you time code, synchronise first.
- **Errors are silent.** A failed launch prints nothing. Check, always.
- **`x` and `hx` live in different memories.** Reading one from the wrong side crashes. `cudaMallocManaged` gives a pointer that works on both, and moves pages when they are touched. It is a fine way to begin.

## Cooperating inside a block

Threads in the same block can share fast memory and wait for one another at a barrier. This kernel sums an array. Each block adds up its own part without disturbing the others.

```cpp
// blocksum.cu
template <int B>
__global__ void block_sum(const float* x, float* out, int n) {
  __shared__ float s[B];                           // one array per block, on the SM
  int t = threadIdx.x, i = blockIdx.x * B + t;
  s[t] = i < n ? x[i] : 0.0f;
  __syncthreads();                                 // nobody passes until all arrive

  for (int half = B / 2; half > 0; half /= 2) {    // 256 → 128 → … → 1
    if (t < half) s[t] += s[t + half];
    __syncthreads();
  }
  if (t == 0) out[blockIdx.x] = s[0];
}

void launch(const float* x, float* out, int n) {
  block_sum<256><<<(n + 255) / 256, 256>>>(x, out, n);
}
```

Leave out the first barrier and a fast thread may read a neighbour’s slot before it has been filled. The answer would be right on most days, which makes such bugs hard to find.

In real work you would write `thrust::reduce`, or `cub::BlockReduce` inside a kernel. It is worth writing a reduction once, so that you know what they do.

## The idea that makes matrices fast

Multiplying two matrices the obvious way reads each value from main memory again and again. A **tile** fixes that. Load a small square of each matrix into shared memory, let every thread in the block use it, then move on.

<div class="lab" data-lab="tiles"></div>

```cpp
// tiled.cu
constexpr int T = 32;                              // a tile is 32 by 32, one thread per result

__global__ void matmul(const float* A, const float* B, float* C, int n) {   // n divisible by T
  __shared__ float a[T][T], b[T][T];
  const int tx = threadIdx.x, ty = threadIdx.y;
  const int row = blockIdx.y * T + ty, col = blockIdx.x * T + tx;
  float sum = 0;

  for (int k = 0; k < n; k += T) {
    a[ty][tx] = A[row * n + k + tx];               // one read of main memory per thread…
    b[ty][tx] = B[(k + ty) * n + col];
    __syncthreads();
    for (int j = 0; j < T; ++j) sum += a[ty][j] * b[j][tx];   // …then 32 uses
    __syncthreads();
  }
  C[row * n + col] = sum;
}

void launch(const float* A, const float* B, float* C, int n) {
  matmul<<<dim3(n / T, n / T), dim3(T, T)>>>(A, B, C, n);
}
```

For two 1,024-wide matrices, the naive version fetches 8.6 GB and the tiled one 0.27 GB. This one listing contains the main idea of high-performance GPU programming. Tensor cores, clusters and memory accelerators are better machinery for the same plan.

## Keeping every engine busy

A GPU has separate hardware for copying in, computing and copying out. Work queued on one **stream** runs in order. Work on different streams may overlap.

<div class="lab" data-lab="streams"></div>

```cpp
// streams.cu
#include <cuda_runtime.h>

__global__ void work(float* d, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) d[i] = sqrtf(d[i]);
}

void run(float* host, float* dev[3], int chunk, int chunks) {   // host memory from cudaMallocHost
  cudaStream_t s[3];
  for (auto& q : s) cudaStreamCreate(&q);
  for (int c = 0; c < chunks; ++c) {
    int k = c % 3; float* h = host + (size_t)c * chunk; size_t bytes = chunk * sizeof(float);
    cudaMemcpyAsync(dev[k], h, bytes, cudaMemcpyHostToDevice, s[k]);
    work<<<(chunk + 255) / 256, 256, 0, s[k]>>>(dev[k], chunk);
    cudaMemcpyAsync(h, dev[k], bytes, cudaMemcpyDeviceToHost, s[k]);
  }
  for (auto& q : s) { cudaStreamSynchronize(q); cudaStreamDestroy(q); }
}
```

The host memory must be **pinned**, that is, allocated with `cudaMallocHost`. Otherwise the operating system may move it during the copy, and the call quietly loses its asynchrony.

## The same thing from Python

You no longer need C++ to write a kernel. Which tool to choose depends on how much control you want.

- **CuPy.** NumPy on the GPU. No kernel to write.
- **`cuda.compute`** and Numba. Ready-made sorts and reductions, or your own Python function compiled to a kernel.
- **Triton**, from OpenAI. You write what one block does to a tile, and the compiler assigns the threads. PyTorch’s own compiler generates it.
- **cuTile.** NVIDIA’s version of the same idea, introduced with CUDA 13.1 and extended to C++ in 13.3.

```python
import cuda.tile as ct

@ct.kernel
def add(a, b, out):
    i = ct.bid(0)                                  # which block am I?
    x = ct.load(a, index=(i,), shape=(16,))        # a tile of 16 values, not one
    y = ct.load(b, index=(i,), shape=(16,))
    ct.store(out, index=(i,), tile=x + y)
```

Look at what has vanished: threads, barriers and shared memory. In 2007 you described what one thread does. In 2026 you may describe what happens to a tile. Tensor cores have worked on tiles all along, so the language is catching up with the hardware.

## When it is slow

Work through this list in order. The first two explain most cases.

1. **Is the GPU busy at all?** Record a timeline with Nsight Systems. Gaps mean that the problem is on the CPU.
2. **Are reads coalesced?** Neighbouring threads should read neighbouring addresses. For threads that touch one field each, store a structure of arrays and not an array of structures.
3. **Are you reading the same thing twice?** Tile it.
4. **Are warps diverging?** Nsight Compute reports the average number of active lanes.
5. **Is a library faster?** Usually, yes. That is the next chapter.
