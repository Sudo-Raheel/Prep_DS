# Graph neural networks: interview Q&A

Forty questions on message passing, architectures, depth, training, class imbalance and fraud, and practical code. Click a question to reveal the answer. Try answering aloud first. The PyTorch and PyTorch Geometric questions are under Coding.


## A. Basics

??? question "Q1. Why not feed a graph into an ordinary neural network?"

    **Symbols:** N = number of nodes, F = features per node, A = N × N adjacency matrix (1 where two nodes are connected, else 0), X = N × F feature matrix.

    An ordinary multi-layer perceptron (MLP) takes a **fixed-size input in a fixed order**. Flattening A and X into one long vector breaks in three ways.

    **1. Order is arbitrary.** Take the path A — B — C.

    | Node order | Rows of A |
    |---|---|
    | A, B, C | 010, 101, 010 |
    | B, A, C | 011, 100, 100 |

    It is the **same graph**, but the flattened input differs.

    **2. Size is fixed.** An MLP built for 3 nodes can't take a fourth.

    **3. It doesn't scale.** The input has N² + N × F numbers. With 1,000,000 accounts, A alone has 10¹² entries.

    **What a graph neural network does instead:** it applies the **same small function at every node**, combining the node's features with a summary of its neighbours'. The summary ignores order, the weights don't depend on N, and only real edges are followed.

    **One-line answer:** "Graphs have no node order and no fixed size, so I need shared weights and order-independent aggregation."

??? question "Q2. What is message passing?"

    **Symbols:** i = node being updated, j = a neighbour, N(i) = neighbours of i, h_i^(l) = vector of node i after layer l (at l = 0, its features).

    1. **Message:** each neighbour j sends a vector to i.
    2. **Aggregate:** combine messages with sum, mean or max.
    3. **Update:** merge the result with node i's own vector.

    **h_i^(l+1) = UPDATE( h_i^(l), AGG{ MSG(h_j^(l)) : j in N(i) } )**

    **Example:** account B receives from A and C. Risk scores: A = 1, B = 2, C = 3. Message = neighbour's value, aggregate = sum, update = own + aggregate.

    | Step | Result for B |
    |---|---|
    | Messages | 1 (from A), 3 (from C) |
    | Aggregate | 4 |
    | Update | 2 + 4 = **6** |

    All nodes update **at the same time**, using old values. In a real network MSG and UPDATE have **learned weights**.

    | Model | Aggregation |
    |---|---|
    | GCN (graph convolutional network) | degree-normalized sum |
    | GraphSAGE | often mean, kept separate from the node itself |
    | GAT (graph attention network) | attention-weighted sum |
    | GIN (graph isomorphism network) | plain sum |

??? question "Q3. What does a node see after L layers?"

    Everything within **L hops**: its **receptive field**.

    **Symbols:** L = number of layers, hop = one edge step, k = average neighbours per node.

    Chain **A — B — C — D**:

    | After layer | A has information from |
    |---|---|
    | 0 | A |
    | 1 | A, B |
    | 2 | A, B, C |
    | 3 | A, B, C, D |

    At layer 1 B absorbs C; at layer 2 A reads B's **updated** vector, so C reaches A through B.

    The neighbourhood is up to about **1 + k + k² + … + k^L** nodes. For k = 100: L = 1 gives 101, L = 2 about 10,000, L = 3 about 1,000,000.

    **Why not many layers?** Over-smoothing (Q16), over-squashing (Q17) and neighbour explosion (Q25). So 2 or 3 layers are common.

    **Fraud view:** a laundering chain 5 transfers long is **out of reach** of 2 layers unless you add layers or path features. **Trap:** on a directed graph, information moves only along the edge direction unless you add reverse edges.

??? question "Q4. Permutation invariance versus equivariance?"

    A **permutation** means renumbering the nodes.

    **Symbols:** X = feature matrix, A = adjacency, P = permutation matrix (reorders rows), ᵀ = transpose, f = the network.

    | | Meaning | Formula | Used for |
    |---|---|---|---|
    | **Equivariant** | outputs reorder **with** inputs | f(PX, PAPᵀ) = P f(X, A) | node predictions |
    | **Invariant** | output **doesn't change** | f(PX, PAPᵀ) = f(X, A) | graph predictions |

    **Example:** path A — B — C, features 1, 2, 3; f gives each node the **sum of its neighbours**.

    | Order | Input | Output |
    |---|---|---|
    | A, B, C | (1, 2, 3) | (2, 4, 2) |
    | C, A, B | (3, 1, 2) | (2, 2, 4) |

    Each account keeps its value; only positions move (**equivariance**). The total is 8 either way (**invariance**).

    Message-passing layers are equivariant; the final **readout** makes the result invariant. **Trap:** concatenating neighbours in node-ID order breaks this.

??? question "Q5. Write the GCN layer."

    **H^(l+1) = σ( D̃^(-1/2) Ã D̃^(-1/2) H^(l) W^(l) )**

    **Symbols:** H^(l) = node vectors at layer l, one row per node (H^(0) = X); A = adjacency; I = identity; **Ã = A + I** (adds self-loops); **D̃** = diagonal degree matrix of Ã; W^(l) = learned weights; σ = activation such as ReLU, max(0, x).

    | Part (read right to left) | What it does |
    |---|---|
    | H W | transforms each node's features |
    | Ã (…) | adds up neighbours including itself |
    | D̃^(-1/2) on both sides | scales by degree |
    | σ | non-linearity |

    **For one node:** h_i' = σ( Σ_j (1/√(d̃_i d̃_j)) W h_j ), over neighbours and itself (here h_j is a column, so W is the transpose of the one above).

    **Path A — B — C:**

    | Ã | A | B | C |
    |---|---|---|---|
    | **A** | 1 | 1 | 0 |
    | **B** | 1 | 1 | 1 |
    | **C** | 0 | 1 | 1 |

    D̃ = diag(2, 3, 2). B's message to A is scaled by 1/√(2×3) ≈ **0.41**, A's own by 1/2. The same W is used by all nodes, so weight count doesn't depend on graph size.

??? question "Q6. Why self-loops, and why that normalization?"

    **Symbols:** h_i, h_i' = old and new features, d̃_i = degree counting the self-loop.

    **Self-loops:** without them a node's new vector comes only from its neighbours, and its own features are lost. A fraudster B between genuine A and C would be described entirely by them.

    **Normalization:** a plain sum grows with degree. With every neighbour = 1, an account with 3 neighbours sums to 3 and a merchant with 100,000 sums to 100,000.

    Weight **1/√(d̃_i d̃_j)** reduces a message if the **receiver** or the **sender** has many neighbours. A link from a huge merchant says little about you. It is also symmetric and stable (largest eigenvalue 1).

    | Choice | Effect |
    |---|---|
    | Sum | keeps counts, can blow up |
    | Mean, 1/d̃_i | ignores sender's degree |
    | GCN, 1/√(d̃_i d̃_j) | discounts hubs on both sides |

    **Trap:** it is not exactly an average. Degree can itself be a fraud signal (fan-in), so add it as a feature.

??? question "Q7. Compute one GCN step by hand."

    **Symbols:** h_i = old value, h_i' = new value, d̃_i = degree with self-loop, W = 1.

    **h_i' = Σ_j h_j / √(d̃_i d̃_j)**, over neighbours and itself; no activation.

    Path **1 — 2 — 3**:

    | Node | h | Includes | d̃ |
    |---|---|---|---|
    | 1 | 1 | itself, 2 | 2 |
    | 2 | 2 | itself, 1, 3 | 3 |
    | 3 | 3 | itself, 2 | 2 |

    Factors: self (node 1 or 3) 0.5; self (node 2) 0.333; across an edge 1/√6 = 0.408.

    | Node | Calculation | h' |
    |---|---|---|
    | 1 | 0.5×1 + 0.408×2 | **1.32** |
    | 2 | 0.408×1 + 0.333×2 + 0.408×3 | **2.30** |
    | 3 | 0.408×2 + 0.5×3 | **2.32** |

    The spread fell from 2 to 1: nodes moved closer. That is smoothing; repeated, it becomes over-smoothing. Matches the code in Q33.


## B. Architectures

??? question "Q8. What is GraphSAGE (sample and aggregate)?"

    It **samples** neighbours, **aggregates** them and combines with the node's own vector.

    **Symbols:** h_i, h_i' = current and new vector, N(i) = neighbours, S(i) = sampled subset, ‖ = concatenation, W = weights, σ = activation, AGG = mean, max or similar.

    1. n_i = AGG{ h_j : j in S(i) }
    2. **h_i' = σ( W · [h_i ‖ n_i] )** (the original method also often scales to length 1)

    **Example:** h_i = 2, neighbours 1, 3, 5, 7; sample 3 and 7. n_i = 5, [h_i ‖ n_i] = (2, 5), W = (1, 0.5), ReLU: h_i' = 2 + 2.5 = **4.5**. A different sample gives a slightly different result.

    | | GCN (basic) | GraphSAGE |
    |---|---|---|
    | Own features | mixed with neighbours | kept **separate** |
    | Neighbours | all | a **sample** |
    | Large graphs | full graph in memory | mini-batches |

    It learns a **rule**, not one vector per node, so it works on new accounts (inductive).

    **Traps:** GCN can also be used inductively; the real contrast is with per-node embeddings such as node2vec. PyG's `SAGEConv` **adds** two weighted parts instead of concatenating, equivalent for one layer before activation.

    **Discussion: does GraphSAGE leave the initial features untouched?**
    **Partly right.** Own features are kept **separate** while combining, but the output is still **updated**.

    | Stage | Vector | Own value changed? |
    |---|---|---|
    | Concatenate | (2, 5) | no, still 2 |
    | Apply W = (1, 0.5), ReLU | 4.5 | **yes**, mixed |

    **h_i' = σ( W_self h_i + W_neigh n_i )**. The next layer receives 4.5, not (2, 5). Separate weights let the model trust its own features and down-weight neighbours, useful when a fraudster hides among genuine accounts. Basic GCN uses one shared W.

    The input X is never overwritten. To give later layers the original features, use a skip connection: [x_i ‖ h_i^(1) ‖ h_i^(2)] (**jumping knowledge**).

    **Discussion: one weight matrix or two?**
    With the **mean** aggregator, **aggregation has no weights**: n_i = mean(h_j) is arithmetic. Only the combine step learns. The one W splits into two blocks:

    **W · [h_i ‖ n_i] = W_self h_i + W_neigh n_i**

    Here W_self = 1, W_neigh = 0.5 (in PyG: `lin_r` self, `lin_l` neighbours).

    | Aggregator | Weights in aggregation? |
    |---|---|
    | Mean, sum, max | no |
    | Pooling | yes: n_i = max over j of σ(W_pool h_j + b) |
    | LSTM (long short-term memory) | yes |

    `project=True` in `SAGEConv` adds the extra transformation before aggregating.

    **Discussion: weight dimensions, GraphSAGE versus GraphConv**
    16 input features, 32 output. **Symbols:** N = nodes, X = [N, 16], n = [N, 16] neighbour summaries, H' = [N, 32]. PyTorch stores weights as **[out, in]**.

    | Layer | Neighbour weight | Self weight | Bias | Parameters |
    |---|---|---|---|---|
    | `SAGEConv` | `lin_l` [32, 16] | `lin_r` [32, 16] | 32 | **1,056** |
    | `GraphConv` | `lin_rel` [32, 16] | `lin_root` [32, 16] | 32 | **1,056** |
    | `GCNConv` | one shared `lin` [32, 16] | same | 32 | **544** |

    `SAGEConv` and `GraphConv` differ only in n: **mean** versus **sum** (optionally edge-weighted).

    H' [1000, 32] = X [1000, 16] × W_selfᵀ [16, 32] + n [1000, 16] × W_neighᵀ [16, 32] + bias

    In the concatenation view, [X ‖ n] is [1000, 32] and one W of shape [32, 32] is the two blocks side by side. The number of nodes and edges never appears in a weight shape.

    ```python
    from torch_geometric.nn import SAGEConv
    for name, p in SAGEConv(16, 32).named_parameters():
        print(name, list(p.shape))
    ```

    **Discussion: what does "self weight" mean?**
    It is the matrix applied to the node's **own** features. It takes **16** features and produces **32** ([32, 16] means [out, in]).

    **h_i' [32] = W_self [32×16] h_i [16] + W_neigh [32×16] n_i [16] + b [32]**

    Small example, 2 inputs (5, 10) to 3 outputs:

    | W_self row | weights | output |
    |---|---|---|
    | 1 | 1, 0 | 5 |
    | 2 | 0, 1 | 10 |
    | 3 | 1, 1 | 15 |

    Each row builds one new feature. In code you write in first: `SAGEConv(16, 32)`.

    **Discussion: are there GNNs with a score or geometric factor per neighbour?**
    Yes. **Symbols:** α_ij = score of neighbour j for node i, r_ij = physical distance, φ = a small network, ⊙ = elementwise product.

    - **Learned scores:** GAT, GATv2: h_i' = Σ_j α_ij W h_j
    - **Several aggregations:** PNA (principal neighbourhood aggregation), `PNAConv`: mean, max, min, standard deviation, rescaled by degree.
    - **Actual geometry:**

    | Model | Geometric factor |
    |---|---|
    | CGCNN (crystal graph convolutional network) | bond distance as edge feature (`CGConv`) |
    | SchNet | filter depends on r_ij |
    | DimeNet | distances and angles |
    | EGNN (equivariant GNN) | distances, updates coordinates |
    | CurvGN (curvature graph network) | curvature of each edge |

    General distance form: **h_i' = h_i + Σ_j φ(r_ij) ⊙ W h_j**. With W = 1, φ(r) = e^(−r), h_i = 0, two neighbours of value 10 at distances 0.5 and 3 contribute 6.1 and 0.5, so h_i' ≈ 6.6.

    For fraud graphs, substitutes for distance are **time gap or amount difference** as edge features; curvature is positive inside tight rings and negative on bridges.

??? question "Q9. What is a graph attention network (GAT)?"

    It **learns how much each neighbour matters** instead of using fixed weights.

    **The distinction from GCN:** it is graph convolution with **one change: where the neighbour weights come from**.

    **h_i' = σ( Σ_j c_ij W h_j )**

    - **GCN:** c_ij comes from **degrees**, c_ij = 1/√(d̃_i d̃_j).
    - **GAT:** c_ij = α_ij comes from a **small learned function of the two nodes' features**.

    **Symbols:** h_i = node features, N(i) = neighbours of i **including itself**, W = shared weight matrix, z = W h, a = learned scoring vector, ‖ = concatenation, e_ij = raw score, α_ij = attention weight, d̃ = degree with self-loop, σ = activation (left out in the numbers), LeakyReLU = ReLU with a small slope for negative inputs.

    1. **Score:** e_ij = LeakyReLU( aᵀ [W h_i ‖ W h_j] )
    2. **Normalize:** α_ij = exp(e_ij) / Σ_k exp(e_ik), k over N(i)
    3. **Combine:** h_i' = σ( Σ_j α_ij W h_j )

    **What is learned:** only **W** and **a**. With 2 inputs and 1 output: W = [1, 1] (shape [1, 2]), a = (0.5, 1), one number for "me" and one for "the neighbour". Neither shape depends on the graph. **α is not stored; it is calculated.**

    **At inference, for node i:**

    | Node | h | z = W h | e = 0.5 z_i + 1 z_j | α = softmax(e) |
    |---|---|---|---|---|
    | i (itself) | (1, 0) | 1 | 1.5 | 0.045 |
    | neighbour A | (0, 1) | 1 | 1.5 | 0.045 |
    | neighbour B | (2, 2) | 4 | 4.5 | 0.91 |

    h_i' = 0.045×1 + 0.045×1 + 0.91×4 ≈ **3.73**

    **A new node never seen in training:** features (1, 0), one neighbour (1, 1), so z = 1 and 2. **Same W and a:** scores 1.5 and 2.5, α = 0.27 and 0.73, output **1.73**. The same scoring rule runs on every edge, and softmax handles any number of neighbours.

    **Training:** if paying more attention to B-like neighbours reduces the loss, gradient descent adjusts a and W so they score higher.

    **Multi-head:** K independent attentions; **concatenate** in hidden layers, **average** in the last.

    **Traps:** weights sum to 1, so like a mean they lose the neighbour count. A high weight is not proof that a neighbour caused the prediction.

    **Discussion: is LLM attention a GNN on a fully connected graph?**
    **Yes.** Self-attention is a GAT on a **fully connected graph** with self-loops.

    **Symbols:** W_Q, W_K, W_V = query, key, value matrices, d_k = key length.

    | | GAT | Transformer |
    |---|---|---|
    | Score e_ij | LeakyReLU(aᵀ[W h_i ‖ W h_j]) | (W_Q h_i)ᵀ(W_K h_j) / √d_k |
    | Message | W h_j | W_V h_j |
    | Neighbours | graph edges | all tokens |
    | Update | Σ_j α_ij × message | same |

    - α_ij is not α_ji: A is symmetric but attention is directed.
    - The pair function is learned through W_Q and W_K and computed fresh for every input.
    - GPT uses a causal mask, so A_ij = 1 only if j ≤ i.
    - The all-ones graph carries **no word order**, hence positional encodings.
    - Cost grows as n² tokens; a sparse GAT grows with the number of edges.

    **Discussion: does GAT attention work between unlabelled nodes?**
    **Yes.** It needs only **features**, W, a and the other neighbours for the softmax. No labels, and no attention labels.

    It is learned **indirectly**: compute α and update vectors, predict the labelled nodes, measure the loss, backpropagate.

    | Edge | Is α computed? |
    |---|---|
    | labelled ↔ labelled | yes |
    | labelled ↔ unlabelled | yes, unlabelled features help the prediction |
    | unlabelled ↔ unlabelled | yes, it can affect a labelled node in a deeper layer |
    | brand-new nodes | yes, with frozen W and a |

    **Cautions:** α_ij exists only on edges and self-loops. It is **not** the probability that two nodes share a class or that the link is fraud. For pair predictions, train an edge head (Q22).

??? question "Q10. What does GATv2 fix?"

    **Symbols:** h_i = node asking, h_j = neighbour, W, a, e_ij as above.

    | | Score |
    |---|---|
    | GAT | e_ij = LeakyReLU( aᵀ [W h_i ‖ W h_j] ) |
    | GATv2 | e_ij = aᵀ LeakyReLU( W [h_i ‖ h_j] ) |

    In GAT the inside splits into (part from i) + (part from j). LeakyReLU only increases, so the neighbour with the biggest "j part" **always ranks first, whoever asks**: **static attention**. GATv2 puts the non-linearity **between** W and a so i and j interact: **dynamic attention**.

    **Example, "prefer neighbours like me":** W builds h_j − h_i and h_i − h_j, a = (−1, −1), slope 0.2, so e_ij = −0.8 |h_i − h_j|. Neighbours B = 1, C = 5:

    | Asking node | Score B | Score C | Prefers |
    |---|---|---|---|
    | 1 | 0 | −3.2 | **B** |
    | 5 | −3.2 | 0 | **C** |

    ```python
    from torch_geometric.nn import GATv2Conv
    conv = GATv2Conv(16, 32, heads=4)   # output width 128
    ```

    **One line:** "In GAT the neighbour ranking is the same for every query node; GATv2 lets it depend on the query."

??? question "Q11. What is a graph isomorphism network (GIN)?"

    A GNN built to **tell neighbourhoods apart** as well as message passing can. Two graphs are isomorphic if they are the same graph renumbered.

    **Symbols:** ε = small number (learned or fixed), MLP = multi-layer perceptron.

    **h_i' = MLP( (1 + ε) h_i + Σ_j h_j )**

    Sum keeps the neighbour count, (1 + ε) separates the node from its neighbours, the MLP turns different sums into different outputs.

    | Neighbours | Mean | Max | **Sum** |
    |---|---|---|---|
    | {1} | 1 | 1 | **1** |
    | {1, 1, 1} | 1 | 1 | **3** |

    No degree weights and no attention. **Traps:** large degrees give large sums (use batch normalization); more power doesn't guarantee accuracy; still limited by the WL test (Q19).

    ```python
    from torch_geometric.nn import GINConv
    mlp = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, 32))
    conv = GINConv(mlp, train_eps=True)    # nn is torch.nn
    ```

??? question "Q12. Sum, mean or max?"

    **Symbols:** {…} = multiset (repeats count, order doesn't).

    | Aggregator | Question it answers | Loses |
    |---|---|---|
    | Sum | how much in total? | mixes up count and size |
    | Mean | typical neighbour? | the count |
    | Max | any extreme neighbour? | count and the rest |

    | Neighbourhoods | Sum | Mean | Max |
    |---|---|---|---|
    | {1} vs {1, 1, 1} | **differ** | same | same |
    | {2, 4} vs {3, 3} | same | same | **differ** |
    | {1, 1} vs {2} | same | **differ** | **differ** |

    No single one captures everything, so PNA uses several.

    **Fraud:** 49 senders of risk 0.1 and one of 0.9: sum 5.8, mean 0.116 (looks harmless), max 0.9.

    **GIN's claim:** with suitable feature transforms sum can give every multiset a different result; a plain sum of raw numbers can't (second row).

??? question "Q13. Spectral versus spatial GNNs?"

    **Spatial:** collect messages from neighbours. **Spectral:** split the graph signal into smooth and rough parts and scale each.

    **Symbols:** **L = I − D^(-1/2) A D^(-1/2)** (normalized Laplacian), x = one number per node, λ_k, u_k = eigenvalues and eigenvectors, U = eigenvectors as columns, Λ = diagonal eigenvalues, g(λ) = filter.

    L = U Λ Uᵀ, and filtering is **y = U g(Λ) Uᵀ x**: split into patterns, scale, put back. A Fourier transform for graphs.

    Path 1 — 2 — 3 (before scaling to length 1):

    | λ | Pattern | Meaning |
    |---|---|---|
    | 0 | (1, √2, 1) | smooth |
    | 1 | (1, 0, −1) | changes across the graph |
    | 2 | (1, −√2, 1) | rough |

    With g(λ) = 1 − λ: U (I − Λ) Uᵀ x = D^(-1/2) A D^(-1/2) x, just neighbour aggregation. Add self-loops and you get GCN.

    | | Spectral | Spatial |
    |---|---|---|
    | Eigenvectors | yes (early) | no |
    | New graphs | filters don't transfer easily | natural |
    | Examples | spectral CNN (convolutional neural network), ChebNet | GraphSAGE, GAT |

??? question "Q14. Why is GCN called a low-pass filter?"

    It keeps slow variation across the graph and damps fast variation.

    **Symbols:** S = D̃^(-1/2) Ã D̃^(-1/2), μ = an eigenvalue of S (factor per application).

    Path 1 — 2 — 3 with self-loops (S alone):

    | Pattern | μ | After 1 layer | After 5 |
    |---|---|---|---|
    | smooth | 1 | 100% | **100%** |
    | middle | 0.5 | 50% | 3% |
    | rough | −0.17 | 17% (sign flipped) | about 0.01% |

    With homophily, smoothing removes noise. In fraud, a fraudster linked to genuine accounts is a **sharp difference**, and it gets washed out.

    **Remedies:** separate self features; use h_i − h_j (high-pass); mix filters, as in FAGCN (frequency adaptive GCN).

??? question "Q15. Several node or edge types?"

    A **heterogeneous graph** has several kinds. Key idea: **separate weights per relation**.

    **Symbols:** R = relation types, N_r(i) = neighbours through relation r, W_r = weights for r, W_0 = self weights.

    **R-GCN:** h_i' = σ( W_0 h_i + Σ_r Σ_j (1/|N_r(i)|) W_r h_j )

    | Relation | Summary | Weight | Contribution |
    |---|---|---|---|
    | uses device | 4 | 2 | 8 |
    | pays merchant | 10 | 0.1 | 1 |
    | self | 1 | 1 | 1 |

    h_i' = **10**: sharing a risky device matters more than paying a popular merchant.

    **Others:** HAN (heterogeneous graph attention network, attention over paths like account → device → account); HGT (heterogeneous graph transformer, type-dependent attention).

    **Traps:** many relations mean many parameters (R-GCN can share basis matrices); add reverse relations or some types receive nothing. In PyG: `HeteroData` with `to_hetero`.


## C. Depth and expressivity

??? question "Q16. What is over-smoothing?"

    With many layers node vectors become almost identical.

    **Symbols:** E_D = Dirichlet energy, how different connected nodes are.

    Path 1 — 2 — 3, plain average of self and neighbours:

    | Layer | Node 1 | Node 2 | Node 3 | Spread |
    |---|---|---|---|---|
    | 0 | 1 | 2 | 9 | 8 |
    | 1 | 1.5 | 4 | 5.5 | 4 |
    | 2 | 2.75 | 3.67 | 4.75 | 2 |
    | 3 | 3.21 | 3.72 | 4.21 | 1 |

    The spread halves every layer. (With GCN scaling, vectors line up in proportion to √degree.)

    **Detect:** E_D = Σ ‖h_i − h_j‖² over edges; a fall towards zero is a warning. Compare 2, 4, 8 layers.

    | Problem | What goes wrong |
    |---|---|
    | Over-smoothing | nodes become alike |
    | Over-squashing | far information is compressed |
    | Overfitting | good on train, poor on new data |
    | Vanishing gradients | early layers barely learn |

    **Discussion: is E_D the absolute difference summed over all pairs?**
    **Close, but it is the squared difference**, and only over **connected pairs**.

    **E_D = Σ over edges (i, j) of ‖h_i − h_j‖²**, where ‖h_i − h_j‖² = Σ_k (h_ik − h_jk)².

    | Layer | Values | Calculation | E_D |
    |---|---|---|---|
    | 0 | 1, 2, 9 | 1² + 7² | **50** |
    | 1 | 1.5, 4, 5.5 | 2.5² + 1.5² | **8.5** |
    | 2 | 2.75, 3.67, 4.75 | 0.92² + 1.08² | **2.0** |
    | 3 | 3.21, 3.72, 4.21 | 0.51² + 0.49² | **0.5** |

    GCN variant: divide each vector by √(1 + d_i), take ½ the sum over both directions of each edge. **Trap:** E_D also falls if all vectors shrink, so compare to Σ ‖h_i‖².

??? question "Q17. What is over-squashing?"

    Information from many distant nodes is compressed into one fixed-size vector.

    **Symbols:** k = new neighbours per node, d = vector length, x_s = features of a distant source node.

    The receptive field grows like k^L but the vector stays length d. With k = 10 and d = 64: 10 nodes at L = 1, 1,000 at L = 3, 100,000 at L = 5.

    **Bottleneck:** (1,000 accounts) — A — B — (1,000 accounts): everything passes through one link.

    **Measure:** ‖∂h_i^(L)/∂x_s‖; near zero means the signal doesn't arrive.

    | | Over-smoothing | Over-squashing |
    |---|---|---|
    | Symptom | nodes look alike | far information lost |
    | Cause | repeated averaging | too much through a narrow path |

    **Fixes:** rewiring (curvature finds bottlenecks), a virtual node, graph transformers; wider vectors help only a little. **Fraud:** a laundering chain through a busy intermediary can be drowned out.

??? question "Q18. How do you go deeper without over-smoothing?"

    | Method | Idea |
    |---|---|
    | Residual connection | h^(l+1) = h^(l) + F(h^(l)), F = one layer |
    | Jumping knowledge | final vector uses all layers |
    | APPNP | keeps mixing the original back in |
    | DropEdge | randomly removes edges in training |
    | PairNorm | stops vectors collapsing |

    APPNP (approximate personalized propagation of neural predictions): **H^(k+1) = (1 − α) S H^(k) + α H^(0)**, where S = normalized adjacency, α = fraction of the original kept, H^(0) comes from an MLP, so learning and spreading are separated.

    Path 1 — 2 — 3, S = plain average, α = 0.5:

    | Step | Node 1 | Node 2 | Node 3 |
    |---|---|---|---|
    | 0 | 1 | 2 | 9 |
    | 1 | 1.25 | 3 | 7.25 |
    | 2 | 1.56 | 2.92 | 7.06 |

    Nodes settle on different values.

    ```python
    from torch_geometric.nn import APPNP
    prop = APPNP(K=10, alpha=0.1)   # K = number of steps
    ```

    **Trap:** depth helps only if the task needs distant information.

??? question "Q19. What is the Weisfeiler-Lehman (WL) test?"

    It checks whether two graphs might be the same by repeatedly relabelling nodes (1-dimensional version).

    **Symbols:** c_i = label of node i, t = round, {{…}} = multiset, HASH = gives each distinct input a new label.

    **c_i^(t+1) = HASH( c_i^(t), {{ c_j^(t) : j in N(i) }} )**. Stop when the grouping stops changing; different label counts mean different graphs.

    All nodes start as a:

    | Graph | Neighbour labels, round 1 | Count |
    |---|---|---|
    | Path 1—2—3—4 | ends {a}, middles {a, a} | 2 of x, 2 of y |
    | Star with 3 leaves | leaves {a}, centre {a, a, a} | 3 of x, 1 of z |

    Not isomorphic. **GNN link:** label = node vector, neighbour labels = aggregation, HASH = update. A message-passing GNN is at most as powerful; GIN can match it. **Trap:** identical counts don't prove graphs are the same.

??? question "Q20. Two graphs a standard GNN cannot separate?"

    **Two triangles** versus **one six-node cycle**: 6 nodes, 6 edges, every node has 2 neighbours. Start all at 1; update = own + sum of neighbours.

    | Layer | Two triangles | Six-cycle |
    |---|---|---|
    | 0 | 1 | 1 |
    | 1 | 3 | 3 |
    | 2 | 9 | 9 |

    A node never learns that its two neighbours are connected to each other.

    | Fix | Effect |
    |---|---|
    | Triangle counts as features | 1 versus 0 |
    | Structural encodings (random-walk return probability) | a 3-step walk returns only in a triangle |
    | Subgraph GNNs | process each neighbourhood as its own graph |
    | Higher-order GNNs | messages between node groups |
    | Random node features | breaks symmetry, results vary |

    **Fraud:** A → B → C → A is a warning sign, so add cycle or triangle counts.


## D. Tasks and training

??? question "Q21. The three main tasks?"

    **Symbols:** h_G = whole-graph vector, ŷ = prediction, σ = sigmoid.

    | Task | Prediction for | Head | Fraud example |
    |---|---|---|---|
    | Node | one node | σ(Wh_i) | mule account? |
    | Edge | a pair | σ(h_iᵀh_j) | suspicious payment? |
    | Graph | a graph | σ(Wh_G), h_G = Σ h_i | fraud ring? |

    Same backbone; only head and labels change. h_i = (1, 2), h_j = (2, −1): dot product 0, score 0.5 (undecided).

    **Traps:** node: random splits leak through neighbours and time. Edge: need negative pairs, and remove the target edge from message passing. Graph: split by whole graph. **Edge classification** ("is this existing payment fraud?", use amount) differs from **link prediction** ("should this link exist?").

??? question "Q22. How do you score an edge?"

    Get node vectors from the GNN, then feed the two endpoints into a scorer.

    **Symbols:** x_ij = edge features, s_ij = raw score, R = learned matrix.

    | Scorer | Formula | Direction aware? | Edge features? |
    |---|---|---|---|
    | Dot | h_iᵀh_j | no | no |
    | Bilinear | h_iᵀRh_j | if R not symmetric | no |
    | MLP | MLP([h_i ‖ h_j ‖ x_ij]) | **yes** | **yes** |

    **Loss:** −Σ log σ(s_pos) − Σ log(1 − σ(s_neg)), positives = real edges, negatives = sampled non-edges.

    ```python
    def score(h, edge_index, edge_attr, mlp):
        src = h[edge_index[0]]
        dst = h[edge_index[1]]
        z = torch.cat([src, dst, edge_attr], dim=1)
        return mlp(z).squeeze(1)    # one score per edge
    ```

    **Traps:** leakage from the target edge; random negatives are too easy, so add hard ones (two hops apart).

    **Discussion: how does the MLP compute, is it trained, and why is it direction aware?**
    An MLP is a small ordinary network: it takes both node vectors and edge features joined into one list z and returns one score.

    u = ReLU(W₁z), s = w₂·u. Take h_i = 1, h_j = 3, x = 2, W₁ rows (1, 0, 0.5) and (0, 1, 0), w₂ = (−1, 1):

    | Direction | z | u | s | σ(s) |
    |---|---|---|---|---|
    | i → j | (1, 3, 2) | (2, 3) | **1** | **0.73** |
    | j → i | (3, 1, 2) | (4, 1) | **−3** | **0.05** |

    **Direction aware** because position in z matters: the sender slot meets different weights from the receiver slot. A dot product can't (1×3 = 3×1). The MLP *can* learn direction but isn't forced to.

    **Training:** W₁ and w₂ start random and train **together with the GNN**: GNN computes vectors, MLP scores labelled edges, loss, backpropagation updates both. At inference all weights are frozen.

??? question "Q23. Transductive versus inductive?"

    The difference is **what the model sees during training**.

    | | Transductive | Inductive |
    |---|---|---|
    | Test nodes in training graph | yes, without labels | no |
    | New node later | often retrain | just run the model |
    | Example | node2vec | GraphSAGE on new accounts |

    Account D opens in February: a lookup-table embedding has no row for D; GraphSAGE stored a **rule**, so it computes D from its features and neighbours. **GCN can be run either way**, since weights act on features.

    **Fraud split:** train on edges up to March, validate on April adding edges as they arrive, test on May likewise. **Trap:** transductive setups let training see future connections.

??? question "Q24. Training on a graph too big for memory?"

    **Seed nodes** = nodes whose loss is computed in a batch.

    | Method | One batch is | Weak point |
    |---|---|---|
    | Neighbour sampling | seeds plus sampled neighbours | grows with each layer |
    | Cluster-GCN | a few clusters | edges to unchosen clusters dropped |
    | GraphSAINT | a sampled subgraph | needs bias corrections |
    | SGC or SIGN | precomputed neighbour features | less flexible |

    SGC = simple graph convolution, SIGN = scalable inception graph neural network.

    **Sampling steps:** pick 1,024 seeds; sample up to 10 neighbours each; then up to 5 of those; load only these features to the GPU (graphics processing unit); run 2 layers; loss on seeds only.

    **Precompute (SGC):** compute SX and S²X once, train an ordinary model on [X, SX, S²X].

    **Inference:** compute embeddings layer by layer for all nodes with all neighbours.

??? question "Q25. What is neighbour explosion?"

    Nodes needed for one prediction grow roughly exponentially with layers. With k = 50: 50, 2,500, 125,000 at L = 1, 2, 3. One hub can pull in much of the graph.

    With sampling, at most 1 + s₁ + s₁s₂ + … per seed (s_l = sample size at hop l):

    | Fan-out | Per seed | Batch of 1,024 |
    |---|---|---|
    | [10, 5] | 61 | up to 62,464 |
    | [25, 10] | 276 | up to 282,624 |

    Smaller fan-out is faster but noisier and may miss a suspicious link. **Remedies:** fixed fan-out, fewer layers, sample by recency or importance, precompute.

    **Discussion: fan-in and fan-out in a payment graph**

    | | Meaning | Fraud pattern |
    |---|---|---|
    | **Fan-in** | many send into one (high in-degree) | collector or mule |
    | **Fan-out** | one sends to many (high out-degree) | stolen money dispersed |

    ```
    Fan-in              Fan-out
    A ─┐                  ┌─→ D
    B ─┼─→ M              M ─┼─→ E
    C ─┘                  └─→ F
    ```

    Fan-in followed quickly by fan-out is a classic mule signature, but shops have high fan-in and payroll high fan-out. In sampling, "fan-out" means sample sizes per hop. In weight initialization, fan-in and fan-out are a layer's inputs and outputs.

??? question "Q26. One vector for a whole graph?"

    A **readout** (global pooling). β_i = attention weight.

    | Readout | Formula | Keeps |
    |---|---|---|
    | Sum | Σ h_i | size and totals |
    | Mean | (1/&#124;V&#124;) Σ h_i | proportions |
    | Max | per-feature largest | extremes |
    | Attention | Σ β_i h_i | what the model finds important |

    Vectors (1,0), (3,2), (2,7): sum (6,9), mean (2,3), max (3,7), which is not any single node.

    ```python
    from torch_geometric.nn import global_add_pool, global_mean_pool, global_max_pool
    h_G = torch.cat([global_add_pool(x, batch), global_max_pool(x, batch)], dim=1)
    ```

    `batch` records each node's graph. **Hierarchical pooling:** `TopKPooling`, DiffPool (differentiable pooling). **Fraud:** sum captures ring volume, max one very risky member.


## E. Imbalance and fraud

??? question "Q27. Why is class imbalance harder on graphs?"

    It hits **twice**: in the loss and in the message passing.

    **1. Few labelled frauds:** the loss is dominated by genuine nodes.

    **2. Neighbours wash out the signal:** fraud node value 1, nine genuine neighbours of 0, mean including itself: (1 + 9×0)/10 = **0.1**. 90% lost in one layer, and genuine neighbours pick up some fraud signal.

    **3. Topology imbalance:** a labelled node central in its class spreads a clean signal; one near the boundary spreads a confusing one.

    **4. Balancing is not simple:** a SMOTE node has no edges (Q31).

    | Level | Method |
    |---|---|
    | Loss | class weights, focal loss |
    | Sampling | balanced seeds, careful neighbour choice |
    | Architecture | separate self and neighbour features |
    | Graph | synthesize nodes and edges |

    **One line:** "A minority node is also outvoted by its neighbours, so reweighting the loss alone isn't enough."

??? question "Q28. What is homophily, and why care?"

    **Homophily:** connected nodes tend to share a class; opposite is **heterophily**.

    **h = (edges joining same-class nodes) / |E|**; h_fraud = (fraud neighbours of fraud nodes) / (all neighbours of fraud nodes).

    | Edge type | Count |
    |---|---|
    | genuine — genuine | 970 |
    | fraud — genuine | 27 |
    | fraud — fraud | 3 |

    Overall h = **0.97**, but h_fraud = 6/33 ≈ **0.18**: most neighbours of fraud are genuine.

    High homophily: averaging helps. Low: it hurts. Measure **per class** with **training labels only**; if low, keep self features separate; compare with an MLP. **Trap:** low homophily doesn't mean a useless graph.

    **Discussion: "imbalanced sets like NPCI have high homophily but are still useless"**
    **Overall** homophily is useless there, but the graph need not be.

    Random connections with fraud rate π give **h = π² + (1 − π)²** ≈ **0.998** at π = 0.001, with zero information.

    Look at **lift = h_fraud / π**:

    | h_fraud | π | Lift | Reading |
    |---|---|---|---|
    | 0.001 | 0.001 | 1× | no better than random |
    | 0.18 | 0.001 | **180×** | very informative |

    A plain GCN may still dilute it, so: separate self and neighbour features, use max or attention, add the count of known-fraud neighbours (**only labels available at that time**).

    **Interview line:** "With heavy imbalance, overall homophily is inflated by the majority class, so I report per-class homophily against the base rate."

??? question "Q29. What do you do under heterophily?"

    Stop assuming "my neighbours are like me". **Symbols:** n_i = 1-hop summary, m_i = 2-hop summary.

    | Idea | How | Model |
    |---|---|---|
    | Keep self separate | [h_i ‖ n_i] | GraphSAGE, H2GCN |
    | Two hops | [h_i ‖ n_i ‖ m_i] | H2GCN, MixHop |
    | Differences | h_i − h_j | high-pass filters |
    | Negative weights | α_ij from −1 to 1 | FAGCN, GPR-GNN (generalized PageRank) |
    | Filter neighbours | drop unlike ones | CARE-GNN |

    **2 hops:** mule A — victim — mule B: A's direct neighbour is genuine, its 2-hop neighbour is a mule. **Differences:** value 1 among 0s: neighbour mean 0 looks normal, own − mean = 1 stands out.

    **Order:** MLP baseline, GraphSAGE, differences and 2-hop, specialized models. **Trap:** use several seeds; a tuned simple GNN often matches specialized ones.

??? question "Q30. Which imbalance methods are specific to graphs?"

    They change which nodes and edges the model learns from, not just the loss.

    | Method | Idea | Fixes |
    |---|---|---|
    | GraphSMOTE | synthetic minority nodes and edges | too few minority nodes |
    | PC-GNN (pick and choose) | balanced node sampling, useful neighbours | majority domination |
    | CARE-GNN (camouflage-resistant) | drop dissimilar neighbours | camouflage |
    | ReNode | reweight labelled nodes by position | topology imbalance |

    **GraphSMOTE:** embed with a GNN; h_new = h_i + δ(h_j − h_i), δ random in [0, 1]; an edge predictor connects it; train the classifier.
    **PC-GNN:** samples rare and sparsely connected nodes more often; a distance function chooses neighbours.
    **CARE-GNN:** keeps the most similar fraction of neighbours; reinforcement learning tunes the fraction per relation.
    **ReNode:** lower weight near class boundaries.

    Try weighted loss, balanced seeds and separate self weights first; judge on **precision-recall** at the real fraud rate.

    **Discussion: how does PC-GNN pick neighbours?**
    It keeps neighbours whose **predicted fraud probability is close** to the centre node's.

    **Symbols:** v = centre, u = candidate, U = learned weight row, p_v = σ(U h_v), D(v,u) = |p_v − p_u|.

    1. A small classifier, trained on labelled nodes alongside the GNN, scores every node.
    2. Sort real neighbours by D and keep the closest, per relation.
    3. **Training only:** a known-fraud v can borrow other **labelled fraud** nodes with small D, even with no edge.

    Centre fraud, p_v = 0.8:

    | Node | Connected? | p_u | D | Kept? |
    |---|---|---|---|---|
    | a | yes | 0.7 | 0.1 | yes |
    | b | yes | 0.6 | 0.2 | yes |
    | c | yes | 0.1 | 0.7 | no |
    | d | yes | 0.05 | 0.75 | no |
    | e (known fraud) | **no** | 0.82 | 0.02 | **added** |

    At test time there is no borrowing. A wrong p drops useful neighbours, and similarity filtering can remove informative unlike ones (a mule's victims).

    **Discussion: leakage in PC-GNN**
    Borrowing uses **labels to build the graph**. Safe only if borrowed frauds are from the **training set**, only **training** centres borrow, and test-time filtering uses **predicted** p.

    | Mistake | Why it leaks |
    |---|---|
    | Borrowing validation or test frauds | their labels shape the graph |
    | Using v's true label at test | it is the answer |
    | Training the small classifier on all labels | p encodes test labels |
    | Borrowing frauds confirmed later | uses the future |

    **Payments:** labels arrive late. A 1 March transaction may be confirmed on 20 March; on 5 March that label did not exist. Filter by **label confirmation time**.

    Side effect (not leakage): training fraud nodes get easy fraud neighbours that test nodes won't, a **train-test mismatch**. If removing the borrowing drops validation sharply, investigate.

??? question "Q31. Why is plain SMOTE not enough on a graph?"

    SMOTE (synthetic minority oversampling technique) makes features but **no edges**.

    **x_new = x_i + δ(x_j − x_i)**. i = (2, 10), j = (4, 20), δ = 0.5 gives **(3, 15)**.

    ```
    real fraud:       B ── i ── C      (has a neighbourhood)
    synthetic fraud:        new         (isolated)
    ```

    The new node gets nothing from aggregation, the model may learn "isolated = fraud", and it sends no messages. Copying the parent's edges is arbitrary, repeats structure and inflates degrees.

    **GraphSMOTE:** interpolate in **embedding space**, train an edge predictor e_new,u = σ(h_newᵀ S h_u) (S learned), connect where high. **Trap:** generate only from training frauds; never put synthetic nodes in validation or test.


## F. Practical and code

??? question "Q32. Weighted loss for node classification."

    **Symbols:** z_i = logit, p_i = σ(z_i), y_i = label, w = fraud weight.

    **L = −mean[ w y_i ln p_i + (1 − y_i) ln(1 − p_i) ]**, commonly w = genuine / fraud.

    ```python
    out = model(data.x, data.edge_index).squeeze(1)    # one logit per node

    y_train = data.y[data.train_mask].float()
    pos = y_train.sum()
    neg = len(y_train) - pos

    loss_fn = torch.nn.BCEWithLogitsLoss(pos_weight=neg / pos)
    loss = loss_fn(out[data.train_mask], y_train)
    loss.backward()
    ```

    BCE = binary cross-entropy; `squeeze(1)` turns [N, 1] into [N].

    990 genuine and 10 fraud gives w = 99, equal total weight. All nodes pass messages; only training nodes enter the loss. Compute w from training labels, pass logits, and if 99 is unstable try √(neg/pos) ≈ 10.

    **Calibration:** logit_true ≈ z − ln w. With w = 99 and p = 0.5, corrected ≈ 1%. Verify on a calibration set.

??? question "Q33. GCN step from scratch, without vectorisation."

    **h_i' = Σ_j x_j / √(d_i d_j)**, over neighbours and itself.

    **Symbols:** X = [N, F] feature matrix (N nodes, F features), H = output, d_i = degree with self-loop.

    ```python
    import math

    def gcn_step(X, edges):
        N = len(X)       # number of nodes (rows of X)
        F = len(X[0])    # features per node (columns of X)

        # every node is its own neighbour (self-loop)
        neighbours = []
        for i in range(N):
            neighbours.append([i])

        for u, v in edges:
            neighbours[u].append(v)
            neighbours[v].append(u)

        H = []
        for i in range(N):
            h = [0] * F
            for j in neighbours[i]:
                di = len(neighbours[i])
                dj = len(neighbours[j])
                for f in range(F):
                    h[f] = h[f] + X[j][f] / math.sqrt(di * dj)
            H.append(h)
        return H

    X = [[1], [2], [3]]          # shape [3, 1]
    edges = [[0, 1], [1, 2]]     # path 0 - 1 - 2, each edge listed once
    print(gcn_step(X, edges))    # about [[1.32], [2.3], [2.32]]
    ```

    Results go into a new list so all nodes use old values. Time O(N + E). A real layer also multiplies by W and applies an activation. **GraphSAGE mean follow-up:** exclude i, average neighbours, then w_self × h_i + w_neigh × mean.

    **Discussion: what is the neighbours list, and what is len(X)?**
    `neighbours.append([i])` gives each node its own list starting with **itself**. We store node **numbers**, not values.

    | Step | neighbours |
    |---|---|
    | i = 0, 1, 2 | [[0], [1], [2]] |
    | edge (0, 1) | [[0, 1], [1, 0], [2]] |
    | edge (1, 2) | [[0, 1], [1, 0, 2], [2, 1]] |

    The number looks up both the value X[j] and the degree len(neighbours[j]).

    `len(X)` counts **rows**, so it is the number of nodes N; `len(X[0])` is features per node F. Every node needs a row, even one with no edges.

    **Discussion: if edges are already undirected, is one append enough?**
    **Yes, using the v line:**

    ```python
    for u, v in edges:
        neighbours[v].append(u)    # v receives from u
    ```


    | Edge list | Meaning | Code |
    |---|---|---|
    | each undirected edge once | undirected | append both ways |
    | both directions listed | undirected | append u to neighbours[v] only |
    | one direction | directed | append u to neighbours[v] only |

    If both directions are listed and you append both ways, `[[0,1],[1,0]]` gives neighbours[0] = [0, 1, 1]: node 1 counted twice. For directed graphs the degree then means in-degree plus self-loop. In PyG, `data.is_undirected()` tells you which case you have. Saying your assumption aloud scores well in an interview.

??? question "Q34. What does `edge_index` look like?"

    Shape **[2, E]**: row 0 sources, row 1 targets, one column per edge.

    ```python
    edge_index = torch.tensor([[0, 1, 1, 2],     # sources
                               [1, 0, 2, 1]])    # targets: path 0 - 1 - 2
    ```

    ```python
    pairs = [[0, 1], [1, 2]]
    edge_index = torch.tensor(pairs).t().contiguous()   # [E, 2] -> [2, E]
    from torch_geometric.utils import to_undirected
    edge_index = to_undirected(edge_index)              # E goes from 2 to 4
    ```

    Type `torch.long`; indices 0 to N − 1; map raw account IDs first; `edge_attr` is [E, features] in the same order.

    **Traps:** passing [E, 2]; `to_undirected` erases who-paid-whom; pass `edge_attr` to it too.

??? question "Q35. Why not store the dense adjacency matrix?"

    It needs N² entries, nearly all zeros. N = 10⁶, E = 10⁷:

    | Format | Calculation | Memory |
    |---|---|---|
    | Dense floats | 10¹² × 4 bytes | **4 TB** |
    | `edge_index` | 2 × 10⁷ × 8 bytes | **160 MB** |

    **Formats:** COO (coordinate list, `edge_index`) for building; CSR (compressed sparse row) for fast "neighbours of i".

    Path 0 — 1 — 2: `col = [1, 0, 2, 1]`, `rowptr = [0, 1, 3, 4]`; node 1's neighbours are `col[1:3]` = [0, 2].

    Dense is fine for small molecules. **Trap:** features and embeddings often use more memory (10⁶ × 128 floats = 512 MB per layer).

??? question "Q36. Two-layer GCN in PyG."

    ```python
    import torch
    import torch.nn.functional as F
    from torch_geometric.nn import GCNConv

    class GCN(torch.nn.Module):
        def __init__(self, num_features, hidden, num_classes):
            super().__init__()
            self.conv1 = GCNConv(num_features, hidden)
            self.conv2 = GCNConv(hidden, num_classes)

        def forward(self, x, edge_index):
            x = self.conv1(x, edge_index)     # [N, hidden]
            x = F.relu(x)
            x = F.dropout(x, p=0.5, training=self.training)
            return self.conv2(x, edge_index)  # [N, num_classes]

    X = torch.randn(3, 4)
    edge_index = torch.tensor([[0, 1, 1, 2], [1, 0, 2, 1]])
    model = GCN(num_features=4, hidden=8, num_classes=2)
    print(model(X, edge_index).shape)    # torch.Size([3, 2])
    ```

    (`F` in code is PyTorch's functions module.)

    | Line | Reason |
    |---|---|
    | `super().__init__()` | registers layers |
    | `relu` between layers | otherwise two layers collapse to one linear step |
    | `training=self.training` | dropout off in eval |
    | no final activation | loss expects raw scores |

    Parameters: conv1 4×8+8 = 40, conv2 8×2+2 = 18. **Trap:** `GCNConv` adds self-loops and normalizes by default.

??? question "Q37. In a `NeighborLoader` mini-batch, where do you compute the loss?"

    **Only on the seed nodes**, which come **first** in the batch.

    ```python
    from torch_geometric.loader import NeighborLoader

    loader = NeighborLoader(data, num_neighbors=[10, 5], batch_size=1024,
                            input_nodes=data.train_mask, shuffle=True)

    for batch in loader:
        optimizer.zero_grad()
        out = model(batch.x, batch.edge_index)
        out = out[:batch.batch_size]          # seeds only
        y = batch.y[:batch.batch_size]
        loss = F.cross_entropy(out, y)
        loss.backward()
        optimizer.step()
    ```

    ```
    batch nodes:  [ seeds | hop-1 neighbours | hop-2 neighbours ]
                    ^ loss     context only
    ```

    Other nodes have **incomplete** neighbourhoods and may belong to validation or test. `batch.batch_size` = number of seeds, `batch.n_id` = original IDs, `batch.edge_index` uses local indices. Save predictions with `preds[batch.n_id[:batch.batch_size]] = out`. Use one `num_neighbors` entry per layer.

    **What is in a batch.** If `batch_size` is 1,000, those 1,000 are seeds. Their sampled neighbours are loaded **in addition**, but only the 1,000 enter the loss.

    | `num_neighbors` | Loaded at most | In loss |
    |---|---|---|
    | `[10]` | 11,000 | 1,000 |
    | `[10, 5]` | 61,000 | 1,000 |

    - Neighbour features flow into seeds, so gradients pass through them into the shared weights.
    - You get **up to** that many, random by default, not the "nearest".
    - Only incoming neighbours (source → target) by default.
    - A neighbour here can be a seed in another batch.

    **Discussion: what does NeighborLoader do?**
    It cuts a big graph into mini-batches of target nodes plus sampled neighbours: PyG's `DataLoader` for one large graph. Plain row batching would cut the edges.

    `num_neighbors=[2, 1]`, seed 0 linked to 1 to 5: hop 1 picks 1 and 4; hop 2 picks 7 (for 1) and 9 (for 4). Batch = [0, 1, 4, 7, 9], so `n_id` shows local node 2 is original node 4. Needs `pyg-lib` or `torch-sparse`.

    **Discussion: doesn't cutting the graph hurt fidelity?**
    **Yes, somewhat.** Each batch is an approximation. With k = 1,000 neighbours, 1 fraud and s = 10 samples, the fraud neighbour is picked with probability s/k = **1%**.

    | Affected | Effect |
    |---|---|
    | Mean | right on average, noisy |
    | Sum | true count lost |
    | Max | often misses the rare extreme |
    | GCN degrees | computed on the subgraph |

    **Limit the damage:** bigger samples (especially hop 1), sample recent or important edges, store true degree as a feature (from past data), use all neighbours at inference (`[-1, -1]`), or Cluster-GCN. Different samples each epoch cover more over time. **Check:** compare precision-recall for [5,5], [15,10] and all.

??? question "Q38. Your validation score is suspiciously high. What leakage do you check?"

    **Symbols:** t = time of the transaction scored.

    | Leak | Example | Fix |
    |---|---|---|
    | Future edges | 20 March payments when scoring 5 March | only edges before t |
    | Future features | "total this month" | compute as of t |
    | Labels as features | fraud-neighbour count from test labels | labels known by t |
    | Target edge visible | used while predicting it | remove it |
    | Transductive split | test nodes connected in training | evaluate inductively |
    | Linked entities split | one ring in train and test | split by time or ring |

    **The graph-specific one:** a node's own label can return through a neighbour (A's label feeds B's count, B messages A). Don't let a seed's label reach it.

    **Detect:** strict time split, drop suspect features one at a time, check newest edge < t, compare with live.

    ```python
    assert (data.edge_time[data.train_edge_mask] < cutoff).all()
    ```

    (your own timestamps, mask and cutoff).

??? question "Q39. Your GNN does no better than XGBoost. What next?"

    **1. Baseline ladder** (PR-AUC = area under the precision-recall curve):

    | Model | If just as good |
    |---|---|
    | MLP on features X | GNN isn't using edges |
    | XGBoost on X | the bar for features |
    | XGBoost on X + degree, neighbour averages | edges help, simply |
    | GNN | must beat the row above |

    **2. Check the graph:** h_fraud well above π? Are edges meaningful ("same device" strong, "same city" noisy)? Isolated nodes?
    **3. Fix the model:** separate self features, 2 layers, edge features and reverse direction, handle imbalance.
    **4. Combine:** feed [X ‖ h] (GNN vectors) into XGBoost, using only data available at prediction time.
    **5. Compare fairly:** same splits, tuning effort, several seeds, PR-AUC with spread.

    "If it still doesn't beat XGBoost with graph features, I'd ship XGBoost: cheaper to serve, easier to explain."

??? question "Q40. Loss is falling but every node is predicted genuine. Debug."

    **Why loss can fall anyway:** predicting p ≈ π for everyone already gives a low loss: about 0.0079 at π = 0.001, against 0.69 for p = 0.5.

    1. **Only the threshold?** If fraud gets 0.05 and genuine 0.001, a 0.5 cut-off predicts all genuine but ranking is good. Check PR-AUC first.
    2. **Data and labels:**

    ```python
    print(data.y[data.train_mask].bincount())   # fraud present?
    print(data.edge_index.max(), data.num_nodes)
    print(torch.isnan(data.x).any())
    ```


    3. **Overfit a tiny set:** 10 fraud + 10 genuine, dropout off. If it fails, suspect a bug.
    4. **Features** scaled? Huge amounts swamp everything.
    5. **Imbalance:** `pos_weight` or balanced seeds, then recalibrate.
    6. **Graph:** if an MLP finds fraud and the GNN doesn't, neighbours are washing out the signal.

    **One line:** "I check ranking metrics first, then overfit a tiny balanced set, and only then treat it as imbalance."

**The five to know cold:** 2, 5, 16, 27, 38.
