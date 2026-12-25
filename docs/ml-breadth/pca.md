# PCA

**Symbols:** $n$ = number of points; $d$ = number of features; $X$ = centred data matrix ($n\times d$); $\Sigma$ = covariance matrix ($d\times d$) $=X^\top X/(n-1)$; $v$ = a unit direction; $\lambda$ = an eigenvalue; $k$ = number of components kept; $z=x^\top v$ = the coordinate of a point along $v$; $\hat x=z\,v$ = its projection (the reconstruction).

## What it does

PCA finds new perpendicular axes, ordered by how much the data varies along them, and keeps the first few.

- **Eigenvectors of $\Sigma$** are the principal axes. Their entries are the **loadings** (each original feature's contribution).
- **Eigenvalues** are the variance of the data along each axis. The sum of all eigenvalues equals the total variance (the trace of $\Sigma$), which PCA redistributes but does not change.

## Two equivalent views

PCA can be described in two ways: **keep the most variance**, or **lose the least in reconstruction**. They are the same problem.

1. Maximise the variance of the data projected onto $v$.
2. Minimise the reconstruction error.

### The picture

![Right triangle formed by the origin, the point x and its projection onto the direction v](img/pca-projection-triangle.png)

- **Purple:** the data point $x$. Its length never changes, whatever direction we choose.
- **Green:** the shadow of $x$ on $v$, which is $\hat x=z\,v$. This is what PCA keeps.
- **Orange:** what is lost, $x-\hat x$, the reconstruction error.

### Why there is a right angle

$\hat x$ is the **closest** point to $x$ on the line along $v$, so $x-\hat x$ is perpendicular to $v$. We can check it, using $v^\top v=1$:

$$
(x-z\,v)^\top v=x^\top v-z\,v^\top v=z-z=0
$$

So Pythagoras applies to each centred point:

$$
\underbrace{\|x\|^2}_{\text{total (fixed)}}=\underbrace{z^2}_{\text{kept}}+\underbrace{\|x-\hat x\|^2}_{\text{lost}}
$$

Since the total is fixed, making $z^2$ larger makes the error smaller.

### Worked example (one point)

$x=(3,1)$ and $v=(1,1)/\sqrt2$.

- $z=x^\top v=4/\sqrt2$, so $z^2=8$.
- $\hat x=z\,v=(2,2)$.
- $x-\hat x=(1,-1)$, so the squared error is $2$.
- Check: $\|x\|^2=10=8+2$.

(This $v$ is also the top eigenvector of the second matrix in [Worked numbers](#worked-numbers) below.)

### All the points together

Add this identity over every point and divide by $n-1$, the same divisor as in $\Sigma$:

$$
\underbrace{\text{total variance}}_{\operatorname{tr}\Sigma\ \text{(constant)}}=\underbrace{v^\top\Sigma\,v}_{\text{variance along }v\ \text{(kept)}}+\underbrace{\text{average squared reconstruction error}}_{\text{lost}}
$$

PCA picks the $v$ that maximises $v^\top\Sigma v$, which therefore also minimises the error. That $v$ is the eigenvector of $\Sigma$ with the largest eigenvalue.

With $k$ components, the average squared error is the sum of the discarded eigenvalues:

$$
\text{average squared error}=\lambda_{k+1}+\dots+\lambda_d
$$

So maximising variance and minimising reconstruction error are the same optimisation, and the explained-variance percentages used to choose $k$ below are exactly one minus the reconstruction error as a fraction of the total.

## Why variance concentrates in a few components

The ordering is by construction (best direction first), and how lopsided the eigenvalues are depends on the data. Correlated features give a cigar-shaped cloud with variance on one axis. Uncorrelated features with equal variance give a round cloud and no compression.

## Practical steps

- **Before PCA:** centre each feature; standardise when features have different units; fit on training data only (fitting on everything is leakage).
- **Choosing $k$:** cumulative explained variance (about 90 to 95%), the scree-plot elbow, or downstream performance.

## Limits

- Linear only.
- **Variance is not relevance:** the bot signal can sit in a low-variance direction, and PCA ignores labels.
- Outliers inflate variance.
- Components are blends of all features, so they are hard to interpret. PCA drops directions of low variance, not original features.

## Bot-detection uses

- Compress and denoise before clustering (see [high dimensions](clustering.md#6-high-dimensions)).
- Reconstruction error as an anomaly score: PCA is a linear autoencoder (see [Q10](anomaly-detection.md#mock-q10-autoencoder-anomaly-detection)). Fit PCA on normal transactions only; a transaction with a large reconstruction error $\|x-\hat x\|^2$ does not follow the usual correlations, so it can be flagged as an anomaly.
- Prefer an autoencoder or UMAP for non-linear structure, embeddings or truncated SVD for sparse categorical features, and supervised methods when labels exist.

## Worked numbers

| $\Sigma$ | Eigenvalues | Eigenvectors | Explained variance |
|---|---|---|---|
| $\begin{pmatrix}9&0\\0&1\end{pmatrix}$ | 9 and 1 | the original axes | 90% and 10%; keep PC1 for 90% |
| $\begin{pmatrix}4&3\\3&4\end{pmatrix}$ | 7 and 1 | $(1,1)/\sqrt2$ and $(1,-1)/\sqrt2$ | 87.5% and 12.5% |

For the second matrix, the eigenvalues are $4\pm3$, and the total variance is $4+4=8=7+1$.
