# 4. k-Nearest Neighbors (k-NN)

## 4.1 The algorithm

k-NN is a **non-parametric, lazy** learner. “Training” just stores the data. To predict at a query $x$:

1.  Compute the distance from $x$ to every training point.
2.  Take the $k$ closest, called $\mathcal N_k(x)$.
3.  **Classify:** majority vote, $\hat y=\arg\max_c\sum_{i\in\mathcal N_k}\mathbb 1[y_i=c]$. **Regress:** the average, $\hat y=\frac1k\sum_{i\in\mathcal N_k}y_i$.

There is no loss function or gradient, and the decision boundary is implicit. It is a locally constant estimate of $P(y\mid x)$, namely the fraction of neighbors in class $c$.

## 4.2 Distance metrics

The **Minkowski** family is $d_p(x,z)=\big(\sum_j|x_j-z_j|^p\big)^{1/p}$, where $p=2$ gives Euclidean and $p=1$ gives Manhattan. Other options:

- **Cosine distance** $1-\frac{x^\top z}{\lVert x\rVert\lVert z\rVert}$, standard for text and embeddings (direction matters, magnitude doesn’t).
- **Mahalanobis** $\sqrt{(x-z)^\top\Sigma^{-1}(x-z)}$, which accounts for feature correlation and scale. It is equivalent to Euclidean after whitening.
- **Hamming** for categorical or binary features.

**The metric *is* the model.** k-NN has no way to learn which features matter, so the metric must encode it. That is why feature scaling is mandatory: a feature with a large range (income in rupees vs. age in years) dominates the distance and silences the others.

## 4.3 Choosing $k$ (bias-variance)

- **$k=1$:** very flexible, jagged boundary. Training error is 0 because each point is its own neighbor. Low bias, high variance.
- **Large $k$:** smooth boundary, more averaging. At $k=n$ it predicts the majority class everywhere. High bias, low variance.
- Pick $k$ by cross-validation (use odd $k$ for binary problems to avoid ties).
- **Cover-Hart (1967):** as $n\to\infty$, the 1-NN error is at most $2R^*(1-R^*)\le2R^*$, where $R^*$ is the Bayes error. So even $k=1$ is within a factor of 2 of optimal. As $k\to\infty$ with $k/n\to0$, k-NN becomes consistent (error $\to R^*$).
- **Distance weighting:** weight neighbor $i$ by $\frac1{d(x,x_i)}$ or $e^{-d^2/h}$ so closer points count more.

## 4.4 Decision regions (interactive)

<div class="widget" id="w-knn" markdown="0">
<div class="controls">
<label>k <input class="k" max="20" min="0" step="1" style="width:150px" type="range" value="2"/><span class="kv val">5</span></label>
<label>y-axis weight in distance <input class="s" max="1" min="-1" step="0.1" style="width:130px" type="range" value="0"/><span class="sv val">1×</span></label>
</div>
<div class="legend">
<span><i class="dot" style="background:#2a78d6"></i>class 1 (circle)</span>
<span><i style="background:#eb6834"></i>class 0 (square)</span>
<span>shading = predicted class at that location</span>
</div>
<div class="chartbox" style="height:340px"><canvas aria-label="k-NN decision regions over a two-class scatter" class="cv" role="img"></canvas></div>
<div class="metrics">
<div><span>training accuracy</span><b class="m1">-</b></div>
<div><span>leave-one-out accuracy</span><b class="m2">-</b></div>
</div>
</div>

The widget drew k-NN decision regions over a 2-D, two-class scatter, with a slider for $k$ (odd values 1 to 41) and a slider that weights the y-axis in the distance. It reported training accuracy and leave-one-out accuracy.

| Setting | What you observe |
|------------------------------------|------------------------------------|
| $k=1$ | Training accuracy is 100% by construction, but leave-one-out accuracy is much lower. The jagged islands are the variance. |
| $k\approx15$ to $25$ | The boundary smooths out. Leave-one-out accuracy typically peaks somewhere in the middle, which is what cross-validation would select. |
| y-weight $10\times$ | Distance is dominated by the y-coordinate and the regions turn into horizontal bands. This is what an unscaled large-range feature does. |
| y-weight $0.1\times$ | The opposite: y is effectively ignored. |

## 4.5 The curse of dimensionality

k-NN relies on “near” points being informative, and that breaks down in high dimensions:

- **Neighborhoods stop being local.** In the unit hypercube $[0,1]^d$, a cube that captures a fraction $p$ of the data has edge length $p^{1/d}$.

    | $d$ | edge length to capture $p=1\%$ |
    |-----------:|----------------------------------:|
    |          2 |                              0.10 |
    |         10 |                              0.63 |
    |        100 |                             0.955 |

    A “local” neighborhood spans almost the whole range of every feature.

- **Distance concentration.** As $d$ grows, $\dfrac{d_{\max}-d_{\min}}{d_{\min}}\to0$ for many distributions. The nearest and farthest points become almost equally far, so “nearest” carries little information.

- **Irrelevant features** add noise to the distance, and k-NN cannot down-weight them.

**Mitigations:** feature selection, dimensionality reduction (PCA, or learned embeddings, after which k-NN works well in the embedding space), a learned metric (metric learning, Mahalanobis), and more data.

## 4.6 Computational cost

- **Brute force:** $O(nd)$ per query, with $O(nd)$ memory, because you keep all the data. Prediction is slow and training is free, the reverse of most models.
- **KD-tree:** splits space along axes. Queries are roughly $O(\log n)$ in low dimension but degrade toward brute force for $d\gtrsim20$.
- **Ball tree:** nested hyperspheres, which holds up better than KD-trees in moderately higher dimension.
- **Approximate NN (ANN):** locality-sensitive hashing (LSH), or graph-based indexes such as HNSW (as in FAISS, ScaNN). They trade a small loss in recall for large speedups, and they are what vector databases use.

## 4.7 Interview points

- **Pros:** no training, naturally multiclass, can model arbitrary boundaries, simple, and a strong baseline when features are meaningful.
- **Cons:** slow and memory-heavy at prediction time, sensitive to scaling and irrelevant features, hurt by high dimension, and weak on imbalanced data.
- **Preprocessing checklist:** scale numeric features, encode categoricals appropriately, remove irrelevant features, and consider PCA or embeddings.
- **Probabilities** from the neighbor fraction are coarse (only $k+1$ distinct values) and need smoothing or calibration.
- **Regression variant:** average (or distance-weighted average) of the neighbors’ targets. It is not extrapolative, since predictions stay within the range of training targets.
- **Imbalanced classes:** with a 1:1000 ratio, a majority vote almost never picks the minority class. Use a lower threshold on the neighbor fraction, class-weighted votes, or resampling.

## 4.8 Practice questions and worked answers

### Q1. Variance of $k=1$ and the effect of $k$

**Why training error is 0:** when you predict a training point, its nearest neighbor is *itself* at distance 0, so the prediction is its own label. (The exception is duplicate feature vectors with conflicting labels.) The model has memorized the data, including the noise.

**Why that says nothing about test error:** a test point has no copy of itself in the training set. Its prediction depends on whichever single noisy neighbor happens to be closest, so small perturbations of the training data change the prediction. That is high variance. A flexible model that fits noise has low training error and poor generalization.

**As $k$ goes from 1 to $n$:**

- **Training error** generally rises from 0 toward the majority-class error. It is not strictly monotone, but the trend is clear.
- **Validation error** is **U-shaped**. At small $k$ it is high from variance (jagged boundary, fitting noise). In the middle it reaches a minimum. At large $k$ it rises again from bias (over-smoothing), and at $k=n$ you predict the global majority class everywhere.

A useful rule of thumb is that the effective number of parameters is about $n/k$, so small $k$ means high capacity. Choose $k$ at the validation minimum, or by cross-validation.

### Q2. Age vs income without scaling

Age differs by at most about 40, while income differs by up to about $10^7$. The squared distance is $(\Delta\text{age})^2+(\Delta\text{income})^2$, and the income term is larger by many orders of magnitude. Unscaled k-NN is effectively **a 1-D k-NN on income**, and age has almost no influence.

**First step:** scale the features, using z-score standardization or min-max scaling. Fit the scaler on the training data only, to avoid leakage into validation.

**Does standardization give the “right” weighting? Not always:**

- It makes every feature unit-variance, which says “all features are equally important”. Irrelevant features get amplified to the same influence as the useful ones.
- **Skewed features** such as income should be transformed first (e.g. $\log$) so a few huge values don’t dominate the variance. Robust scaling (median/IQR) helps with outliers, whereas min-max is very outlier-sensitive.
- **Correlated features** get counted twice. Mahalanobis distance (whitening) handles this.
- To go further, tune per-feature weights by cross-validation, do feature selection, or learn the metric (e.g. NCA, LMNN).

### Q3. Edge length for 5% of the data in $d=10$

$$
\ell=p^{1/d}=0.05^{1/10}=e^{\ln(0.05)/10}=e^{-0.2996}\approx\boxed{0.74}
$$

To capture just 5% of the data, the neighborhood must span about 74% of the range of *every* feature. In 10D, “local” no longer means local. The neighborhood covers most of the space, so the neighbors are not meaningfully similar to the query, and bias grows.

To keep neighborhoods genuinely small you would need exponentially more data. For an edge of $0.1$ per axis, the neighborhood has volume $0.1^{10}=10^{-10}$ of the space, so you would need on the order of $k\times10^{10}$ points to expect $k$ neighbors inside. That is the sample-size cost of the curse of dimensionality.

### Q4. Imbalance: 0.5% positives, $k=15$, majority vote

**What goes wrong:** a majority vote needs at least 8 of 15 neighbors to be positive. In a typical neighborhood the expected number of positives is about $15\times0.005\approx0.075$. So unless the query sits deep inside a dense cluster of positives, the vote is always negative. The classifier predicts “negative” almost everywhere, giving about 99.5% accuracy with recall near 0. Accuracy is meaningless here.

**Fixes** (any two, ideally combined with a proper metric):

1.  **Lower the vote threshold.** Predict positive when the fraction of positive neighbors is at least $\tau$ (e.g. 1 of 15 instead of 8 of 15), and choose $\tau$ from the precision-recall curve on validation data. This is the cheapest fix and keeps the same trained model.
2.  **Class-weighted voting.** Weight each neighbor’s vote by the inverse class frequency (roughly $\times200$ for positives), so a single positive neighbor can outweigh many negatives. Distance-weighted votes also help, since a nearby positive counts more.
3.  **Resample the training set**, either by undersampling the majority class or oversampling the minority (e.g. SMOTE), then recompute neighborhoods. Keep the validation set at the natural class ratio.
4.  **Tune $k$** and evaluate with **PR-AUC, recall at a fixed precision, or F-beta**, not accuracy.

## 4.9 Assumptions and inductive bias

**Assumptions**

- **Locality (smoothness):** points that are close under your metric tend to have similar labels.
- The **distance metric is meaningful**: features are scaled and relevant (§4.2).
- There is **enough data near each query**, which fails in high dimensions (§4.5).
- Training and test points come from the same distribution.

**Inductive bias**

- The prediction is **locally constant**, a vote or average over the neighbours.
- Flexibility is controlled by $k$: a small $k$ gives low bias and high variance, a large $k$ the reverse (§4.3).
- With Euclidean distance it implicitly treats **all features as equally important**.

**What breaks when violated**

| Violation | Symptom | How to check | Usual fix |
|------------------|------------------|------------------|------------------|
| Unscaled or irrelevant features | One feature dominates, or noise features drown the signal | Compare with and without scaling, and drop features to see the effect | Standardize, feature selection, learned metric |
| High dimension | Nearest and farthest neighbours are almost equally far | Ratio $d_{\min}/d_{\max}$ of nearest to farthest distances approaches 1 | PCA or learned embeddings, then k-NN in the lower dimension |
| Imbalanced classes | The vote almost never picks the minority class | Recall on the minority class | Lower the vote threshold, class-weighted votes, resampling (§4.8 Q4) |
| Too little data per region | High variance, jagged boundary | Validation error much worse than leave-one-out at small $k$ | Larger $k$, more data |
