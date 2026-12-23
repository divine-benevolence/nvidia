---
title: The Die Wall
dek: Eleven chips from 2008 to 2026, drawn at one scale. Pick one to read its data sheet, or hold a bank card to the screen and see them at life size.
wide: true
bodyclass: no-terms
scripts: [/assets/js/diewall.js]
ten: |
  A computer chip starts as a flat, shiny square of silicon, about the size of a big postage stamp. This page shows the squares from many years side by side.

  The squares hardly grew at all. What changed is how much was drawn on them. The newest ones hold more than two hundred times as many tiny switches as the oldest one here.
try: "Draw a square the size of a postage stamp. In the first one draw four windows. In the next, draw as many as you can fit. How small can you go before your pencil is too thick? Chip makers have the same problem, and their pencil is a beam of light."
src: [gt200, ga100-wccf, hopper-wp, gb202-die, blackwell-at, nv-blackwell, rubin-sth, rubin-tt, rubin-cut, lenovo-vr]
---
<div id="dw" class="wide dw"></div>
<script type="application/json" id="dies">{{ site.data.dies | jsonify }}</script>
<noscript><p>The wall needs JavaScript. The same figures are in the table below.</p></noscript>

## What the wall shows

**The squares stopped growing.** GV100 reached 815 mm² in 2017. The machine that prints chips can expose at most 858 mm² at once, so there was nowhere to go. Blackwell and Rubin escape by placing two dies in one package.

**The windows kept multiplying.** Order the wall by packing density. GT200 fitted 2.4 million transistors into each square millimetre. GH100 fits 98 million.

**Then that slowed too.** Blackwell uses a refined version of the process that made GH100. One of its dies holds 104 billion transistors against 80. The other half of the jump is simply a second die.

**Memory moved in.** The blue squares beside some dies are stacks of memory. Games cards keep theirs further away, on the circuit board, which is cheaper and slower.

## How it is drawn

Areas are published figures. Shapes are not published for every chip, so each die is drawn with the same proportions. Blackwell’s and Rubin’s areas have not been published at all: they are drawn at the printing limit with a dashed gold border, and their true size is somewhat smaller. The coloured squares count the SMs on the full design. Products are sold with some switched off.

<div class="tw" markdown="1">

| Chip | Year | Transistors (billions) | Area (mm²) | SMs | Memory speed (GB/s) | Power (W) |
|---|---|---|---|---|---|---|
{% for d in site.data.dies %}| {{ d.name }} | {{ d.yr }} | {{ d.t }} | {% if d.mm %}{{ d.mm }}{% else %}not published{% endif %} | {{ d.sm }} | {{ d.bw }} | {{ d.w }} |
{% endfor %}

</div>
