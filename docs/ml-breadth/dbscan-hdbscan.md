# DBSCAN and HDBSCAN

Notes from the mock session (3 Dec 2026). This extends [Q29](clustering.md#q29-dbscan) in the clustering page, and the failure-case discussion of [different densities](clustering.md#3-different-densities) has a worked 1-D example and a figure.

## 1. DBSCAN in one paragraph

DBSCAN (Density-Based Spatial Clustering of Applications with Noise) groups points that sit in dense regions and labels points in sparse regions as noise. It does not need the number of clusters in advance, and clusters can have any shape.

**Symbols**

- $\varepsilon$ (epsilon): the radius of the neighbourhood around a point. In 2-D it is a circle, in higher dimensions a sphere. "Within $\varepsilon$" means inside that sphere.
- **minPts:** the minimum number of points, counting the point itself, that must lie within $\varepsilon$ of a point for it to be a core point.
- $N$: the number of points in the dataset.
- $D$: the number of features (dimensions).

Both $\varepsilon$ and minPts are hyperparameters we choose.

## 2. Point types

| Type | Definition |
|---|---|
| Core | At least minPts points (itself included) within distance $\varepsilon$ |
| Border | Not core, but within $\varepsilon$ of at least one core point |
| Noise | Neither core nor border |

!!! note "Lesson"
    A border point needs a core neighbour. At a very small $\varepsilon$, the extra points become noise (not border), because few points are core.

## 3. The algorithm

1. Take an unvisited core point and start a new cluster with it.
2. Add every point inside its $\varepsilon$-sphere to the cluster.
3. For each added point that is core, check its sphere too and add everything new inside it. Repeat on every newly added core point.
4. Border points are added to the cluster, but we do not expand from them (they do not have minPts neighbours).
5. When every core point in the cluster has been expanded and nothing new is added, the cluster is done.
6. Pick another unvisited core point and start the next cluster.
7. Stop when every point has been visited. Points no cluster absorbed stay as noise.

**Edge case.** A border point within $\varepsilon$ of core points from two clusters goes to whichever cluster reached it first, so the result depends slightly on visiting order.

**Stop condition.** Border points *are* added to the cluster; they just do not spread it. A cluster stops growing when every core point in it has been expanded.

## 4. Worked example (1-D)

Points $1,2,3,4,10,20,21$ with $\varepsilon=1.5$.

**minPts $=3$**

- Neighbours (itself included): $1\to\{1,2\}$, $2\to\{1,2,3\}$, $3\to\{2,3,4\}$, $4\to\{3,4\}$.
- Core: 2 and 3. Border: 1 and 4. One cluster $\{1,2,3,4\}$.
- 10, 20, 21 are noise (20 and 21 have only 2 points each).

**minPts $=2$**

- Core: 1, 2, 3, 4, 20, 21 (each has at least one neighbour plus itself).
- Clusters: $\{1,2,3,4\}$ and $\{20,21\}$. 10 is still noise (nothing within 1.5). No border points are left.

!!! note "Lesson"
    Lowering minPts turns border points into core and turns small noise groups into clusters. With minPts $=2$, any two nearby points form a "cluster", so the algorithm becomes very permissive.

## 5. Choosing minPts and $\varepsilon$

### minPts (choose first)

- **Domain meaning** is the best criterion: the smallest group you would call dense. For bots, the smallest ring size you care about.
- **Rule of thumb:** minPts $\ge D+1$; a common default is $2D$.
- Noisier data needs a larger minPts.
- **Stability check:** try 5, 10, 20 and keep a value where the result does not change much when nudged.
- *Small minPts:* finds small clusters, but also picks up noise as clusters. *Large minPts:* cleaner clusters, but misses small ones and labels more points as noise.

### $\varepsilon$ (choose second, for that minPts): the k-distance plot

1. Set $k=$ minPts.
2. For every point, compute its **k-distance**: the distance to its $k$-th nearest neighbour (the point counts as its own first neighbour in the standard recipe; libraries differ by one).
3. Sort all k-distances from smallest to largest.
4. Plot **rank (1 to $N$) on the x-axis** against the **actual k-distance on the y-axis**.
5. Read $\varepsilon$ off the elbow: the bend from the flat part (points in dense regions) to the steep part (noise).

**Points to get right**

- Do **not** average the k-distances. Averaging throws away the shape you need.
- There is no $\varepsilon$ on the x-axis. The x-axis is just rank; $\varepsilon$ is the y-value of the elbow.
- A horizontal line at height $\varepsilon$ splits points: below the line they have minPts neighbours within $\varepsilon$ (core or dense); above it they do not (noise or border).
- As $\varepsilon$ grows, more points become core and clusters merge, until everything is one cluster. As $\varepsilon$ shrinks, more points become noise.

**Family of curves for different minPts.** A larger minPts shifts the whole curve up (the $k$-th neighbour is always at least as far as the 2nd), so the $\varepsilon$ you read off is larger, and the elbow moves right and gets sharper. A small minPts (like 2) gives a blurry curve and a hard-to-place elbow. So $\varepsilon$ and minPts are chosen together: minPts from the group size that matters, then $\varepsilon$ from that minPts curve.

**Other ways to check $\varepsilon$**

- Sweep $\varepsilon$ and plot the number of clusters and the noise fraction. Pick from the stable plateau, before clusters start merging.
- Use the domain meaning of distance (for example, "within 100 ms").
- If you have a small audited set, pick the $\varepsilon$ with the best precision and recall on it.

## 6. Why one global ($\varepsilon$, minPts) fails

"Global" means a single pair of values applied to the whole dataset, so the same density bar is used everywhere. It does **not** mean a single cluster.

**Example.** A dense group (points about 0.1 apart) and a sparse group (points about 2 apart).

- **$\varepsilon$ tuned for the dense group (about 0.3):** the dense group clusters well, but no sphere in the sparse group holds minPts points, so the whole sparse group becomes noise.
- **$\varepsilon$ tuned for the sparse group (about 3):** the sparse group clusters, but the dense group's sphere swallows nearby points, bridges, and neighbouring groups, so clusters merge or absorb noise.
- No single $\varepsilon$ fits both.

## 7. HDBSCAN (Hierarchical DBSCAN)

HDBSCAN removes the need to pick one $\varepsilon$. DBSCAN always uses one ($\varepsilon$, minPts) pair for every point. HDBSCAN keeps one minPts-like setting but looks at every $\varepsilon$ at once and keeps the stable clusters, so each cluster ends up with its own effective $\varepsilon$.

**Terms**

- **Core distance of a point:** its distance to its minPts-th nearest neighbour. Small in dense areas, large in sparse ones.
- **Mutual reachability distance between points $a$ and $b$:**

    $$d_{\text{mreach}}(a,b)=\max\big(\text{core}(a),\ \text{core}(b),\ d(a,b)\big).$$

    This stretches sparse areas apart so they do not look dense by accident.

**Steps**

1. Build the clustering for every $\varepsilon$ at once, from very large down to tiny. As $\varepsilon$ shrinks, one big cluster splits and points drop out as noise. This gives a tree of clusters.
2. For each cluster in the tree, measure its **stability**: how long it persists, as $\varepsilon$ shrinks, before it splits or dissolves.
3. Keep the most stable clusters, ignoring any smaller than the **minimum cluster size** you set.

The dense group survives at small $\varepsilon$ and the sparse group at large $\varepsilon$, in the same run. Inputs: the minimum cluster size, plus a minPts-like smoothing value.

## 8. Failure modes: high dimensions and categorical features

- As $D$ grows, the nearest and farthest neighbours of a point end up almost the same distance away (**distance concentration**; see the [figure](clustering.md#6-high-dimensions)). Then no $\varepsilon$ separates dense from sparse: at one $\varepsilon$ nothing has neighbours, and at a slightly larger one everything does.
- Euclidean distance on one-hot categorical codes is not meaningful.
- **Fixes:** reduce dimensions first (PCA or embeddings), use a distance suited to the data, or run DBSCAN on an embedding space with approximate nearest-neighbour search. That last one is the answer the interview doc expects for "discover coordinated bot networks among millions of devices".

## 9. Why DBSCAN suits coordinated bot groups

1. Bots in a coordinated network run the same script, so their behaviour (timing, session patterns, device fingerprint, IP) sits very close together: a dense region.
2. Real users are diverse, so they are low density and end up as noise, which means "not part of any suspicious group".
3. The number of networks is unknown, and DBSCAN does not need it (unlike k-means).
4. Network shapes are irregular, and chains of core points can follow them (k-means clusters are round).
5. minPts maps directly to "the smallest ring size I care about".

**Weak spots:** varying densities between networks (use HDBSCAN) and high-dimensional features (reduce first, or use embeddings plus approximate nearest neighbours).

## 10. One-minute interview answer

!!! quote ""
    "DBSCAN clusters by density. Two hyperparameters: $\varepsilon$, the radius, and minPts, the count needed to call a neighbourhood dense. A point is core if at least minPts points, itself included, lie within $\varepsilon$. Clusters grow by expanding from core points; border points join but do not spread; the rest is noise. I choose minPts from the smallest group size that matters, then read $\varepsilon$ off the elbow of the sorted k-distance plot. Its weaknesses are varying densities, where I would use HDBSCAN, and high dimensions, where distances concentrate, so I would reduce dimension or cluster in an embedding space. It suits finding coordinated bots because they form dense, tight regions in behaviour space, real users are diffuse noise, and I do not need to know the number of networks in advance."

## 11. Final definitions (checkpoint v4)

The compact version agreed at the end of the session.

**DBSCAN** groups points in dense regions and labels points in sparse regions as noise. The number of clusters is not set in advance, and clusters can have any shape.

- $\varepsilon$ is the radius of the neighbourhood sphere around a point. minPts is the minimum number of points, the point itself included, within $\varepsilon$ for a point to be core. Both are chosen by us.
- **Core:** at least minPts points within $\varepsilon$. **Border:** not core, but within $\varepsilon$ of a core point. **Noise:** neither.
- **Growing a cluster:** start at an unvisited core point, add everything in its sphere, expand from every core point added, add border points but do not expand from them, and stop when every core point is expanded. Repeat from another unvisited core point. Unabsorbed points are noise.
- **minPts first:** from the smallest group size that matters, or minPts $\ge D+1$ ($D$ = number of features), commonly $2D$; larger for noisier data.
- **$\varepsilon$ second:** k-distance plot with $k=$ minPts. Compute each point's distance to its $k$-th nearest neighbour, sort, and plot rank (x-axis) against k-distance (y-axis). $\varepsilon$ is the y-value at the elbow. Do not average the k-distances.
- **Failures:** one global ($\varepsilon$, minPts) pair cannot fit groups of different densities; in high dimensions distances concentrate, so $\varepsilon$ cannot separate dense from sparse.

**HDBSCAN** keeps one minPts-like setting but looks at every $\varepsilon$ at once. It builds a tree of clusters as $\varepsilon$ shrinks, measures each cluster's stability (how long it persists), and keeps the stable ones above a minimum cluster size, so each kept cluster has its own effective $\varepsilon$. Core distance is the distance to the minPts-th neighbour; the mutual reachability distance between $a$ and $b$ is the largest of the two core distances and their plain distance.

**Why it suits bot groups:** coordinated bots run the same script, so they form dense regions; real users are diffuse and become noise; the number of rings is unknown. The next page, [Graph clustering for bot rings](graph-clustering.md), combines this with a graph of device relationships.
