---
title: The Big Picture
dek: One drawing, in true proportion, from a single multiplication to a hall of machines. Scroll to zoom out.
wide: true
scripts: [/assets/js/bigpic.js]
ten: |
  Imagine a person who can only do one thing: multiply two numbers and add the answer to a running total. That is not very impressive. Now put thousands of them in a room, and hundreds of rooms in a building the size of a stamp.

  Now put 72 of those buildings in one cupboard, and join them so well that they act like one. Fill a hall with cupboards. That is what answers you when you talk to an AI. It is still just multiplying and adding.
try: "Get some friends and a bag of dried beans. Each friend adds up one small pile, and one friend adds up the answers. Then try with every pile at the far end of the garden. Was the slow part counting, or walking?"
src: [hopper-wp, nv-blackwell, blackwell-at, gb200, gb200-doc, gb200-reg, horowitz]
---
<div class="tour wide">
<div class="tour-stage"></div>
<div class="tour-cards">
<section class="stop-card"><p class="sz">about 0.02 mm across</p><h2>Multiply, then add</h2><p>This is the whole trade. Take a <strong>weight</strong> from the model, multiply it by an input, add the result to a running sum.</p><p>A neural network is this, repeated. One word from a 70-billion-parameter model needs roughly 70 billion of them.</p><p class="go-to"><a href="01_gpu_fundamentals.html">Why a GPU</a></p></section>
<section class="stop-card"><p class="sz">under half a millimetre</p><h2>A block that does only that</h2><p>Put many side by side and feed them whole rows and columns at once. This is a <strong>tensor core</strong>. It multiplies small matrices and cannot do anything else.</p><p>That narrowness is the point. No unit is spent deciding what to do next.</p><p class="go-to"><a href="02_gpu_microarchitecture.html#tensor-cores">Tensor cores</a></p></section>
<section class="stop-card"><p class="sz">about 2.5 mm</p><h2>A workshop with its own memory</h2><p>Four tensor cores join 128 ordinary lanes, four schedulers and 256 KB of very fast memory. This is a <strong>streaming multiprocessor</strong>, or SM.</p><p>It keeps up to 2,048 threads on hand. When some wait for data, others take their turn. That is how a GPU hides slow memory.</p><p class="go-to"><a href="02_gpu_microarchitecture.html">Inside one SM</a></p></section>
<section class="stop-card"><p class="sz">about 30 mm</p><h2>Eighty workshops on one die</h2><p>Copy the SM eighty times, put a shared cache through the middle, and you have a <strong>die</strong>. It is one piece of silicon with 104 billion transistors.</p><p>It cannot be made any bigger. The machine that prints it has run out of page.</p><p class="go-to"><a href="die_wall.html">The Die Wall</a></p></section>
<section class="stop-card"><p class="sz">about 80 mm</p><h2>Two dies pretending to be one</h2><p>So put two together. A 10 TB/s link lets programs treat them as a single <strong>GPU</strong>. This is Blackwell.</p><p>The blue squares are <strong>HBM</strong>: memory chips stacked like pancakes, as near as they can be. Getting numbers from there to the multipliers is usually the slow part.</p><p class="go-to"><a href="08_gpu_generations.html">Ten years of chips</a></p></section>
<section class="stop-card"><p class="sz">44 cm wide</p><h2>A drawer with four of them</h2><p>Each pair of GPUs shares a <strong>Grace</strong> CPU, which fetches data and runs everything that is not multiplying. Two such sets fill one <strong>tray</strong>.</p><p>There are no fans over the chips. A kilowatt each is too much for air, so water runs through metal plates on top.</p><p class="go-to"><a href="09_nvidia_cpus.html">Grace and Vera</a></p></section>
<section class="stop-card"><p class="sz">2.2 m tall</p><h2>The cabinet is the computer</h2><p>Eighteen trays make 72 GPUs. The nine gold trays in the middle are switches. Through them, any GPU can reach any other at 1.8 TB/s, in one hop.</p><p>To a program it looks like one enormous GPU. NVIDIA calls it an <strong>NVL72</strong>. It draws about 120 kilowatts.</p><p class="go-to"><a href="11_data_center_architectures.html">The rack is the computer</a></p></section>
<section class="stop-card"><p class="sz">tens of metres</p><h2>A hall of cabinets</h2><p>Between cabinets the wires are thinner and longer, and the talk is slower. So the work is cut carefully: chatty parts stay inside one cabinet, and only summaries travel.</p><p>By now the limits are no longer about chips. They are about power, water and money.</p><p class="go-to"><a href="12_gpu_economics.html">What it costs</a></p></section>
<section class="stop-card"><p class="sz">back to 0.02 mm</p><h2>All of it, to feed this</h2><p>Everything you passed on the way out exists for one reason: to have the right number waiting here at the right moment.</p><p>In a 2014 estimate for an older process, fetching a 32-bit number from main memory took over a hundred times the energy of multiplying it. <strong>The sum is cheap. The journey is not.</strong></p></section>
<section class="stop-card"><h2>Seven sizes, one question</h2><p>At every size, ask the same thing: <em>is it waiting for arithmetic, or for data?</em> The answer is nearly always data, and nearly every idea in this guide is a way to move less of it.</p><p class="go-to"><a href="01_gpu_fundamentals.html">Start with chapter 1</a></p></section>
</div>
</div>

<p class="wide-t" markdown="1">Sizes inside the die are estimates made to look right together, since NVIDIA does not publish them. The rack, tray and card sizes follow standard equipment dimensions.</p>
