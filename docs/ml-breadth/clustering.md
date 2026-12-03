# Unsupervised learning: clustering

*In progress.* k-means and DBSCAN so far.

## Q28. k-means

Symbols: $x_i$ data points ($n$ of them, $d$ dimensions); $k$ clusters; $\mu_j$ (mu) the centroid of cluster $j$; $c_i$ the cluster of point $i$.

**Objective** (inertia, or within-cluster sum of squares), summed over all points (dividing by $n$ gives the MSE; the minimizer is the same):

$$J=\sum_i\|x_i-\mu_{c_i}\|^2.$$

### Lloyd's algorithm

Initialize $k$ centroids; assign each point to its nearest centroid; move each centroid to the **mean** of its points; repeat until assignments stop changing.

- Each step cannot raise $J$ (the mean minimizes the sum of squared distances), so it converges, but only to a **local** minimum that depends on initialization (use restarts).
- Cost per iteration is about $n\cdot k\cdot d$.
- **Example:** points $1,2,9,10$ with initial centroids 1 and 2 end with clusters $\{1,2\}$ and $\{9,10\}$.

**k-means++ (parked).** Pick the first centroid at random; each next centroid is chosen with probability proportional to its squared distance from the nearest chosen centroid, to spread the starting points. It changes only the initialization; $k$ stays fixed.

### Choosing $k$

$J$ always decreases with $k$ (zero at $k=n$), so look for diminishing returns.

- **Elbow:** plot $J$ against $k$ and look for where the drop flattens (often ambiguous).
- **Silhouette:** $s(i)=\dfrac{b-a}{\max(a,b)}$, where $a$ is the average distance to the point's own cluster and $b$ the average distance to the nearest other cluster. Near $+1$ is good, near 0 on a boundary, negative probably misassigned ($a=2,\ b=6$ gives 0.67). Average over points and pick the best $k$ (about $n^2$ cost, so sample).
- Also the gap statistic, stability across restarts, and the practical purpose.

### Assumptions and inductive bias

Roughly spherical clusters of similar size and density with the Euclidean distance; hard assignment of every point (no noise); linear (Voronoi) boundaries; $k$ known; features on comparable scales; the mean is meaningful. It is a special case of a Gaussian mixture with equal spherical covariances and hard assignments.

### Failure cases, one by one

All of these come from the same two facts about k-means: it describes a cluster by **one centre point**, and it measures "closeness to the centre" with **plain Euclidean distance, the same in every direction**. Each failure below breaks one of those.

| Failure | Root cause | Remedy |
|---|---|---|
| Non-convex shapes | Nearest-centre assignment can only make convex cells | DBSCAN (density connectivity), spectral clustering |
| Different sizes (spreads) | One shared, round spread for all clusters | Gaussian mixture, over-cluster then merge |
| Different densities | Same issue for k-means; for DBSCAN a single $\varepsilon$ | Gaussian mixture, HDBSCAN, OPTICS |
| Elongated or correlated clusters | Distance is the same in every direction | Full-covariance Gaussian mixture, Mahalanobis distance |
| Outliers pull the mean | The mean minimizes *squared* distance | k-medians, k-medoids, remove outliers, DBSCAN |
| High dimensions | Distances bunch together | PCA, autoencoder or other embeddings first |
| Unscaled features | The largest-unit feature dominates distance | Standardize (or robust-scale) |
| Local minima | The objective is not convex in the centres | Restarts, k-means++ |

The figures below use synthetic data made with scikit-learn.

#### 1. Non-convex shapes

**Two different meanings of "convex".** Convex *optimization* is a property of the loss: one valley, no bad local minima. Convex *shape* is a property of a region: for any two points inside it, the straight line between them stays inside. A crescent is not a convex shape, because the segment between its two tips passes through the hollow. The failure here is about **shapes**. (k-means' loss is itself *not* convex, which is why local minima appear in failure 8.)

**Why k-means can only produce convex clusters.** A point goes to the nearest centre. The boundary between centres $\mu_1$ and $\mu_2$ is where $\|x-\mu_1\|^2=\|x-\mu_2\|^2$. Expanding, the $\|x\|^2$ terms cancel and what is left is linear in $x$:

$$2\,x\cdot(\mu_2-\mu_1)=\|\mu_2\|^2-\|\mu_1\|^2,$$

a straight line (a plane in higher dimensions), the perpendicular bisector of the two centres. Each cluster is the set of points on the correct side of $k-1$ such lines, an intersection of half-planes, which is always convex (a **Voronoi cell**). So whatever the data looks like, k-means can only cut it with straight lines.

**What it looks like.** Two interleaved half-moons are each curved, so each moon's mean sits in the hollow, nearer to the other moon's tip than to its own. The best straight cut slices across both.

![k-means cuts two moons with a straight line; DBSCAN follows each moon](img/kmeans-moons.png)

**How DBSCAN resolves it.** DBSCAN never uses a centre. A cluster is a **chain of dense neighbourhoods**: a core point has at least minPts points within $\varepsilon$, neighbouring core points link up, and the cluster is everything reachable along such links. A chain can bend, so a crescent, a ring, or a spiral is a single cluster. Two clusters are separate when there is a gap wider than $\varepsilon$ between them.

Toy check (1-D, but the idea is the same along a curve): points along an arc spaced 0.1 apart, $\varepsilon=0.15$, minPts $=3$. Each point sees itself and two neighbours, so it is a core point, and the whole arc links into one cluster however much it curves. A second arc 0.5 away is out of reach, so it is a different cluster.

**When DBSCAN also struggles:** the gap between shapes is no wider than the spacing inside them, or a thin bridge of points connects them (the chain leaks across). Then $\varepsilon$ cannot separate them; see failure 3.

**Other remedy: spectral clustering.** Build a nearest-neighbour graph, then cut it into pieces with few links between them, which also follows curved shapes. It needs $k$ and is more expensive.

#### 2. Different sizes

"Size" here means the **spread** of a cluster (and, since the objective sums over points, how many points it has). k-means has a single squared-distance cost, so it will happily break up a big spread-out cluster if that lowers the total.

**Worked example (1-D, $k=2$).** A big cluster of 100 points spread evenly over $[0,10]$ and a tight small cluster of 10 points at 14.

- **Intended split.** Centres at 5 and 14. The big cluster costs about $100\times\text{variance}=100\times8.3\approx$ 850 and the small one costs 0, so $J\approx850$.
- **Split the big cluster instead.** Left half $[0,5]$ (50 points) costs about 104. The right half $[5,10]$ together with the 10 points at 14 has centre $\approx8.6$ and costs about $104+59+293=456$. Total $J\approx560$.

$560<850$, so k-means prefers cutting the big cluster in half and absorbing the small one into the right piece. Nothing is wrong with the algorithm: the objective simply rewards that answer.

![k-means cuts the large cluster; a Gaussian mixture recovers both](img/kmeans-sizes.png)

**Remedy: Gaussian mixture model (GMM).** Each cluster gets its own mean $\mu_j$, its own spread (variance $\sigma_j^2$ in the spherical version) and its own weight $\pi_j$:

$$p(x)=\sum_j\pi_j\,\mathcal N(x\mid\mu_j,\sigma_j^2I).$$

A wide cluster is allowed to be wide because its density is spread over a larger area; the likelihood does not charge it the same squared distance a tight cluster would pay. Points get **soft** assignments (probabilities) and the fit is done with EM. k-means is the special case where every cluster shares the same $\sigma$ and the same weight and the assignments are hard. In the figure the mixture recovers 99.7% of labels against 75% for k-means.

**Other remedies.** Over-cluster (use a larger $k$) and then merge the pieces that touch; or use a method that ignores size, like DBSCAN.

#### 3. Different densities

For **k-means** this is mostly the same problem as failure 2, because a sparse cluster is a wide cluster and a dense one is a tight one. The remedy is the same (GMM).

The more important case is **DBSCAN**, because it uses *one* global density threshold: "a point is dense if it has at least minPts neighbours within $\varepsilon$". If clusters have different densities, there is no single $\varepsilon$ that suits them all.

**Worked example (1-D, minPts $=2$).** A dense cluster at $0,0.1,0.2,\dots,1.0$ (spacing 0.1) and a sparse one at $1.9,2.9,3.9,4.9,5.9$ (spacing 1.0). The gap between the clusters is 0.9, bigger than the dense spacing but smaller than the sparse one.

- $\varepsilon=0.15$: the dense cluster is found, but every sparse point has no neighbour within 0.15, so all of it is labeled **noise**.
- $\varepsilon=1.0$: the sparse points link up (spacing 1.0), but then $1.0\to1.9$ (distance 0.9) also links, so **everything merges into one cluster**.
- Anything in between loses the sparse cluster or fuses the two. No value works.

![DBSCAN with a small eps shatters the sparse cluster, a large eps merges everything, HDBSCAN copes](img/dbscan-density.png)

**Remedy: HDBSCAN.** Instead of fixing one $\varepsilon$, it considers *all* values of $\varepsilon$ at once.

1. For each point, take the **core distance**: the distance to its minPts-th nearest neighbour (small in dense areas, large in sparse ones).
2. Define the **mutual reachability distance** between two points as $\max(\text{core}_a,\ \text{core}_b,\ d(a,b))$. Sparse points get pushed apart, so a sparse region cannot bridge two dense ones cheaply.
3. Build a minimum spanning tree on these distances and cut it from the largest edge down, which is the same as running DBSCAN at every $\varepsilon$ from large to small. This gives a **tree of clusters**.
4. Keep the clusters that **persist over the widest range of $\varepsilon$** (stability), and ignore splits that peel off fewer than `min_cluster_size` points. Each chosen cluster is effectively extracted at *its own* $\varepsilon$.

The figure shows what to expect: the dense cluster comes out cleanly and the core of the sparse cluster is found, while its thin outer tail is called noise. For coordinated bot networks (tight, dense groups) in otherwise organic, spread-out traffic, HDBSCAN is the usual choice. **OPTICS** is an older relative that produces a density ordering you read $\varepsilon$ from.

#### 4. Elongated or correlated clusters

k-means measures distance the same way in every direction, so its contours of equal distance are circles. A long thin cluster has points far from its centre *along* the stretch and very near *across* it, yet k-means treats a unit of either as equal cost. It would rather cut the long axis in pieces than keep the stretch together.

**Worked example.** Two parallel strips, each with standard deviation 4 along $x$ and 0.35 along $y$, the second strip 2.6 higher.

- **Intended split** (top strip vs bottom strip). Per point, the cost is the variance within a strip: $4^2+0.35^2\approx16.1$.
- **Left half vs right half.** Cutting at $x=0$ halves the long-axis spread: $4^2(1-2/\pi)\approx5.8$. Each half still contains both strips, adding a between-strip term $(2.6/2)^2\approx1.7$ plus $0.35^2\approx0.1$, so about $5.8+1.8\approx7.6$ per point.

$7.6<16.1$, so k-means picks the left/right cut, which is wrong.

![k-means cuts across two stretched clusters; a full-covariance Gaussian mixture separates them](img/kmeans-elongated.png)

**Remedy: full-covariance Gaussian mixture.** Give every cluster its own covariance matrix $\Sigma_j$. The distance it uses is the **Mahalanobis distance**

$$d_M(x,\mu_j)=\sqrt{(x-\mu_j)^\top\Sigma_j^{-1}(x-\mu_j)},$$

which rescales each direction by how much the cluster spreads in it (and rotates for correlated features). A stretched cluster becomes a ball in that rescaled space, so cutting across it is expensive. Here it recovers every label (k-means gets 57%).

**Costs and caveats.** A full covariance has about $d^2/2$ parameters per cluster, so it needs more data and can overfit in high dimensions. Cheaper choices: `diag` (axis-aligned stretch only), `tied` (one shared covariance), or shrinking the covariance estimate.

**About "whitening".** Standardizing or whitening the *whole* dataset can help, but it uses the pooled covariance, which mixes within-cluster shape with the between-cluster layout, so it is not guaranteed to make the clusters round. The mixture learns the shape cluster by cluster, which is the more reliable fix.

**Correlated features** are a close cousin: two near-duplicate features count the same direction twice in the squared distance. Remove duplicates, or decorrelate with PCA.

#### 5. Outliers pull the mean

The centre is a **mean**, and the mean minimizes the *sum of squared* distances, so a far point has a huge pull (the same effect as MSE vs MAE in [Q15](loss-functions.md)).

**Worked example.** Points $1,2,3,100$ in one cluster.

- The mean is 26.5, which is far from every one of them. The cost is $25.5^2+24.5^2+23.5^2+73.5^2\approx7205$, almost all from the outlier.
- Giving the outlier its own cluster brings the cost to 2. With a small $k$ k-means is tempted to **waste a whole cluster on one stray point** instead of finding a real group.

**Remedies**

- **k-medians:** the centre is the coordinate-wise median (2.5 here) and the distance is absolute (L1), which is the same median-vs-mean argument as MAE vs MSE.
- **k-medoids:** the centre is an actual data point and works with any distance; robust, but slower.
- **Remove outliers first** (IQR rules, an [isolation forest](anomaly-detection.md#mock-q9-isolation-forest)), or add a trimmed variant that ignores the farthest few percent.
- **DBSCAN** labels isolated points as noise by design.

#### 6. High dimensions

With many features, distances lose contrast. Squared distance between two random points is a sum of $d$ terms: its average grows like $d$ but its spread only like $\sqrt d$. So the relative spread of distances shrinks like $1/\sqrt d$ and every point ends up about equally far from every centre. "Nearest centre" then rests on tiny differences and on irrelevant features that add noise but no signal.

![the gap between the farthest and the nearest point shrinks as dimension grows](img/distance-concentration.png)

In the figure (300 random points), the farthest point is about 37 times as far as the nearest in 2 dimensions, but only about 11% farther in 1000 dimensions.

**Remedies**

- **Reduce first:** PCA, an autoencoder, or a learned embedding, then run k-means on 10 to 50 dimensions. Caveat: PCA keeps high-variance directions, which are not always the ones that separate the clusters.
- **Feature selection**, dropping features unrelated to the structure you want.
- **A better distance** for the data (cosine distance for text or embeddings).

#### 7. Unscaled features

Euclidean distance adds up squared differences in raw units, so the feature with the biggest numbers dominates. Take age (25 vs 60) and income (500,000 vs 510,000 rupees):

$$d=\sqrt{35^2+10{,}000^2}\approx10{,}000.06.$$

The 35-year age gap contributes 0.006% of the squared distance, so age is effectively ignored.

**Remedies**

- **Standardize** each feature (subtract the mean, divide by the standard deviation), or **robust-scale** with median and IQR when outliers are present.
- **Log-transform** heavily skewed features (income, counts) first.
- Remember that scaling *is* a statement about importance: if one feature matters more, weight it on purpose.
- For categorical features use one-hot with care, or k-modes / Gower distance.

#### 8. Local minima

The k-means loss is **not convex** in the centres, and Lloyd's algorithm only ever goes downhill, so it stops at whatever local minimum is closest to its starting point.

**Worked example.** Points $0,1,10,11,20,21$ with $k=3$. The right answer is the three pairs, $J=1.5$. Start the centres at $0,\ 1,\ 15$:

- $0\to c_1$, $1\to c_2$, and $10,11,20,21$ all go to $c_3$ (the nearest).
- Update: $c_3$ moves to 15.5. Reassigning changes nothing, so the algorithm **stops** with the first pair split in two and the other two pairs merged, $J=101$.

**Remedies**

- **Restarts:** run many initializations (`n_init`) and keep the one with the lowest $J$.
- **k-means++:** choose each new centre with probability proportional to its squared distance from the nearest chosen centre. After picking 0 first, points 20 and 21 together have weight $400+441=841$ out of 1063, so there is a 79% chance the next centre lands in a far-away group, avoiding the bad start above.
- Also helpful: a sensible $k$ (see the elbow and silhouette above) and, for a huge dataset, mini-batch k-means with restarts.

### Mini-batch k-means

Each step takes a random mini-batch, assigns points to the nearest centroid, and updates centroids with a running average

$$\mu_j\leftarrow\mu_j+\frac1{n_j}(x-\mu_j)$$

($n_j$ = points received so far). It is much faster and streamable, with slightly higher $J$ (effectively SGD on the k-means objective).

## Q29. DBSCAN

*The full discussion (choosing $\varepsilon$ and minPts, HDBSCAN, high dimensions, coordinated bots) is on [DBSCAN and HDBSCAN](dbscan-hdbscan.md).*

Symbols: $\varepsilon$ (epsilon, `eps`) the neighborhood radius; minPts (`min_samples`) the minimum number of points within $\varepsilon$ (counting itself).

- **Core point:** at least minPts points within $\varepsilon$.
- **Border point:** not core, but within $\varepsilon$ of a core point.
- **Noise point:** neither.

**Algorithm.** Take an unvisited point; if it is core, start a cluster and expand through all core points reachable within $\varepsilon$ (border points join but do not expand); points reached from no core point are noise. No $k$ is needed, clusters can have arbitrary shapes, and noise gets an explicit label.

**Example (1-D).** Points $1,2,3,4,10,20,21$ with $\varepsilon=1.5$ and minPts $=3$ give one cluster $\{1,2,3,4\}$ and noise $\{10,20,21\}$. With minPts $=2$ the clusters become $\{1,2,3,4\}$ and $\{20,21\}$, with 10 as noise.
