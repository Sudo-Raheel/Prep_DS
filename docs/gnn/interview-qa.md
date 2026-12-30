# Graph neural networks: interview Q&A

Try each question aloud before reading the answer.


## Common symbols

| Symbol | Meaning |
|---|---|
| G = (V, E) | graph with node set V and edge set E |
| N, M | number of nodes, number of edges |
| A | N × N adjacency matrix (A_ij = 1 if there is an edge between i and j) |
| D | diagonal degree matrix (D_ii = number of neighbours of node i) |
| I | identity matrix |
| X | N × F node feature matrix (F features per node) |
| N(i) | set of neighbours of node i |
| h_i^(l) | embedding (vector) of node i after layer l, with h_i^(0) = the features of i |
| H^(l) | all node embeddings at layer l, stacked |
| W | learned weight matrix |
| σ | non-linear activation, such as ReLU |
| ‖ | concatenation (joining vectors end to end) |


## A. Basics and message passing

??? question "Q1. Why not feed a graph into an ordinary neural network?"

    A graph has no natural node order, and nodes have different numbers of neighbours. A GNN shares the same weights across nodes and aggregates neighbours in a way that ignores their order.

??? question "Q2. What is message passing?"

    Each layer has three steps:

    1. **Message:** each neighbour j sends a vector to node i.
    2. **Aggregate:** combine the messages with sum, mean or max.
    3. **Update:** merge the result with node i's own embedding.

    h_i^(l+1) = UPDATE( h_i^(l), AGG{ MSG(h_i^(l), h_j^(l)) : j in N(i) } )

??? question "Q3. What does a node see after L layers?"

    Everything within L hops (L = number of layers). This is its **receptive field**.

??? question "Q4. Permutation invariance versus equivariance?"

    Let P be a permutation matrix (it reorders the nodes).

    - **Equivariant** (node outputs): f(PX, PAPᵀ) = P f(X, A). Reorder the input and the outputs reorder the same way.
    - **Invariant** (whole-graph output): f(PX, PAPᵀ) = f(X, A). Reordering changes nothing.

??? question "Q5. Write the graph convolutional network (GCN) layer."

    H^(l+1) = σ( D̃^(-1/2) Ã D̃^(-1/2) H^(l) W^(l) )

    Ã = A + I (adds self-loops) and D̃ is the degree matrix of Ã.

??? question "Q6. Why self-loops and why that normalization?"

    Self-loops keep a node's own information. Normalization stops high-degree nodes from producing huge values. Each message from j to i is scaled by 1/√(d̃_i d̃_j), where d̃ is the degree including the self-loop.

??? question "Q7. Compute one GCN step by hand."

    Path graph 1 — 2 — 3, features 1, 2, 3, with W = 1 and no activation. Degrees with self-loops: 2, 3, 2.

    - Node 1: 1/2 × 1 + 1/√6 × 2 = **1.32**
    - Node 2: 1/√6 × 1 + 1/3 × 2 + 1/√6 × 3 = **2.30**
    - Node 3: 1/√6 × 2 + 1/2 × 3 = **2.32**


## B. Architectures

??? question "Q8. What is GraphSAGE (sample and aggregate)?"

    h_i' = σ( W · [ h_i ‖ AGG{ h_j : j in sampled N(i) } ] ), where h_i' is the new embedding.

    It samples a fixed number of neighbours and learns an aggregation **function**, so it works on unseen nodes.

??? question "Q9. What is a graph attention network (GAT)?"

    It is a graph convolution with **one change: where the neighbour weights come from**.

    h_i' = σ( Σ_j c_ij W h_j ), summed over the neighbours j of i, including i itself

    - **GCN:** c_ij comes from **degrees**, c_ij = 1/√(d̃_i d̃_j), where d̃ is the degree with the self-loop.
    - **GAT:** c_ij = α_ij comes from a **small learned function of the two nodes' features**.

    How α_ij is computed:

    1. z = W h (transform features)
    2. e_ij = LeakyReLU( aᵀ [z_i ‖ z_j] ), where a is a learned scoring vector and e_ij a raw score
    3. α_ij = softmax of e_ij over the neighbours of i

    Only **W** and **a** are learned, and their shapes do not depend on the graph. α is not stored; it is calculated for every edge, including at inference.

    **Example:** 2 input features, 1 output, W = [1, 1], a = (0.5, 1).

    | Node | h | z | e | α |
    |---|---|---|---|---|
    | i (itself) | (1, 0) | 1 | 1.5 | 0.045 |
    | neighbour A | (0, 1) | 1 | 1.5 | 0.045 |
    | neighbour B | (2, 2) | 4 | 4.5 | 0.91 |

    h_i' = 0.045×1 + 0.045×1 + 0.91×4 ≈ **3.73** (before σ)

    **New node at inference:** features (1, 0) with one neighbour of features (1, 1), so z = 1 and 2. Scores are 1.5 and 2.5, α is 0.27 and 0.73, and the output is **1.73**. The same W and a are used.

??? question "Q10. What does GATv2 fix?"

    In GAT, the ranking of neighbours is the same for every query node ("static" attention). GATv2 moves the non-linearity: e_ij = aᵀ LeakyReLU( W [h_i ‖ h_j] ), so the ranking can depend on i.

??? question "Q11. What is a graph isomorphism network (GIN)?"

    h_i' = MLP( (1 + ε) h_i + Σ_j h_j )

    MLP is a multi-layer perceptron and ε a small learned or fixed number. Using a **sum** makes it as powerful as message passing can be at telling structures apart.

??? question "Q12. Sum, mean or max?"

    | Aggregator | Captures | Cannot tell apart |
    |---|---|---|
    | Sum | counts | some different sets with equal totals |
    | Mean | proportions | {1} and {1, 1} |
    | Max | presence of an extreme | {1} and {1, 1} |

    For fraud, counts matter (50 transfers differ from 1), so include sum or degree.

??? question "Q13. Spectral versus spatial GNNs?"

    Let L = I − D^(-1/2) A D^(-1/2) be the normalized Laplacian. **Spectral** methods filter signals using the eigenvalues of L. **Spatial** methods pass messages between neighbours. GCN is a first-order approximation of a spectral filter that reads as spatial message passing.

??? question "Q14. Why is GCN called a low-pass filter?"

    It averages neighbours, which smooths the differences between connected nodes (the "high frequencies").

??? question "Q15. How do you handle several node or edge types?"

    Use a relational GCN (R-GCN) or a heterogeneous graph transformer, with separate weights per relation. Example: user, device and merchant nodes.


## C. Depth and expressive power

??? question "Q16. What is over-smoothing?"

    With many layers, node embeddings become nearly identical and classes cannot be separated. One measure is **Dirichlet energy**, Σ over edges of ‖h_i − h_j‖². It falling towards zero is a warning.

??? question "Q17. What is over-squashing?"

    Information from an exponentially growing neighbourhood is compressed into a fixed-size vector, so long-range signals are lost, especially through bottleneck edges.

??? question "Q18. How do you go deeper?"

    Residual connections, jumping knowledge (use all layers' outputs), normalization, dropping edges at random, or **APPNP** (approximate personalized propagation of neural predictions):

    H^(k+1) = (1 − α) Â H^(k) + α H^(0)

    Â is the normalized adjacency with self-loops, α the restart probability and k the propagation step.

??? question "Q19. What is the Weisfeiler-Lehman (WL) test?"

    Give every node a label, then repeatedly relabel it using its own label and the multiset of neighbour labels. If two graphs end with different label counts, they differ. Standard message-passing GNNs are **at most** as powerful as this test.

??? question "Q20. Give two graphs a standard GNN cannot separate."

    Two triangles versus one six-node cycle, with identical node features. Every node has two identical neighbours. Adding features such as triangle counts fixes it.


## D. Tasks and training

??? question "Q21. What are the three main tasks?"

    | Task | Prediction for | Example |
    |---|---|---|
    | Node | each node | is this account fraudulent? |
    | Edge (link) | a pair of nodes | is this transaction suspicious? |
    | Graph | the whole graph | is this molecule toxic? |

??? question "Q22. How do you score an edge?"

    s_ij = h_i · h_j, or MLP([h_i ‖ h_j ‖ x_ij]), where s_ij is the score and x_ij are the edge features.

??? question "Q23. Transductive versus inductive?"

    **Transductive:** test nodes are present (without labels) during training. **Inductive:** the model must handle unseen nodes or graphs. Fraud systems usually need inductive.

??? question "Q24. How do you train on a graph too big for memory?"

    Mini-batches by **neighbour sampling** (GraphSAGE), **clusters** (Cluster-GCN) or **subgraphs** (GraphSAINT).

??? question "Q25. What is neighbour explosion? Give numbers."

    With sample sizes of 10 (first hop) and 5 (second hop), one target node needs up to 1 + 10 + 50 = **61** nodes. Without sampling, one hub with 100,000 neighbours can pull in much of the graph.

??? question "Q26. How do you get one vector for a whole graph?"

    A **readout**: sum, mean or max over node embeddings, or a learned pooling layer.


## E. Imbalance and fraud

??? question "Q27. Why is imbalance harder on graphs?"

    A fraud node's neighbours are mostly genuine, so aggregation washes out its signal. Labels also spread unevenly across the structure (**topology imbalance**).

??? question "Q28. What is homophily, and why care?"

    h = (edges joining same-class nodes) / M. A high overall h can hide a very low value for the fraud class, so measure it **per class**.

??? question "Q29. What do you do under heterophily (neighbours differ)?"

    Keep self and neighbour embeddings separate, use higher-order neighbourhoods, or learn signed or high-pass filters. Examples: H2GCN, FAGCN.

??? question "Q30. Which imbalance methods are graph-specific?"

    | Method | Idea |
    |---|---|
    | GraphSMOTE | synthesize minority nodes and their edges |
    | PC-GNN | label-balanced sampling of nodes and neighbours |
    | CARE-GNN | filter neighbours to counter fraudster camouflage |
    | ReNode | reweight labelled nodes by their position |

    SMOTE means synthetic minority oversampling technique.

??? question "Q31. Why is plain SMOTE not enough on a graph?"

    It creates feature vectors but no edges, so a synthetic node has no neighbourhood to aggregate.

??? question "Q32. Write a weighted loss for node classification."

    ```python
    # logits has one score per node; y is 0 or 1
    pos = y[train_mask].sum()
    neg = train_mask.sum() - pos
    loss_fn = torch.nn.BCEWithLogitsLoss(pos_weight=neg / pos)
    loss = loss_fn(logits[train_mask], y[train_mask].float())
    ```
    BCE means binary cross-entropy, and `train_mask` marks the training nodes. Weighting inflates probabilities, so recalibrate before applying a cost threshold.


## F. Practical and code

??? question "Q33. Write a GCN step from scratch, without vectorisation."

    **Notation:** X is the node feature matrix of shape [N, F] (N nodes, F features), H is the output of the same shape, d_i is the degree of node i counting its self-loop.

    h_i' = Σ_j x_j / √(d_i d_j), over the neighbours j of i and i itself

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
    edges = [[0, 1], [1, 2]]     # path 0 - 1 - 2
    print(gcn_step(X, edges))
    ```
    Output (rounded): `[[1.32], [2.3], [2.32]]`. It assumes each undirected edge is listed once, with no weight matrix or activation.

??? question "Q34. What does `edge_index` look like in PyTorch Geometric (PyG)?"

    A tensor of shape [2, number of edges]: row 0 holds sources, row 1 targets.

    ```python
    edge_index = torch.tensor([[0, 1, 1, 2],
                               [1, 0, 2, 1]])
    ```
    This is the path 0 — 1 — 2. Edges are **directed**, so an undirected edge appears twice (`to_undirected` does this).

??? question "Q35. Why not store the dense adjacency matrix?"

    For N = 1,000,000 it has 10¹² entries, about **4 TB** (terabytes) in 32-bit floats. An edge list with 10 million edges in 64-bit integers is about **160 MB** (megabytes).

??? question "Q36. Write a two-layer GCN in PyG."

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
            x = self.conv1(x, edge_index)
            x = F.relu(x)
            x = F.dropout(x, p=0.5, training=self.training)
            return self.conv2(x, edge_index)
    ```
    `GCNConv` adds self-loops and normalizes by default.

??? question "Q37. In a mini-batch from `NeighborLoader`, where do you compute the loss?"

    Only on the **seed** (target) nodes, which come first. The sampled neighbours are context.

    ```python
    for batch in loader:
        out = model(batch.x, batch.edge_index)
        out = out[:batch.batch_size]
        y = batch.y[:batch.batch_size]
        loss = F.cross_entropy(out, y)
    ```

    **What is in a batch.** If `batch_size` is 1,000, those 1,000 are the seeds. Their sampled neighbours are loaded **in addition** to them, but only the 1,000 seeds enter the loss.

    | `num_neighbors` | Loaded per batch, at most | Nodes in loss |
    |---|---|---|
    | `[10]` (1 hop) | 11,000 | 1,000 |
    | `[10, 5]` (2 hops) | 61,000 | 1,000 |

    - Neighbour features flow into the seeds, so they still shape the gradient.
    - Sampling gives **up to** that many, chosen at random by default, not the "nearest" ones.
    - By default only incoming neighbours (source → target) are sampled.
    - A neighbour in this batch can be a seed in another.

??? question "Q38. Your validation score is suspiciously high. What graph leakage do you check?"

    - **Future edges** visible when predicting the past. Build each snapshot using only earlier edges.
    - **Labels as features**, such as "number of fraud neighbours" computed with validation or test labels.
    - In link prediction, the **target edge** left in the message-passing graph.
    - Random splits where near-duplicate or linked entities fall on both sides.

??? question "Q39. Your GNN does no better than XGBoost. What next?"

    1. Compare with an MLP on X alone, which tells you whether the edges help at all.
    2. Give XGBoost simple graph features (degree, neighbour averages). This is a strong baseline.
    3. Check per-class homophily.
    4. Try separate self and neighbour weights, and 2 rather than 5 layers.
    5. Run several random seeds. Report the mean and spread of precision-recall area under the curve.

??? question "Q40. Loss is falling but every node is predicted genuine. How do you debug?"

    1. Check the class counts in each split.
    2. Try to **overfit** 20 labelled nodes, both classes included. If that fails, suspect a bug (indices, masks, edge direction).
    3. Look at scores, not the 0.5 threshold. Ranking may already be good.
    4. Then add class weighting or balanced seed sampling.
    5. Check feature scaling and isolated nodes.


## The five to know cold

2 (message passing), 5 (GCN layer), 16 (over-smoothing), 27 (imbalance on graphs) and 38 (leakage).
