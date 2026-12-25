# Graph convolutional networks for fraud detection

Each idea follows the same pattern: **try** the simple thing, see **where it fails**, then **fix** it.

**Route:** features only → sum → self-loops → mean → symmetric normalisation → renormalization trick → weights and layers → loss and backpropagation → over-smoothing → residuals → labels and rings → attention.

## 1. Why look at neighbours at all?

<div class="gcn" markdown="0">
<svg height="170" viewbox="0 0 560 170" width="560">
<path d="M110 70H450" stroke="#64748b" stroke-width="3"></path>
<circle cx="110" cy="70" fill="#fecaca" r="34" stroke="#b91c1c" stroke-width="2"></circle>
<circle cx="280" cy="70" fill="#e2e8f0" r="34" stroke="#475569" stroke-width="2"></circle>
<circle cx="450" cy="70" fill="#bbf7d0" r="34" stroke="#15803d" stroke-width="2"></circle>
<g font-size="18" font-weight="bold" text-anchor="middle"><text x="110" y="76">A</text><text x="280" y="76">B</text><text x="450" y="76">C</text></g>
<g font-size="13" text-anchor="middle"><text x="110" y="128">x = [1, 0]</text><text x="280" y="128">x = [0, 1]</text><text x="450" y="128">x = [1, 1]</text><text x="110" y="150">fraud (y = 1)</text><text x="280" y="150">unknown</text><text x="450" y="150">normal (y = 0)</text></g>
</svg>
<p>Each account has two features. Stacked row by row they form the <b>node feature matrix X</b> (3×2). Who transacts with whom is the <b>adjacency matrix A</b> (3×3). The labels on A and C are assumed for this example.</p>
<div class="row" id="m0"></div>
<div class="try"><b>Try:</b> classify each account from its own row of X.</div>
<div class="bad"><b>Fails:</b> a fraudster whose features look ordinary (<i>camouflage</i>) is invisible. The connections are thrown away.</div>
<div class="fix"><b>Fix:</b> let each account collect information from its neighbours (<b>aggregation</b>).</div>
</div>

## 2. Attempt 1: add up the neighbours, AX

<div class="gcn" markdown="0">
<p>Multiplying by A adds the feature rows of each node's neighbours.</p>
<div class="row" id="m1"></div>
<div class="bad"><b>Fails:</b> look at A. Its new row is exactly B's features, [0, 1]. A has <b>forgotten itself</b>, because A<sub>ii</sub> = 0. A and C now look identical although they started different.</div>
<div class="fix"><b>Fix: self-loops.</b> Ã = A + I, the <b>adjacency matrix with self-loops</b>.</div>
<div class="row" id="m2"></div>
</div>

## 3. Attempt 2: the sum ÃX depends on how busy you are

<div class="gcn" markdown="0">
<p>B has one more link than A or C, so its numbers are larger. Now imagine a payment merchant with 1,000 links and every neighbour carrying a feature of 1:</p>
<table><tr><th>Account</th><th>Links, incl. self</th><th>Sum</th><th>Mean</th></tr><tr><td>Ordinary user</td><td>3</td><td>3</td><td>1</td></tr><tr><td>Merchant</td><td>1,000</td><td>1,000</td><td>1</td></tr></table>
<div class="bad"><b>Fails:</b> the merchant's value is huge only because it is busy. With stacked layers, such values grow further and training becomes unstable.</div>
<div class="fix"><b>Fix: take the mean.</b> Divide each row by the node's degree: D̃<sup>−1</sup>ÃX, where D̃ is the <b>degree matrix of Ã</b>, D̃<sub>ii</sub> = Σ<sub>j</sub> Ã<sub>ij</sub>.</div>
<div class="row" id="m3"></div>
</div>

## 4. Why the mean alone is not enough

### Problem 1: every neighbour counts the same, however unselective it is

<div class="gcn" markdown="0">
<p>Account B transacts with a private counterparty P (2 links) and a large merchant M (100 links), both counts including self.</p>
<svg font-size="13" height="150" text-anchor="middle" viewbox="0 0 520 150" width="520">
<path d="M90 70H260H420" fill="none" stroke="#64748b" stroke-width="3"></path>
<g stroke="#94a3b8"><path d="M420 70L480 20M420 70L500 55M420 70L500 90M420 70L480 125M420 70L440 135M420 70L440 12"></path></g>
<g fill="#e2e8f0" stroke="#475569"><circle cx="90" cy="70" r="24"></circle><circle cx="260" cy="70" r="24"></circle><circle cx="420" cy="70" fill="#fde68a" r="36"></circle></g>
<text x="90" y="75">P</text><text x="260" y="75">B</text><text x="420" y="75">M</text>
<text x="175" y="60">strong tie</text><text x="335" y="60">everyone's tie</text>
</svg>
<p>A link to M says very little, because almost everyone has one. A link to P says much more. The mean gives both the weight 1/3.</p>
<div class="fix"><b>Fix:</b> divide by the square roots of <b>both</b> degrees, the receiver's and the sender's: weight = 1/√(d̃<sub>i</sub> d̃<sub>j</sub>).</div>
<table><tr><th>Weight into B (d̃<sub>B</sub> = 3)</th><th>Mean</th><th>Symmetric</th></tr><tr><td>from P (d̃ = 2)</td><td>0.333</td><td>1/√6 = 0.408</td></tr><tr><td>from M (d̃ = 100)</td><td>0.333</td><td>1/√300 = 0.058</td></tr></table>
</div>

### Problem 2: the mean also forgets how many

<div class="gcn" markdown="0">
<p>One fraud neighbour out of 2 and fifty out of 100 give the same mean, 0.5. A ring's <i>size</i> disappears. If size matters, add the degree as an input feature. Symmetric normalisation does not fully solve this either.</p>
</div>

### The result: Â, the symmetrically normalised propagation matrix

<div class="gcn" markdown="0">
<div class="f">Â = D̃<sup>−1/2</sup> Ã D̃<sup>−1/2</sup></div>
<div class="row" id="m4"></div>
<p>Compare the three aggregations on our graph:</p>
<div class="row" id="m5"></div>
<div class="bad"><b>Trade-off:</b> the rows of Â need not add to 1, so it is not a true average. It also down-weights a busy neighbour even when that neighbour is a fraudster's mule account. It is a sensible default, not a law.</div>
</div>

## 5. The renormalization trick, precisely

<div class="gcn" markdown="0">
<p>Kipf and Welling's derivation from spectral graph theory first gave a layer that keeps "myself" separate from "my normalised neighbours":</p>
<div class="f">first version: I + D<sup>−1/2</sup> A D<sup>−1/2</sup>  →  renormalised: D̃<sup>−1/2</sup> (A + I) D̃<sup>−1/2</sup></div>
<div class="try"><b>Try:</b> normalise the neighbours first, then add yourself with weight 1.</div>
<div class="bad"><b>Fails:</b> the largest eigenvalue of that matrix is 2. Applying it layer after layer can double the signal each time, giving exploding values or gradients.</div>
<div class="fix"><b>Fix:</b> add the self-loop <b>first</b>, then normalise. The largest eigenvalue becomes 1. For our graph the eigenvalues are 1, 0.5 and −1/6.</div>
<div id="renorm"></div>
<p>"Renormalization trick" refers to this swap. It is more than "normalise by degree".</p>
</div>

## 6. Adding learning: weight matrices and layers

<div class="gcn" markdown="0">
<p>Â only mixes. It has nothing to learn. We add <b>weight matrices</b> that build new features.</p>
<div class="f">General GCN layer:   H<sup>(l+1)</sup> = σ( D̃<sup>−1/2</sup> Ã D̃<sup>−1/2</sup> H<sup>(l)</sup> W<sup>(l)</sup> ),   H<sup>(0)</sup> = X</div>
</div>

### The same layer, one node at a time (summation form)

<div class="gcn" markdown="0">
<div class="f">h<sub>i</sub><sup>(l+1)</sup> = σ( Σ<sub>j ∈ N(i) ∪ {i}</sub> <span style="white-space:nowrap">1 / √(d̃<sub>i</sub> d̃<sub>j</sub>)</span> · h<sub>j</sub><sup>(l)</sup> W<sup>(l)</sup> ),   h<sub>j</sub><sup>(0)</sup> = x<sub>j</sub></div>
<table>
<tr><th>Term</th><th>Meaning</th></tr>
<tr><td>h<sub>i</sub><sup>(l)</sup></td><td>Feature row of node i after l layers</td></tr>
<tr><td>N(i) ∪ {i}</td><td>Neighbours of i, plus i itself (the self-loop)</td></tr>
<tr><td>d̃<sub>i</sub>, d̃<sub>j</sub></td><td>Degrees of receiver and sender, counting self-loops</td></tr>
<tr><td>1 / √(d̃<sub>i</sub> d̃<sub>j</sub>)</td><td>The entry Â<sub>ij</sub></td></tr>
<tr><td>W<sup>(l)</sup></td><td>Weight matrix, shared by all nodes</td></tr>
</table>
<p>X appears only in the first layer. Every later layer uses the previous layer's output h<sup>(l)</sup>.</p>
</div>

### Derivation: the new features of one node i

<div class="gcn" markdown="0">
<p><b>Start: the GCN layer.</b></p>
<div class="f">H<sup>(l+1)</sup> = σ( D̃<sup>−1/2</sup> Ã D̃<sup>−1/2</sup> H<sup>(l)</sup> W<sup>(l)</sup> )</div>
<p>To keep it short, write S = D̃<sup>−1/2</sup>:</p>
<div class="f">H<sup>(l+1)</sup> = σ( S Ã S H<sup>(l)</sup> W<sup>(l)</sup> )</div>
<p>We want <b>one number</b>: feature k of node i, which is H<sub>ik</sub><sup>(l+1)</sup>. Since σ acts on each entry separately, we only need entry (i, k) of the product inside it.</p>
<p><b>Step 1: write the matrix product as sums.</b> We need only one rule. For any two matrices P and Q:</p>
<div class="f">(PQ)<sub>ik</sub> = Σ<sub>p</sub> P<sub>ip</sub> Q<sub>pk</sub></div>
<p>The index where the two matrices meet (p) is the one we sum over. We have five matrices, so there are <b>four meeting places and four sums</b>. We open them one at a time, from left to right.</p>
<p><b>Meeting 1:</b> the first S meets the rest (index p).</p>
<div class="f">H<sub>ik</sub><sup>(l+1)</sup> = σ( Σ<sub>p</sub> S<sub>ip</sub> (Ã S H<sup>(l)</sup> W<sup>(l)</sup>)<sub>pk</sub> )</div>
<p><b>Meeting 2:</b> Ã meets the rest (index j).</p>
<div class="f">H<sub>ik</sub><sup>(l+1)</sup> = σ( Σ<sub>p</sub> Σ<sub>j</sub> S<sub>ip</sub> Ã<sub>pj</sub> (S H<sup>(l)</sup> W<sup>(l)</sup>)<sub>jk</sub> )</div>
<p><b>Meeting 3:</b> the second S meets the rest (index q).</p>
<div class="f">H<sub>ik</sub><sup>(l+1)</sup> = σ( Σ<sub>p</sub> Σ<sub>j</sub> Σ<sub>q</sub> S<sub>ip</sub> Ã<sub>pj</sub> S<sub>jq</sub> (H<sup>(l)</sup> W<sup>(l)</sup>)<sub>qk</sub> )</div>
<p><b>Meeting 4:</b> H<sup>(l)</sup> meets W<sup>(l)</sup> (index m).</p>
<div class="f"><b>H<sub>ik</sub><sup>(l+1)</sup> = σ( Σ<sub>p</sub> Σ<sub>j</sub> Σ<sub>q</sub> Σ<sub>m</sub> S<sub>ip</sub> Ã<sub>pj</sub> S<sub>jq</sub> H<sub>qm</sub><sup>(l)</sup> W<sub>mk</sub><sup>(l)</sup> )</b></div>
<p><b>Reading the indices:</b> neighbouring terms share an index, forming a chain from i to k.</p>
<table>
<tr><th>Term</th><td>S<sub>ip</sub></td><td>Ã<sub>pj</sub></td><td>S<sub>jq</sub></td><td>H<sub>qm</sub><sup>(l)</sup></td><td>W<sub>mk</sub><sup>(l)</sup></td></tr>
<tr><th>Shape</th><td>N×N</td><td>N×N</td><td>N×N</td><td>N×F<sub>l</sub></td><td>F<sub>l</sub>×F<sub>l+1</sub></td></tr>
<tr><th>Indices</th><td>i → p</td><td>p → j</td><td>j → q</td><td>q → m</td><td>m → k</td></tr>
</table>
<p>Here p, j and q run over the N nodes, and m runs over the F<sub>l</sub> input features.</p>
<p><b>Step 2: write the diagonal matrix S with the Kronecker delta.</b> δ<sub>ip</sub> is 1 when i = p and 0 otherwise (two subscripts; it is not the error δ of section 8). It shortens the sums because only one term survives: Σ<sub>p</sub> δ<sub>ip</sub> f<sub>p</sub> = f<sub>i</sub>.</p>
<div class="f">S<sub>ip</sub> = δ<sub>ip</sub> / √d̃<sub>i</sub> ,    S<sub>jq</sub> = δ<sub>jq</sub> / √d̃<sub>j</sub></div>
<p>Substitute both into Step 1:</p>
<div class="f">H<sub>ik</sub><sup>(l+1)</sup> = σ( Σ<sub>p</sub> Σ<sub>j</sub> Σ<sub>q</sub> Σ<sub>m</sub> <span style="white-space:nowrap">(δ<sub>ip</sub> / √d̃<sub>i</sub>)</span> Ã<sub>pj</sub> <span style="white-space:nowrap">(δ<sub>jq</sub> / √d̃<sub>j</sub>)</span> H<sub>qm</sub><sup>(l)</sup> W<sub>mk</sub><sup>(l)</sup> )</div>
<p>The sum over p sets p = i, and the sum over q sets q = j. Four sums become two: j runs over the sending nodes and m over the features.</p>
<div class="f">H<sub>ik</sub><sup>(l+1)</sup> = σ( Σ<sub>j</sub> <span style="white-space:nowrap">Ã<sub>ij</sub> / √(d̃<sub>i</sub> d̃<sub>j</sub>)</span> · Σ<sub>m</sub> H<sub>jm</sub><sup>(l)</sup> W<sub>mk</sub><sup>(l)</sup> )</div>
<p><b>Step 3: recognise the inner sum.</b> Σ<sub>m</sub> H<sub>jm</sub><sup>(l)</sup> W<sub>mk</sub><sup>(l)</sup> is feature k of h<sub>j</sub><sup>(l)</sup> W<sup>(l)</sup>. Collecting all features k gives the whole row:</p>
<div class="f">h<sub>i</sub><sup>(l+1)</sup> = σ( Σ<sub>j</sub> <span style="white-space:nowrap">Ã<sub>ij</sub> / √(d̃<sub>i</sub> d̃<sub>j</sub>)</span> · h<sub>j</sub><sup>(l)</sup> W<sup>(l)</sup> )</div>
<p><b>Step 4: drop the zero terms.</b> Ã<sub>ij</sub> is 1 when j is i itself or a neighbour of i, and 0 otherwise.</p>
<div class="f">h<sub>i</sub><sup>(l+1)</sup> = σ( Σ<sub>j ∈ N(i) ∪ {i}</sub> <span style="white-space:nowrap">1 / √(d̃<sub>i</sub> d̃<sub>j</sub>)</span> · h<sub>j</sub><sup>(l)</sup> W<sup>(l)</sup> )</div>
</div>

### What happens from layer 0 to layer 1

<div class="gcn" markdown="0">
<p>At layer 0, h<sup>(0)</sup> = x. The degrees are d̃<sub>A</sub> = 2, d̃<sub>B</sub> = 3, d̃<sub>C</sub> = 2, and σ is ReLU. Each line, read from left to right, shows what a node receives, with its coefficient.</p>
<svg font-size="13" height="230" text-anchor="middle" viewbox="0 0 460 230" width="460">
<g stroke="#64748b" stroke-width="2"><path d="M80 55L380 55M80 115L380 115M80 175L380 175M80 55L380 115M80 115L380 55M80 115L380 175M80 175L380 115"></path></g>
<g fill="#eef2ff" stroke="#1d4ed8"><circle cx="80" cy="55" r="22"></circle><circle cx="80" cy="115" r="22"></circle><circle cx="80" cy="175" r="22"></circle><circle cx="380" cy="55" r="22"></circle><circle cx="380" cy="115" r="22"></circle><circle cx="380" cy="175" r="22"></circle></g>
<g font-weight="bold"><text x="80" y="60">A</text><text x="80" y="120">B</text><text x="80" y="180">C</text><text x="380" y="60">A</text><text x="380" y="120">B</text><text x="380" y="180">C</text><text x="80" y="18">layer 0</text><text x="380" y="18">layer 1</text></g>
<g fill="#b91c1c" style="paint-order:stroke;stroke:#fff;stroke-width:4px"><text x="230" y="50">1/2</text><text x="135" y="73">1/√6</text><text x="135" y="102">1/√6</text><text x="230" y="110">1/3</text><text x="135" y="138">1/√6</text><text x="135" y="164">1/√6</text><text x="230" y="192">1/2</text></g>
</svg>
<p><b>First, each node's message h<sub>j</sub><sup>(0)</sup> W<sup>(0)</sup>.</b> W<sup>(0)</sup> (called W<sub>1</sub> in the tables) turns 2 features into 4: f1, f2, f1+f2 and f1−f2.</p>
<table><tr><th>Sender j</th><th>x<sub>j</sub></th><th>x<sub>j</sub> W<sup>(0)</sup></th></tr><tr><td>A</td><td>[1, 0]</td><td>[1, 0, 1, 1]</td></tr><tr><td>B</td><td>[0, 1]</td><td>[0, 1, 1, −1]</td></tr><tr><td>C</td><td>[1, 1]</td><td>[1, 1, 2, 0]</td></tr></table>
<p><b>Then each node takes its weighted sum and applies ReLU.</b></p>
<p><b>Node A</b> hears from A and B:</p>
<div class="f">h<sub>A</sub><sup>(1)</sup> = ReLU( (1/2)[1, 0, 1, 1] + (1/√6)[0, 1, 1, −1] )<br/>= ReLU( [0.5, 0, 0.5, 0.5] + [0, 0.408, 0.408, −0.408] )<br/>= [0.5, 0.408, 0.908, 0.092]</div>
<p><b>Node B</b> hears from A, B and C:</p>
<div class="f">h<sub>B</sub><sup>(1)</sup> = ReLU( (1/√6)[1, 0, 1, 1] + (1/3)[0, 1, 1, −1] + (1/√6)[1, 1, 2, 0] )<br/>= ReLU( [0.408, 0, 0.408, 0.408] + [0, 0.333, 0.333, −0.333] + [0.408, 0.408, 0.816, 0] )<br/>= [0.816, 0.742, 1.558, 0.075]</div>
<p><b>Node C</b> hears from B and C:</p>
<div class="f">h<sub>C</sub><sup>(1)</sup> = ReLU( (1/√6)[0, 1, 1, −1] + (1/2)[1, 1, 2, 0] )<br/>= ReLU( [0.5, 0.908, 1.408, −0.408] )<br/>= [0.5, 0.908, 1.408, 0]</div>
<p><b>What changed:</b> every account now has 4 features that mix its own information with its neighbours'. A has heard from B but not yet from C; that takes a second layer. ReLU set C's negative fourth value to 0.</p>
</div>

### The weight matrices and the full network

<div class="gcn" markdown="0">
<table>
<tr><th>Matrix</th><th>Name</th><th>Shape</th><th>Role</th><th>Learned?</th></tr>
<tr><td>Â</td><td>Propagation matrix</td><td>3×3</td><td>Aggregates neighbours</td><td>No</td></tr>
<tr><td>X</td><td>Node feature matrix</td><td>3×2</td><td>Input features</td><td>No</td></tr>
<tr><td>W<sub>1</sub></td><td>Input-to-hidden weights</td><td>2×4</td><td>Makes 4 new features</td><td>Yes</td></tr>
<tr><td>W<sub>2</sub></td><td>Hidden-to-output weights</td><td>4×1</td><td>Turns them into a score</td><td>Yes</td></tr>
</table>
<p>The <b>hidden layer</b> is a new set of features for every node. We hand-pick four readable recipes as the columns of W<sub>1</sub>: f1, f2, f1+f2 and f1−f2.</p>
<div class="row" id="fw1"></div>
<div class="row" id="fw2"></div>
</div>

### Why ReLU?

<div class="gcn" markdown="0">
<div class="try"><b>Try:</b> stack two layers with no activation: Â(ÂXW<sub>1</sub>)W<sub>2</sub>.</div>
<div class="bad"><b>Fails:</b> it collapses to Â²X(W<sub>1</sub>W<sub>2</sub>) = Â²XW, where W is just 2×1. The hidden layer adds no expressive power. This linear model is called <b>SGC</b> (Wu et al., 2019).</div>
<div class="fix"><b>Fix:</b> ReLU between the layers. Here it turns C's negative f1−f2 value into 0, which no single matrix product can imitate for all inputs.</div>
</div>

### Layers versus hidden size

<div class="gcn" markdown="0">
<p><b>Layers</b> set how far a node sees. <b>Hidden size</b> sets how many numbers describe it. With two layers, A receives information from C through B, even though they are not directly linked:</p>
<div class="row" id="m6"></div>
</div>

## 7. The loss: only labelled nodes

<div class="gcn" markdown="0">
<div class="f">L = −(1/|V<sub>L</sub>|) Σ<sub>i ∈ V<sub>L</sub></sub> [ y<sub>i</sub> log p<sub>i</sub> + (1 − y<sub>i</sub>) log(1 − p<sub>i</sub>) ],   V<sub>L</sub> = {A, C}</div>
<p id="lossText"></p>
<p>B has no label, so it is left out of the sum, but its features still shape the predictions for A and C. This is <b>semi-supervised node classification</b>.</p>
<div class="bad"><b>Imbalance:</b> if 1 account in 1,000 is fraud, predicting "normal" for everyone is 99.9% accurate and useless.</div>
<div class="fix"><b>Fix: class-weighted loss</b>, which makes a missed fraud cost more. This was your suggestion. It changes the <i>cost of mistakes</i>, not which neighbours get weight. Judge the model with precision and recall, not accuracy.</div>
</div>

## 8. Backpropagation: how the weights are optimised over the graph

<div class="gcn" markdown="0">
<p>Write Z<sub>1</sub> = ÂXW<sub>1</sub>, H = ReLU(Z<sub>1</sub>), z = ÂHW<sub>2</sub>. The forward pass goes left to right; the error comes back right to left.</p>
<svg font-size="13" height="130" text-anchor="middle" viewbox="0 0 660 130" width="660">
<g fill="#eef2ff" stroke="#1d4ed8"><rect height="40" rx="6" width="80" x="5" y="40"></rect><rect height="40" rx="6" width="90" x="140" y="40"></rect><rect height="40" rx="6" width="80" x="285" y="40"></rect><rect height="40" rx="6" width="90" x="420" y="40"></rect><rect height="40" rx="6" width="85" x="565" y="40"></rect></g>
<text x="45" y="65">X</text><text x="185" y="65">Z₁ = ÂXW₁</text><text x="325" y="65">H</text><text x="465" y="65">z = ÂHW₂</text><text x="607" y="65">p, L</text>
<path d="M85 52H138M230 52H283M365 52H418M510 52H563" stroke="#1d4ed8" stroke-width="2"></path>
<path d="M563 72H510M418 72H365M283 72H230" stroke="#dc2626" stroke-dasharray="5 3" stroke-width="2"></path>
<text fill="#1d4ed8" x="330" y="25">forward →</text><text fill="#dc2626" x="330" y="110">← gradient</text>
</svg>
<table>
<tr><th>Step</th><th>Formula</th><th>In words</th></tr>
<tr><td>1. Output error</td><td>δ = (p − y)/2 for A, C; 0 for B</td><td>How wrong each labelled node is</td></tr>
<tr><td>2. Output weights</td><td>∂L/∂W<sub>2</sub> = (ÂH)<sup>T</sup> δ</td><td>Error × the input that produced it</td></tr>
<tr><td>3. To hidden layer</td><td>∂L/∂H = Â<sup>T</sup> δ W<sub>2</sub><sup>T</sup></td><td>Error travels back along edges</td></tr>
<tr><td>4. Through ReLU</td><td>∂L/∂Z<sub>1</sub> = ∂L/∂H ⊙ [Z<sub>1</sub> &gt; 0]</td><td>Switched-off units pass nothing</td></tr>
<tr><td>5. Input weights</td><td>∂L/∂W<sub>1</sub> = (ÂX)<sup>T</sup> ∂L/∂Z<sub>1</sub></td><td>Gradient of the first layer</td></tr>
<tr><td>6. Update</td><td>W ← W − η ∂L/∂W, η = 0.5</td><td>A small step downhill</td></tr>
</table>
</div>

### One step by hand (rounded)

<div class="gcn" markdown="0">
<ol>
<li>Predictions: p<sub>A</sub> ≈ 0.538 (should be 1), p<sub>C</sub> ≈ 0.464 (should be 0).</li>
<li>Errors: δ<sub>A</sub> = (0.538 − 1)/2 ≈ −0.231, δ<sub>C</sub> = 0.464/2 ≈ +0.232.</li>
<li>The f2 column of ÂH is 0.507 for A and 0.757 for C.</li>
<li>Gradient for the f2 output weight: 0.507 × (−0.231) + 0.757 × 0.232 ≈ +0.059.</li>
<li>Update: −1 − 0.5 × 0.059 ≈ −1.029. The f2 feature is stronger in the normal account C, so it now counts more strongly <i>against</i> fraud.</li>
</ol>
<div class="row" id="bp"></div>
<p><b>Graph detail:</b> B has no error of its own, but it can receive blame from A and C: its row of Â<sup>T</sup>δ is 0.408 × (δ<sub>A</sub> + δ<sub>C</sub>). In this first step the two errors are almost equal and opposite, so B's row is close to zero. They cancel; the path is still there.</p>
<p id="check"></p>
</div>

### Repeat for 100 steps

<div class="gcn" markdown="0">
<div id="curve"></div>
<div class="row" id="after"></div>
<p>Fitting two labelled nodes does not show that the model works on new accounts. That needs a separate test set.</p>
</div>

## 9. Over-smoothing

<div class="gcn" markdown="0">
<div class="try"><b>Try:</b> use many layers so each account can see further.</div>
<p>To isolate the effect of aggregation, drop the weights and ReLU and apply Â K times.</p>
<div class="row" id="smooth"></div>
<div id="smoothBars"></div>
<div class="bad"><b>Fails:</b> A and C started different and become identical. B differs only by the factor √(3/2), which comes from its degree. The original features are washed out, so a classifier cannot separate fraud from normal.</div>
<p>ReLU does not reliably prevent this. Oono and Suzuki (2020) showed that deep ReLU GCNs can lose this information exponentially fast, under conditions on the size of the weights.</p>
</div>

## 10. Residual connections

<div class="gcn" markdown="0">
<div class="fix"><b>Fix:</b> keep a copy of where you were, or of where you started.</div>
<table>
<tr><th>Method</th><th>Update</th><th>A–C gap: K = 1</th><th>K = 2</th><th>K = 4</th><th>Very deep</th></tr>
<tr><td>Plain</td><td>H′ = ÂH</td><td>0.500</td><td>0.250</td><td>0.063</td><td>0</td></tr>
<tr><td>Residual (averaged)</td><td>H′ = ½ÂH + ½H</td><td>0.750</td><td>0.563</td><td>0.316</td><td>0</td></tr>
<tr><td>Initial residual</td><td>H′ = 0.8ÂH + 0.2X</td><td>0.600</td><td>0.440</td><td>0.350</td><td>0.333</td></tr>
</table>
<div id="res"></div>
<p>A plain residual only <b>slows</b> the fading. An initial residual <b>keeps a floor</b>, because the original features are added back at every layer. APPNP uses this idea; GCNII adds identity mapping as well. These are linear demonstrations; trained weights also affect the outcome.</p>
</div>

## 11. Labels, homophily and fraud rings

<div class="gcn" markdown="0">
<div class="you"><b>Your idea:</b> fraudsters interact heavily with fraudsters, so rings can be revealed even when features look ordinary, given previously labelled data. This is <b>homophily</b>, or guilt by association.</div>
<div class="bad"><b>Catch:</b> in the GCN above, labels appear only in the loss. They do not travel along edges in the forward pass.</div>
<div class="fix"><b>Fix:</b> give the network the information as input.</div>
<table><tr><th>Information</th><th>Example</th></tr><tr><td>Known labels as features</td><td>Number of neighbours confirmed as fraud</td></tr><tr><td>Edge features</td><td>Amount, time, frequency</td></tr><tr><td>Shared identifiers</td><td>Same device, IP address or phone</td></tr><tr><td>Graph structure</td><td>Money moving in cycles, dense clusters</td></tr></table>
<p>A dense cluster alone is not proof: families and businesses also transact heavily.</p>
</div>

## 12. Attention (last)

<div class="gcn" markdown="0">
<div class="bad"><b>Where GCN fails:</b> B has 10 neighbours of equal degree, 9 ordinary and 1 fraudster. Each gets the same weight, so the fraudster holds only 1/10 and its signal is <b>diluted</b>. Degrees alone cannot say who matters.</div>
<div class="fix"><b>Fix: Graph Attention Network</b> (GAT, Veličković et al., 2018): learn the weights from features.</div>
<div class="f">e<sub>ij</sub> = LeakyReLU( a<sup>T</sup> [W h<sub>i</sub> ‖ W h<sub>j</sub>] )    α<sub>ij</sub> = exp(e<sub>ij</sub>) / Σ<sub>k</sub> exp(e<sub>ik</sub>)    h<sub>i</sub>′ = σ( Σ<sub>j</sub> α<sub>ij</sub> W h<sub>j</sub> )</div>
<p>If the fraudster scores 2 and each ordinary account 0 (self-loop left out for simplicity):</p>
<div id="att"></div>
<div class="you"><b>Your answer:</b> with identical features the attention is equal. Correct: identical inputs get identical scores. That limits this layer with these features, and section 11 lists what else can break the tie.</div>
<p>Hiding behind ordinary-looking features is <b>feature camouflage</b>. Connecting to many normal accounts is <b>relation camouflage</b>. CARE-GNN (Dou et al., 2020) targets both.</p>
</div>

## Still open: label leakage

<div class="gcn" markdown="0">
<p>Suppose each account gets the feature "number of neighbours known to be fraud".</p>
<ol><li>Should B's <b>own</b> label be allowed to reach its input features, for example by going to a neighbour and back over two layers? (Look at the diagonal of Â² in section 6.)</li>
<li>When scoring a brand-new account, which labels would we <b>not</b> yet have?</li></ol>
</div>
