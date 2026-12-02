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

### Failure cases

| Problem | Remedy |
|---|---|
| Non-convex shapes | DBSCAN, spectral clustering |
| Different sizes or densities | Gaussian mixture, HDBSCAN |
| Elongated or correlated clusters | Full-covariance mixture, or whitening |
| Outliers pull the mean | k-medians, k-medoids, remove outliers, DBSCAN |
| High dimensions make distances less informative | Reduce with PCA or an autoencoder first |
| Unscaled features | Standardize |
| Local minima | Restarts, k-means++ |

### Mini-batch k-means

Each step takes a random mini-batch, assigns points to the nearest centroid, and updates centroids with a running average

$$\mu_j\leftarrow\mu_j+\frac1{n_j}(x-\mu_j)$$

($n_j$ = points received so far). It is much faster and streamable, with slightly higher $J$ (effectively SGD on the k-means objective).

## Q29. DBSCAN

*Part A taught; the rest is still open.*

Symbols: $\varepsilon$ (epsilon, `eps`) the neighborhood radius; minPts (`min_samples`) the minimum number of points within $\varepsilon$ (counting itself).

- **Core point:** at least minPts points within $\varepsilon$.
- **Border point:** not core, but within $\varepsilon$ of a core point.
- **Noise point:** neither.

**Algorithm.** Take an unvisited point; if it is core, start a cluster and expand through all core points reachable within $\varepsilon$ (border points join but do not expand); points reached from no core point are noise. No $k$ is needed, clusters can have arbitrary shapes, and noise gets an explicit label.

**Example (1-D).** Points $1,2,3,4,10,20,21$ with $\varepsilon=1.5$ and minPts $=3$ give one cluster $\{1,2,3,4\}$ and noise $\{10,20,21\}$. With minPts $=2$ (the open check question) the clusters become $\{1,2,3,4\}$ and $\{20,21\}$, with 10 as noise.
