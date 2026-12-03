# Graph clustering for coordinated bot rings

The answer as given in the mock session, followed by the terms and the alternatives.

!!! quote ""
    "Devices are nodes. I add weighted edges where two devices share an IP, a device fingerprint, or have near-identical activity timing, down-weighting popular IPs (for example carrier networks) with an inverse-frequency weight so one shared IP does not merge unrelated users. Each node starts with a behavioural feature vector (click rate, timing spread, conversion rate, session statistics), standardised.

    I run a graph convolutional network (GCN). One layer computes $H'=\sigma(\hat A\,H\,W)$, where $H$ is the matrix of node features, $\hat A$ is the normalised adjacency matrix with self-loops (each node averaged with its neighbours), $W$ is a learned weight matrix, and $\sigma$ is a nonlinearity. Two or three layers is typical, matching ring size and avoiding over-smoothing (all embeddings converging). Averaging pulls ring members toward each other, because they share the unusual behaviour while their individual noise cancels; genuine users are pulled toward the typical population. I train the GCN with a small supervised loss on known bots, or self-supervised (edge prediction or a contrastive objective).

    I then run DBSCAN or HDBSCAN on the embeddings. Rings appear as dense clusters and ordinary users as noise. K-means would need a chosen number of clusters and would force genuine devices into clusters."

## Terms

- **Features** are the raw per-device statistics. The **embedding** is the GCN output.
- **Normalised adjacency with self-loops.** A common choice is $\hat A=\tilde D^{-1/2}(A+I)\tilde D^{-1/2}$, where $A$ holds the edge weights, $I$ adds a self-loop to every node, and $\tilde D$ is the degree matrix of $A+I$. Multiplying by $\hat A$ replaces each node's vector by a weighted average over itself and its neighbours.
- **Aggregation averages and smooths; it does not amplify.** Ring members end up close together because their shared behaviour survives the averaging while their individual noise cancels.
- **Over-smoothing:** after too many layers every node averages over most of the graph, so all embeddings converge and the signal is lost. That is why two or three layers is typical.

## Alternatives

| Method | How it works | Limits |
|---|---|---|
| **Connected components** | Groups of nodes linked by any chain of edges | A baseline; one bad edge merges groups |
| **Louvain community detection** | Maximises **modularity**: internal edges compared with the number expected by chance for the same degrees | Fast at scale; uses structure only |
| **Spectral clustering** | Eigenvectors of the graph Laplacian $L=D-A$ ($A$ = edge weights, $D$ = diagonal degree matrix), then k-means on them | Needs $k$; structure only, no node features |

## Risks

- Noisy hub edges (a shared carrier IP) dilute the signal.
- Attackers may deliberately link bots to genuine users.

See [DBSCAN and HDBSCAN](dbscan-hdbscan.md) for the clustering step, and [Clustering](clustering.md#5-outliers-pull-the-mean) for why k-means is a poor fit here.
