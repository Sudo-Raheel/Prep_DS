# Gradient boosted trees and ensembles

## Q19. Gradient boosted trees (taught in six parts)

Symbols: $F_m(x)$ the model after $m$ trees; $\nu$ (nu) shrinkage (learning rate); $g_i=\partial\ell/\partial F$ (gradient) and $h_i=\partial^2\ell/\partial F^2$ (curvature) for example $i$; $w_j$ the leaf value; $G_j=\sum g_i$, $H_j=\sum h_i$ over the examples in leaf $j$; $\lambda$ the L2 penalty on leaf values; $\gamma$ (gamma) the penalty per leaf; $T$ the number of leaves.

### 1. The idea

$F_0$ = a constant (the mean of $y$). Repeat: compute residuals $y-F$, fit a small tree to them, set $F\leftarrow F+\nu\cdot\text{tree}$.

**Example.** $y=3,5,9,11$; $F_0=7$; residuals $-4,-2,2,4$; a stump gives leaves $-3$ and $+3$; $F_1=4,4,10,10$; the next tree fits the new residuals $-1,+1,-1,+1$.

Random forests average deep independent trees (cuts variance); boosting adds shallow trees sequentially (cuts bias).

### 2. Why "gradient"

For squared loss, $-\partial\ell/\partial F$ is the residual, so boosting is gradient descent in function space: fit a tree to the negative gradients (pseudo-residuals) and step.

| Loss | Pseudo-residual (negative gradient) |
|---|---|
| Squared | $y-F$ |
| Absolute | $\text{sign}(y-F)$ |
| Huber | a clipped residual |
| Binary log loss ($F$ = log-odds, $p=\sigma(F)$) | $y-p$ |

For log loss: $y=1$ with $p=0.2$ gives $+0.8$; $y=0$ with $p=0.2$ gives $-0.2$. Only the loss changes, not the machinery.

### 3. Shrinkage, depth, number of trees

- Small $\nu$ needs more trees (halving $\nu$ roughly doubles the trees) and generalizes better because no single tree overreacts. Use small $\nu$, many trees, and early stopping on a validation set.
- Depth $d$ allows interactions of up to $d$ features (stumps are additive); deeper trees overfit sooner.
- Other regularizers: row and column subsampling, minimum child weight, L2 on leaves, minimum gain.

### 4. XGBoost objective (second order)

$$\sum_i\ell\big(y_i,F_i+f(x_i)\big)+\gamma T+\tfrac12\lambda\sum_jw_j^2.$$

Taylor-expand: $\ell\approx\ell(y,F)+g\,f+\tfrac12h\,f^2$. Grouped by leaf this is $\sum_j\big[G_jw_j+\tfrac12(H_j+\lambda)w_j^2\big]$. Minimizing gives

$$w_j=-\frac{G_j}{H_j+\lambda}$$

(a Newton step per leaf).

- **Squared loss:** $g=-\text{residual}$, $h=1$, so the leaf value is the mean residual shrunk by $\lambda$ (residuals $2,4,6$: $\lambda=0$ gives 4, $\lambda=3$ gives 2).
- **Log loss:** $g=p-y$, $h=p(1-p)$. A leaf with $y=1,1,0$ at $p=0.5$ gives $w\approx0.67$ ($\lambda=0$), so $p$ becomes $\sigma(0.67)\approx0.66$.

### 5. Split gain

$$\text{Gain}=\tfrac12\left[\frac{G_L^2}{H_L+\lambda}+\frac{G_R^2}{H_R+\lambda}-\frac{(G_L+G_R)^2}{H_L+H_R+\lambda}\right]-\gamma.$$

Scan sorted thresholds per feature, accumulate $G$ and $H$, take the best; split only if the gain is positive ($\gamma$ acts as pruning).

**Example** (residuals $-4,-2,2,4$; $\lambda=\gamma=0$): the middle split has gain 18, the 1|234 split has gain $\approx10.7$; with $\gamma=20$ the middle split would not happen ($18-20<0$).

Internal nodes hold the feature and threshold; leaves hold a real-valued output (a log-odds contribution in classification). Missing values try both sides and learn a default direction.

### 6. Classification and boundary

$p=\sigma\big(F_0+\nu\sum\text{leaf values}\big)$, where $F_0$ = the base-rate log-odds; the sigmoid is applied once to the sum. The boundary is a union of axis-aligned regions (a staircase), with no extrapolation.

- **Imbalance.** `scale_pos_weight` or sample weights multiply positives' $g$ and $h$. Probabilities become biased (recalibrate), use PR-AUC, and note that extreme weights overfit.
- **Noisy labels.** Boosting is sensitive to them (large pseudo-residuals keep being chased). Mitigate with shrinkage, early stopping, minimum Hessian per leaf, subsampling, and cleaning.

### The libraries

| Library | Key ideas |
|---|---|
| **XGBoost** | Second-order, regularized, level-wise growth, handles missing values |
| **LightGBM** | Histogram-based, leaf-wise growth (controlled by number of leaves), gradient-based one-side sampling, exclusive feature bundling, native categoricals |
| **CatBoost** | Ordered boosting and ordered target statistics (avoid target leakage), symmetric trees |

**Why they win on tabular data:** meaningful heterogeneous columns, no scaling needed, natural handling of missing values, irrelevant features and non-smooth targets, and fast training and serving (a strong low-latency baseline for bot detection).

**Assumptions and inductive bias.** An additive model of shallow trees; piecewise-constant and axis-aligned; a bias toward low-order interactions.

## Q20. Bagging vs boosting vs stacking

*Skipped in the mock; one-liners.*

- **Bagging** reduces variance (parallel, independent, deep trees).
- **Boosting** reduces bias (sequential, shallow trees).
- **Stacking** trains diverse base models and a meta-model (often logistic regression) on their **out-of-fold** predictions, to avoid leakage. It reduces bias and variance through diversity, at a cost in complexity and latency.
