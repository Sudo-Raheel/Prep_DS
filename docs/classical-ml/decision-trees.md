# 5. Decision trees (Gini vs entropy)

## 5.1 The idea

A decision tree recursively partitions feature space with **axis-aligned splits** such as “$x_j\le t$”. Each leaf stores a prediction, a majority class for classification or a mean for regression. The result is a piecewise-constant function.

Building the optimal tree is NP-complete, so trees are grown **greedily**. At each node, pick the single best split by a purity criterion, then recurse on the children. The algorithm never revisits a choice.

```mermaid
flowchart TD
    A[Node with samples S] --> B{Stop? pure, max depth,<br/>min samples, min gain}
    B -- yes --> C[Leaf: majority class or mean]
    B -- no --> D[For every feature and every candidate threshold,<br/>compute impurity gain]
    D --> E[Pick the split with the largest gain]
    E --> F[Left child: x_j <= t]
    E --> G[Right child: x_j > t]
    F --> A
    G --> A
```

## 5.2 Impurity measures

For a node with class proportions $p_1,\dots,p_K$:

$$
\text{Gini}=1-\sum_kp_k^2\qquad\text{Entropy}=-\sum_kp_k\log_2p_k\qquad\text{Misclassification}=1-\max_kp_k
$$

For binary classification with $p=P(\text{class }1)$: Gini $=2p(1-p)$ (max 0.5 at $p=0.5$), and entropy $=-p\log_2p-(1-p)\log_2(1-p)$ (max 1 bit).

**Interpretations to know:**

- **Gini:** $\sum_kp_k(1-p_k)$ is the probability of misclassifying a random sample if you assign labels randomly according to the node’s own class distribution.
- **Entropy:** the expected number of bits to encode a label drawn from the node. Information gain with entropy is the mutual information between the split and the label.

All three are zero for a pure node and maximal for a uniform node. The chart below plots them against $p$ (with entropy halved so the shapes are comparable), followed by the same values as a table.

<div class="widget" id="w-impurity" markdown="0">
<div class="legend">
<span><i style="background:#2a78d6"></i>Gini = 2p(1-p)</span>
<span><i style="background:#eb6834"></i>entropy / 2 (dashed)</span>
<span><i style="background:#6250d6"></i>misclassification = 1 - max(p, 1-p) (dotted)</span>
</div>
<div class="chartbox" style="height:300px"><canvas aria-label="Gini and entropy are smooth concave curves peaking at p=0.5; misclassification is a piecewise linear tent" role="img"></canvas></div>
</div>

| $p$ |  Gini | Entropy (bits) | Entropy / 2 | Misclassification |
|-----------:|------:|---------------:|------------:|------------------:|
|       0.00 | 0.000 |          0.000 |       0.000 |             0.000 |
|       0.10 | 0.180 |          0.469 |       0.234 |             0.100 |
|       0.25 | 0.375 |          0.811 |       0.406 |             0.250 |
|       0.50 | 0.500 |          1.000 |       0.500 |             0.500 |
|       0.75 | 0.375 |          0.811 |       0.406 |             0.250 |
|       0.90 | 0.180 |          0.469 |       0.234 |             0.100 |
|       1.00 | 0.000 |          0.000 |       0.000 |             0.000 |

Shape: Gini and entropy are smooth, strictly concave curves peaking at $p=0.5$. Misclassification is a straight-sided tent (piecewise linear), which is its weakness (§5.3).

## 5.3 Choosing a split

For a split of a node of size $n$ into children of sizes $n_L,n_R$:

$$
\text{Gain}=I(\text{parent})-\Big[\tfrac{n_L}{n}I(\text{left})+\tfrac{n_R}{n}I(\text{right})\Big]
$$

You pick the feature and threshold with the largest gain. With entropy as $I$ this is called **information gain**.

**Why not misclassification error?** It is piecewise linear rather than strictly concave, so it cannot tell apart splits that are clearly different. Take a parent with 400 positives and 400 negatives:

- **Split A:** children $(300,100)$ and $(100,300)$
- **Split B:** children $(200,400)$ and $(200,0)$

Both have 200 errors out of 800, so error is 25% for each. But B creates a pure child. Gini gives A a weighted impurity of $0.375$ and B of $\approx0.333$, so Gini correctly prefers B. Strict concavity rewards producing pure nodes, which makes later splits easier.

**Gini vs entropy in practice:**

- Both are smooth and strictly concave, and they agree on the best split in the large majority of cases. Differences in final accuracy are usually negligible.
- Gini is slightly cheaper, since it needs no logarithm. It is the default in CART and scikit-learn.
- Entropy is a bit more sensitive near the extremes (its slope blows up as $p\to0$), so it reacts more to a small admixture of the minority class.
- If asked which is better, say that it rarely matters, and that tuning depth, leaf size, and pruning matters far more.

## 5.4 Split explorer

<div class="widget" id="w-split" markdown="0">
<div class="wnote" style="margin-top:0">Drag to choose the split position (between two neighboring points):</div>
<div class="controls"><input class="t" max="13" min="1" step="1" style="flex:1;min-width:200px" type="range" value="7"/><span class="tv val" style="min-width:170px"></span></div>
<div class="legend">
<span><i class="dot" style="background:#2a78d6"></i>class 1 (circle)</span>
<span><i style="background:#eb6834"></i>class 0 (square)</span>
</div>
<svg aria-label="One-dimensional points colored by class with a movable split line" class="sv" role="img" viewbox="0 0 680 70" width="100%"></svg>
<div class="metrics">
<div><span>left (class0 / class1)</span><b class="l"></b></div>
<div><span>right (class0 / class1)</span><b class="r"></b></div>
<div><span>Gini gain</span><b class="gg"></b></div>
<div><span>entropy gain (bits)</span><b class="eg"></b></div>
<div><span>error after split</span><b class="mg"></b></div>
</div>
<div class="best wnote"></div>
</div>

The widget slid a threshold along a 1-D feature with 14 labelled points. The data, in order along the axis (0 and 1 are class labels):

position:  1  2  3  4  5  6  7  8  9 10 11 12 13 14
    class:     0  0  0  0  1  0  0  1  1  1  0  1  1  1      (7 zeros, 7 ones)

Parent: Gini $=0.5$, entropy $=1$ bit. Hand-computed results for some split positions (“after point $i$”). Class counts are (class 0, class 1):

| Split after $i$ | Left | Right | Weighted Gini | Gini gain | Weighted entropy | Entropy gain | Errors |
|---------:|--------|--------|---------:|---------:|---------:|---------:|---------:|
| 4 | (4,0) | (3,7) | 0.300 | 0.200 | 0.630 | 0.370 | 3/14 |
| 6 | (5,1) | (2,6) | 0.333 | 0.167 | 0.742 | 0.258 | 3/14 |
| **7** | **(6,1)** | **(1,6)** | **0.245** | **0.255** | **0.592** | **0.408** | **2/14** |
| 8 | (6,2) | (1,5) | 0.333 | 0.167 | 0.742 | 0.258 | 3/14 |
| 11 | (7,4) | (0,3) | 0.364 | 0.136 | 0.743 | 0.257 | 4/14 |

(These were worked by hand for the notes, so treat the third decimal as approximate.)

Observations from the widget:

- The best split is after point 7 under **both** Gini and entropy, so the two criteria agree here.
- Splits after points 4, 6, and 8 all have the same error (3 out of 14, about 21%), yet their Gini gains differ (0.200 vs 0.167). This is the misclassification weakness from §5.3: ties on error that Gini and entropy break correctly.

## 5.5 Candidate splits

- **Continuous feature:** sort the values and consider thresholds at the midpoints between adjacent *distinct* values. With one pass over the sorted data you update the class counts incrementally, so one feature costs $O(n\log n)$ for the sort and $O(n)$ for the scan. Over all $d$ features that is $O(dn\log n)$ per node.
- **Categorical feature with $K$ levels:** there are $2^{K-1}-1$ binary partitions. For binary classification (or regression) you can sort the levels by their class mean and only try $K-1$ cuts, which is provably optimal for Gini, entropy, and squared error.
- **No feature scaling needed.** Splits depend only on the ordering of a feature, so any monotone transform leaves the tree unchanged.

## 5.6 Overfitting, stopping, and pruning

A tree grown until all leaves are pure reaches zero training error and memorizes the noise, so it has high variance.

- **Pre-pruning (early stopping):** limit `max_depth`, require `min_samples_leaf` or `min_samples_split`, or require a minimum impurity decrease. This is simple, but the greedy nature means a useless-looking split might unlock a great one later (as in XOR).

- **Post-pruning, cost-complexity (CART):** grow the full tree $T_0$, then minimize 

    $$
    R_\alpha(T)=R(T)+\alpha\,|T|
    $$

    where $R(T)$ is the training error (or impurity) and $|T|$ is the number of leaves. Larger $\alpha$ gives a smaller tree. The sequence of optimal subtrees is nested, and you choose $\alpha$ by cross-validation (`ccp_alpha` in scikit-learn).

- **Regression trees:** the impurity is the variance (MSE), the leaf value is the mean, and the split criterion is variance reduction.

## 5.7 Interview points

- **Pros:** interpretable, handles mixed feature types, no scaling, captures nonlinearity and interactions, and is fast to predict.
- **Cons:** high variance (small data changes can change the whole tree), axis-aligned boundaries (a diagonal boundary needs a staircase), piecewise-constant predictions that cannot extrapolate, and greedy construction.
- **High-cardinality bias:** information gain favors features with many levels (an ID column perfectly separates the data). C4.5 uses **gain ratio** (gain divided by the split’s own entropy) to correct for this.
- **Impurity-based feature importance** (mean decrease in impurity) is biased toward high-cardinality and continuous features. Prefer permutation importance or SHAP when it matters.
- **Ensembles are the fix for variance:** bagging and random forests average many decorrelated deep trees, and gradient boosting adds many shallow trees sequentially to reduce bias.
- **Missing values:** CART uses surrogate splits, and modern libraries (e.g. XGBoost, LightGBM, newer scikit-learn) learn a default direction for missing values.
- **Class imbalance:** use `class_weight`, and note that Gini-based splits can ignore a small minority class unless you weight or resample.

## 5.8 Practice questions and worked answers

### Q1. Gini and entropy gain

**Parent:** 10 positive, 10 negative, so $p=0.5$.

- Gini $=1-(0.5^2+0.5^2)=0.5$
- Entropy $=1$ bit

**Children** (symmetric): left $(8\text{ pos},2\text{ neg})$ and right $(2\text{ pos},8\text{ neg})$ both have $p=0.8$ or $0.2$, and each carries weight $\frac{10}{20}=0.5$.

**Gini:** 

$$
I_G(\text{child})=1-(0.8^2+0.2^2)=1-0.68=0.32
$$

$$
\text{Gain}_G=0.5-\big[0.5(0.32)+0.5(0.32)\big]=0.5-0.32=\boxed{0.18}
$$

**Entropy:** 

$$
H(\text{child})=-0.8\log_2 0.8-0.2\log_2 0.2=0.8(0.3219)+0.2(2.3219)\approx0.722
$$

$$
\text{Gain}_H=1-0.722\approx\boxed{0.278\text{ bits}}
$$

The two criteria give different numbers (they are on different scales), but both rank this split as informative. They would rank competing splits nearly the same way.

### Q2. High-cardinality bias and gain ratio

**Why gain prefers ID-like features:** an ID column with $n$ distinct values splits the node into $n$ singleton children. Each child is trivially pure, so the weighted child entropy is 0 and the gain is $H(\text{parent})$, the maximum any split could achieve. The feature has no predictive value for new data, since each ID appears once, yet it wins every time. More generally, a feature with many levels can fit chance patterns in the sample, so raw information gain is biased toward it.

**Gain ratio (C4.5):** divide the gain by the entropy of the split itself.

$$
\text{GainRatio}=\frac{\text{Gain}}{\text{SplitInfo}},\qquad\text{SplitInfo}=-\sum_v\frac{n_v}{n}\log_2\frac{n_v}{n}
$$

For the ID feature, $\text{SplitInfo}=\log_2n$, which is large, so the ratio is small. A many-way split is penalized in proportion to how finely it fragments the data.

**Caveats and other remedies:**

- Gain ratio can over-favor features with a very *small* SplitInfo (a highly lopsided split), so C4.5 first restricts to features whose gain is at least average.
- CART’s binary-only splits reduce the problem but do not remove it for features with many levels.
- Practical fixes: drop or hash ID-like columns, group rare categories, set `min_samples_leaf` (so a split cannot create singletons), and rely on pruning and cross-validation.

### Q3. Overfitting and cost-complexity pruning

**Why a fully grown tree overfits:** it keeps splitting until every leaf is pure, so it reaches zero training error even with label noise. Capacity grows with the number of leaves, and deep leaves are estimated from very few samples (often one), so predictions there are noisy. A small change in the training set can change the splits near the root, which cascades into a different tree. That is high variance, with low bias and a large train/test gap.

**Cost-complexity pruning (CART):** define

$$
R_\alpha(T)=R(T)+\alpha\,|T|
$$

where $R(T)$ is the training error (or impurity) and $|T|$ the number of leaves. $\alpha\ge0$ is the price per leaf.

1.  Grow the full tree $T_0$.

2.  For each internal node $t$, compute the “weakest link” value 

    $$
    \alpha_t=\frac{R(t)-R(T_t)}{|T_t|-1}
    $$

    which is the error increase per leaf saved if you collapse the subtree $T_t$ to a single leaf.

3.  Prune the node with the smallest $\alpha_t$ and repeat. This produces a **nested** sequence $T_0\supset T_1\supset\dots\supset\{\text{root}\}$, where each tree is optimal for a range of $\alpha$.
4.  Choose $\alpha$ by $K$-fold cross-validation (the minimum CV error, or the “1-SE rule” for the simplest tree within one standard error of the best), then take the corresponding subtree of the tree grown on all the data.

In scikit-learn this is `ccp_alpha`, and `cost_complexity_pruning_path` gives the candidate values.

### Q4. Continuous thresholds, cost, and scaling

**Number of candidates:** with $n$ distinct values, sort them and consider midpoints between adjacent values, giving $\boxed{n-1}$ thresholds.

**Cost:** sorting takes $O(n\log n)$. A single left-to-right scan updates the class counts incrementally, so the impurity at every threshold is computed in $O(1)$ per step (times $K$ classes), and the scan is $O(nK)$. So **one feature costs $O(n\log n)$ per node**, and all $d$ features cost $O(dn\log n)$. Summed over a level of a balanced tree, the node sizes add up to $n$, so each level costs about $O(dn\log n)$ and the whole tree about $O(dn\log n\cdot\text{depth})$.

Practical speedups: presort features once (instead of per node), or use **histogram-based** splitting (bin each feature into about 256 bins, as in LightGBM and XGBoost-hist), which reduces the per-node cost to $O(n+\text{bins})$ per feature.

**Why no scaling is needed:** a split depends only on the *rank order* of the feature values, because the candidate partitions are “all points below a cut vs. all points above”. Any strictly monotone transformation (standardizing, min-max, $\log$) preserves the order, so it gives exactly the same partitions and the same tree (only the numeric threshold value changes). This contrasts with k-NN, SVMs, and gradient-trained models, which depend on distances or magnitudes.

## 5.9 Assumptions and inductive bias

**Assumptions**

- The label is roughly **piecewise constant over axis-aligned boxes** of feature space.
- A greedy sequence of one-feature splits can discover that structure, so a good split should look informative **on its own** (the first split on a feature must already help).
- Only the **ordering** of a feature matters, not its scale (§5.5).

**Inductive bias**

- Prefers axis-aligned partitions, small trees (through depth limits or pruning), and greedy top-down construction.
- Predictions are constant within a leaf, so the model **cannot extrapolate** beyond the range of the training targets.

**What breaks when violated**

| Violation | Symptom | How to check | Usual fix |
|------------------|------------------|------------------|------------------|
| Diagonal or smooth boundary | Many splits needed, a staircase approximation | A linear model or a rotated feature set (PCA) does much better | Add combined features such as $x_1-x_2$, or use a linear or kernel model |
| Pure interaction structure (XOR) | No single split looks informative, so greedy splitting stalls | Features are individually uncorrelated with the label but jointly predictive | Add interaction features, or use ensembles |
| Deep, unpruned tree | Perfect training accuracy, large train-test gap (§5.6) | Compare training and cross-validated accuracy against depth | Pruning, depth and leaf-size limits |
| High variance generally | Small data changes give a different tree | Retrain on bootstrap samples and compare the trees | Bagging, random forests, boosting (§5.7) |
