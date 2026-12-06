# Transformers, illustrated

The notes in graph language: tokens are nodes, attention is a graph layer whose edge weights are computed from the nodes themselves.

<div class="tfi sym" markdown="0"><b>Symbols.</b> n = number of tokens (nodes). h<sub>i</sub> = feature vector of node i, of size d. W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub> = learned matrices. q, k, v = query, key, value vectors, of size d<sub>k</sub>. a<sub>ij</sub> = attention weight from node i to node j (a number between 0 and 1; the weights of one node sum to 1). L = number of layers. V = vocabulary size. N = parameters, D = training tokens. Figures 1, 5 and 6 use made-up toy numbers to show the mechanism; they are not outputs of a trained model.</div>

## 1. Attention is a graph layer on a complete graph

Pick a token. The thick edges show who it listens to. Switch the mask to see why a GPT-style model cannot look ahead.

<div class="tfi" markdown="0"><figure class="card">
<div class="row">
<span class="lbl">Mask</span>
<button aria-pressed="true" id="m-enc">Encoder (BERT): every edge</button>
<button aria-pressed="false" id="m-dec">Decoder (GPT): causal mask</button>
</div>
<div class="grid2">
<svg aria-label="Six tokens on a circle; edge thickness shows the attention weight into the selected token" id="g1" role="img" viewbox="0 0 360 310"></svg>
<svg aria-label="Six by six attention matrix; row i shows how much token i listens to each token j" id="h1" role="img" viewbox="0 0 300 320"></svg>
</div>
<div class="eq" id="eq1"></div>
<figcaption>Left: messages flow <em>into</em> the selected node; edge thickness is a<sub>ij</sub>, the number beside each token. The ring on the selected node is its self-weight. Right: the n×n attention matrix, one row per listening node. With the causal mask the upper triangle is empty, so each token sees only itself and earlier tokens. Click a token or a row to change the node.</figcaption>
</figure></div>

## 2. Three projections, then one aggregation

Each node makes three vectors from its own features. Queries and keys only decide <em>how much</em> a neighbour counts. The neighbour sends its <em>value</em>, not its raw features.

<div class="tfi" markdown="0"><figure class="card">
<svg aria-label="Pipeline: h to W_Q, W_K, W_V give q, k, v; q dot k over root d_k, softmax, gives a_ij; a_ij times v_j summed over j gives the new h_i" role="img" viewbox="0 0 780 336">
<defs><marker id="ar" markerheight="7" markerwidth="7" orient="auto" refx="9" refy="5" viewbox="0 0 10 10"><path d="M0 0L10 5L0 10z" fill="currentColor"></path></marker></defs>
<g fill="none" stroke="currentColor" stroke-width="1.4" style="color:var(--ink2)">
<path d="M94 60H130" marker-end="url(#ar)"></path><path d="M94 160H130" marker-end="url(#ar)"></path><path d="M94 260H130" marker-end="url(#ar)"></path>
<path d="M200 60H236" marker-end="url(#ar)"></path><path d="M200 160H236" marker-end="url(#ar)"></path><path d="M200 260H236" marker-end="url(#ar)"></path>
<path d="M320 60H340V100H360" marker-end="url(#ar)"></path><path d="M320 160H340V120H360" marker-end="url(#ar)"></path>
<path d="M460 110H490" marker-end="url(#ar)"></path><path d="M580 110H650V183" marker-end="url(#ar)"></path>
<path d="M320 260H650V217" marker-end="url(#ar)"></path><path d="M666 200H690" marker-end="url(#ar)"></path><path d="M730 220V250" marker-end="url(#ar)"></path>
</g>
<g font-size="13" style="fill:var(--ink)" text-anchor="middle">
<g stroke-width="1.2" style="stroke:var(--axis);fill:var(--surface)">
<rect height="40" rx="6" width="84" x="10" y="40"></rect><rect height="40" rx="6" width="84" x="10" y="140"></rect><rect height="40" rx="6" width="84" x="10" y="240"></rect>
<rect height="40" rx="6" width="84" x="236" y="40"></rect><rect height="40" rx="6" width="84" x="236" y="140"></rect><rect height="40" rx="6" width="84" x="236" y="240"></rect>
<rect height="44" rx="6" width="100" x="360" y="88"></rect><rect height="44" rx="6" width="90" x="490" y="88"></rect>
<rect height="40" rx="6" width="80" x="690" y="180"></rect><rect height="40" rx="6" width="80" x="690" y="250"></rect>
</g>
<g stroke-width="1.5" style="stroke:var(--s1);fill:var(--soft)">
<rect height="40" rx="6" width="70" x="130" y="40"></rect><rect height="40" rx="6" width="70" x="130" y="140"></rect><rect height="40" rx="6" width="70" x="130" y="240"></rect>
</g>
<circle cx="650" cy="200" r="16" stroke-width="1.2" style="stroke:var(--axis);fill:var(--surface)"></circle>
<text x="52" y="65">h<tspan dy="3" font-size="10">i</tspan></text><text x="52" y="165">h<tspan dy="3" font-size="10">j</tspan></text><text x="52" y="265">h<tspan dy="3" font-size="10">j</tspan></text>
<text font-weight="600" x="165" y="65">W<tspan dy="3" font-size="10">Q</tspan></text><text font-weight="600" x="165" y="165">W<tspan dy="3" font-size="10">K</tspan></text><text font-weight="600" x="165" y="265">W<tspan dy="3" font-size="10">V</tspan></text>
<text x="278" y="63">q<tspan dy="3" font-size="10">i</tspan></text><text x="278" y="163">k<tspan dy="3" font-size="10">j</tspan></text><text x="278" y="263">v<tspan dy="3" font-size="10">j</tspan></text>
<text font-size="12" x="410" y="107">q·k / √d<tspan dy="3" font-size="9">k</tspan></text><text font-size="11" style="fill:var(--ink2)" x="410" y="123">score s<tspan dy="2" font-size="9">ij</tspan></text>
<text font-size="12" x="535" y="107">softmax</text><text font-size="11" style="fill:var(--ink2)" x="535" y="123">over all j</text>
<text font-size="16" x="650" y="205">×</text>
<text font-size="12" x="730" y="196">Σ over j</text><text font-size="11" style="fill:var(--ink2)" x="730" y="212">a<tspan dy="2" font-size="9">ij</tspan><tspan dy="-2"> · v</tspan><tspan dy="2" font-size="9">j</tspan></text>
<text x="730" y="275">h′<tspan dy="3" font-size="10">i</tspan></text>
</g>
<g font-size="11" style="fill:var(--ink2)" text-anchor="middle">
<text x="52" y="94">size d</text><text x="52" y="194">size d</text><text x="52" y="294">size d</text>
<text x="278" y="94">size d<tspan dy="2" font-size="9">k</tspan></text><text x="278" y="194">size d<tspan dy="2" font-size="9">k</tspan></text><text x="278" y="294">size d<tspan dy="2" font-size="9">v</tspan></text>
<text x="678" y="140">a<tspan dy="2" font-size="9">ij</tspan><tspan dy="-2"> (weight)</tspan></text>
<text text-anchor="end" x="775" y="308">then + h<tspan dy="2" font-size="9">i</tspan><tspan dy="-2"> (residual),</tspan></text><text text-anchor="end" x="775" y="322">then normalise</text>
</g>
<g font-size="12" style="fill:var(--ink2)"><text x="10" y="20">node i (listener)</text><text x="10" y="128">node j (neighbour)</text><text x="10" y="228">node j (same vector)</text></g>
</svg>
<div class="legend" style="margin-top:10px"><span><i style="background:var(--soft);border:1.5px solid var(--s1)"></i>learned matrix, shared by all nodes</span><span><i style="background:var(--surface);border:1.2px solid var(--axis)"></i>computed from the data each time</span></div>
<figcaption>One head, one pair (i, j). The score s<sub>ij</sub> sits on the edge, while q and k belong to the nodes. After the softmax, the weights a<sub>ij</sub> scale each neighbour's value v<sub>j</sub>, and the node adds the sum to its own old vector (residual). In multi-head attention this whole row is repeated for every head, each with its own three matrices.</figcaption>
</figure></div>

## 3. One block, stacked L times

<div class="tfi" markdown="0"><figure class="card">
<svg aria-label="Stack: token IDs, embedding table plus position, then L blocks of attention, add and norm, MLP, add and norm, then contextual vectors" role="img" viewbox="0 0 560 520">
<g fill="none" stroke="currentColor" stroke-width="1.4" style="color:var(--ink2)">
<path d="M280 52V70" marker-end="url(#ar)"></path><path d="M280 102V150" marker-end="url(#ar)"></path>
<path d="M280 194V210" marker-end="url(#ar)"></path><path d="M280 240V260" marker-end="url(#ar)"></path>
<path d="M280 304V320" marker-end="url(#ar)"></path><path d="M280 350V420" marker-end="url(#ar)"></path>
<path d="M280 135H415V225H392" marker-end="url(#ar)"></path><path d="M280 250H415V335H392" marker-end="url(#ar)"></path>
</g>
<rect fill="none" height="236" rx="10" stroke-dasharray="5 4" style="stroke:var(--axis)" width="300" x="130" y="124"></rect>
<g stroke-width="1.2" style="stroke:var(--axis);fill:var(--surface)">
<rect height="32" rx="6" width="180" x="190" y="20"></rect>
<rect height="30" rx="6" width="220" x="170" y="210"></rect><rect height="30" rx="6" width="220" x="170" y="320"></rect>
<rect height="32" rx="6" width="220" x="170" y="420"></rect>
</g>
<g stroke-width="1.5" style="stroke:var(--s1);fill:var(--soft)">
<rect height="32" rx="6" width="220" x="170" y="70"></rect>
<rect height="44" rx="6" width="220" x="170" y="150"></rect><rect height="44" rx="6" width="220" x="170" y="260"></rect>
</g>
<g font-size="13" style="fill:var(--ink)" text-anchor="middle">
<text x="280" y="41">token IDs (integers)</text>
<text x="280" y="91">embedding table E + position</text>
<text x="280" y="170">multi-head attention</text><text font-size="11" style="fill:var(--ink2)" x="280" y="186">tokens exchange information</text>
<text x="280" y="230">add input back, normalise</text>
<text x="280" y="280">MLP, each token on its own</text><text font-size="11" style="fill:var(--ink2)" x="280" y="296">d → 4d → d</text>
<text x="280" y="340">add input back, normalise</text>
<text x="280" y="441">contextual vector per token (n × d)</text>
<text font-size="11" style="fill:var(--ink2)" x="280" y="148"></text>
</g>
<g font-size="12" style="fill:var(--ink2)">
<text x="140" y="144">× L blocks</text><text x="421" y="184">residual:</text><text x="421" y="198">old vector</text><text x="421" y="212">added back</text>
</g>
<g font-size="12" style="fill:var(--ink)">
<text x="20" y="494">BERT: all edges, hide ~15% of tokens, predict them.</text>
<text x="20" y="512">GPT: causal mask, predict the next token.</text>
</g>
</svg>
<figcaption>Blue boxes hold learned weights. Attention mixes information between nodes. The MLP then transforms each node alone, like the node-wise update in a graph network. The residual arrows keep each node's old vector, and normalisation keeps the numbers in a stable range.</figcaption>
</figure></div>

## 4. Position is a phase added to each node

Attention ignores order, so each token gets a pattern of sines and cosines of different frequencies added to its embedding. Fast waves separate neighbours; slow waves separate distant tokens.

<div class="tfi" markdown="0"><figure class="card">
<canvas aria-label="Heat map of sinusoidal positional encoding, position across and dimension down" height="256" id="pe" role="img" style="width:100%;height:auto;border-radius:6px;display:block" width="640"></canvas>
<div class="legend" style="margin-top:8px"><span><i style="background:var(--s1)"></i>+1</span><span><i style="background:var(--mid)"></i>0</span><span><i style="background:var(--neg)"></i>−1</span><span>across: position 0 to 63 · down: dimension 0 to 63 (d = 64)</span></div>
<svg aria-label="Four sine waves of different frequency against position" id="pl" role="img" style="margin-top:6px" viewbox="0 0 720 230"></svg>
<figcaption>Top: every column is one position's vector, which is added to that token's embedding. Rows near the top oscillate quickly, rows near the bottom slowly, like the hands of a clock (the blue and white stripes at the bottom are sine near 0 and cosine near 1 for the slowest pairs). Bottom: four dimension pairs plotted against position (i = 0 is the fastest). Moving k positions rotates every (sin, cos) pair by a fixed angle, so relative distance is easy for attention to read.</figcaption>
</figure></div>

## 5. GCN against attention

Same node, same neighbours. In a GCN the neighbour weights are fixed by the graph. In attention they are computed from the contents of the two nodes.

<div class="tfi" markdown="0"><figure class="card">
<div class="grid2">
<div><b style="font-size:14px">GCN: fixed weights</b><svg aria-label="Star graph with equal edge weights" id="g5a" role="img" viewbox="0 0 360 310"></svg><p class="note" style="margin:0">Every edge is 1/6 (mean aggregation), whatever the input.</p></div>
<div><b style="font-size:14px">Attention: computed weights</b><svg aria-label="Star graph with unequal edge weights" id="g5b" role="img" viewbox="0 0 360 310"></svg><p class="note" style="margin:0">Weights from q·k, new for each input. Toy numbers for “sat”.</p></div>
</div>
<div class="eq">GCN: H′ = σ( Â · H · W )   |   Attention: H′ = A · (H · W<sub>V</sub>), A = softmax( Q·Kᵀ / √d<sub>k</sub> )</div>
<figcaption>Â is given by the graph and A is computed from the features; W and W<sub>V</sub> play the same role, the transform applied to each neighbour's features before summing. A transformer layer is a multi-head graph attention layer (GAT) on a complete graph, followed by a node-wise MLP.</figcaption>
</figure></div>

## 6. BERT on click sequences: why the loss is a feature

Each token is the bucketed time between two clicks of one device. The model hides one token and predicts it from the rest. A machine-like rhythm is easy to predict; a human one is not.

<div class="tfi" markdown="0"><figure class="card">
<div class="row"><span class="lbl">Device</span><button aria-pressed="true" id="c-bot">Regular rhythm (bot-like)</button><button aria-pressed="false" id="c-hum">Irregular rhythm (human-like)</button></div>
<div class="chips" id="chips"></div>
<svg aria-label="Predicted probability of each gap bucket at the masked position" id="cb" role="img" viewbox="0 0 720 230"></svg>
<div class="kv" id="ckv"></div>
<figcaption>Illustrative numbers, not from a trained model. The bars are the model's predicted probability for each gap bucket at the hidden position; the orange bar is the true one. Loss = −ln(probability of the true bucket). Averaged over a sequence, it works as an unsupervised anomaly score that can be fed to the tree model next to the [CLS] embedding. Reminder: a bidirectional model sees future clicks, so this is for offline scoring.</figcaption>
</figure></div>

## 7. Parameter counter

Per layer: attention 4d² (W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, W<sub>O</sub>) and MLP 8d² (d→4d→d). Plus V·d for the embedding table and n<sub>max</sub>·d for learned positions. Biases and layer norms are ignored (under 0.1%).

<div class="tfi" markdown="0"><figure class="card">
<div class="row"><span class="lbl">Presets</span><button data-p="768,12,30522,512">BERT-base</button><button data-p="12288,96,50257,2048">GPT-3</button><button data-p="128,4,55,512">Click model</button></div>
<div class="fields">
<div><label for="p-d">d (vector size)</label><input id="p-d" min="1" type="number" value="128"/></div>
<div><label for="p-L">L (layers)</label><input id="p-L" min="1" type="number" value="4"/></div>
<div><label for="p-V">V (vocabulary)</label><input id="p-V" min="1" type="number" value="55"/></div>
<div><label for="p-n">n<sub>max</sub> (max length)</label><input id="p-n" min="0" type="number" value="512"/></div>
</div>
<div class="legend" id="pleg"></div>
<svg aria-label="Stacked bar of parameter shares" id="pb" role="img" viewbox="0 0 720 44"></svg>
<div class="kv"><div>Total parameters<b id="p-tot"></b></div><div>Per layer (12d²)<b id="p-layer"></b></div></div>
<figcaption>BERT-base comes out near 109M and GPT-3 near 175B, matching the published sizes. Attention scores (n×n) are not parameters, so the count does not depend on sequence length.</figcaption>
</figure></div>

## 8. Scaling law: loss against model size

Test loss falls as a power law in parameters N and training tokens D, down to an irreducible floor E. On a log axis the curves are nearly straight until the data runs short.

<div class="tfi" markdown="0"><figure class="card rel" id="sfig">
<div class="legend" id="sleg"></div>
<svg aria-label="Loss against parameter count for four dataset sizes, with the irreducible floor" id="sc" role="img" viewbox="0 0 720 360"></svg>
<div class="tip" id="stip"></div>
<figcaption>Curves use the parametric form L = E + A/N<sup>α</sup> + B/D<sup>β</sup> with the constants reported in the Chinchilla paper (E = 1.69, A = 406.4, B = 410.7, α = 0.34, β = 0.28). Treat them as illustrative. A small dataset caps what a bigger model can reach, so size and data should grow together (about 20 tokens per parameter).</figcaption>
</figure></div>
