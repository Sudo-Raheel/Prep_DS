# PCA

**Symbols:** $n$ = number of points; $d$ = number of features; $X$ = centred data matrix ($n\times d$); $\Sigma$ = covariance matrix ($d\times d$) $=X^\top X/(n-1)$; $v$ = a unit direction; $\lambda$ = an eigenvalue.

## What it does

PCA finds new perpendicular axes, ordered by how much the data varies along them, and keeps the first few.

- **Eigenvectors of $\Sigma$** are the principal axes. Their entries are the **loadings** (each original feature's contribution).
- **Eigenvalues** are the variance of the data along each axis. The sum of all eigenvalues equals the total variance (the trace of $\Sigma$), which PCA redistributes but does not change.

## Two equivalent views

1. Maximise the variance of the data projected onto $v$.
2. Minimise the reconstruction error.

For each centred point, $\|x\|^2=z^2+\|\text{residual}\|^2$, where $z=x\cdot v$ is its coordinate along $v$. Averaged over points:

$$\underbrace{\text{variance along }v}_{\text{kept}}+\underbrace{\text{reconstruction MSE}}_{\text{lost}}=\text{total variance (a constant)}.$$

So maximising variance and minimising reconstruction error are the same optimisation.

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
- Reconstruction error as an anomaly score: PCA is a linear autoencoder (see [Q10](anomaly-detection.md#mock-q10-autoencoder-anomaly-detection)).
- Prefer an autoencoder or UMAP for non-linear structure, embeddings or truncated SVD for sparse categorical features, and supervised methods when labels exist.

## Worked numbers

| $\Sigma$ | Eigenvalues | Eigenvectors | Explained variance |
|---|---|---|---|
| $\begin{pmatrix}9&0\\0&1\end{pmatrix}$ | 9 and 1 | the original axes | 90% and 10%; keep PC1 for 90% |
| $\begin{pmatrix}4&3\\3&4\end{pmatrix}$ | 7 and 1 | $(1,1)/\sqrt2$ and $(1,-1)/\sqrt2$ | 87.5% and 12.5% |

For the second matrix, the eigenvalues are $4\pm3$, and the total variance is $4+4=8=7+1$.
