---
title: Home
permalink: /
scripts: [/assets/js/diewall.js]
---
<section class="cover">
<div class="cover-t">
<h1>One chip, taken apart</h1>
<div><p>How NVIDIA’s processors work, how to program them, and why 72 of them now share one cabinet. Start with a single multiplication and stop at the electricity bill.</p>
<div class="go2"><a href="{{ '/big_picture.html' | relative_url }}">Zoom out from one multiplication</a><a class="q" href="{{ '/die_wall.html' | relative_url }}">See every die at one scale</a></div></div>
</div>
<div class="strip" id="strip" data-href="{{ '/die_wall.html' | relative_url }}"></div>
<script type="application/json" id="dies">{{ site.data.dies | jsonify }}</script>
</section>
<div class="idx">
{% for p in site.data.nav %}{% if p.line > 0 %}<section class="l-{{ p.line }}"><h2>{{ p.part }}</h2><div>
{% for it in p.pages %}{% assign u = it.url | append: ".html" %}{% assign pg = site.pages | where: "url", u | first %}{% assign w = pg.content | strip_html | number_of_words | divided_by: 210 | plus: 1 %}<a href="{{ it.url | relative_url }}"><b>{{ it.n }}</b><span>{{ it.title }}</span><span>{{ pg.dek | split: ". " | first | remove: "." }}</span><em>{{ w }} min</em></a>
{% endfor %}</div></section>{% endif %}{% endfor %}
</div>
<div class="prose" markdown="1">

## Where to begin

**You have never programmed a GPU.** Take [the Big Picture](big_picture.md), then chapters 1, 2 and 4 in order.

**You train models.** Read [Making a model fast](05_optimization_stack.md) and [Splitting the work](07_parallelism.md). Come back to chapter 2 when a profiler tells you something you do not understand.

**You are choosing hardware.** [Ten years of chips](08_gpu_generations.md), [What it costs](12_gpu_economics.md) and [The rivals](13_asics_and_competitors.md) can be read on their own.

**You only have ten minutes.** Open [the Die Wall](die_wall.md) and set it to life size.

## What you can trust here

Every C++ listing is compiled with NVIDIA’s own compiler, version 13.5, by a script in the repository. Compiled is not the same as measured: no GPU was available, so the guide quotes no timings of its own.

Every lab does its arithmetic with tested functions, and says when an input is a round number rather than a measurement. Specifications come from NVIDIA or from dated reporting. A speed-up that NVIDIA reports about its own product is called a claim.

This is an independent guide. NVIDIA did not write, check or approve it.

</div>
