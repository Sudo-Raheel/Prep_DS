# Q15. Loss functions

Symbols: $r=y-\hat y$ is the residual; $\delta$ (delta) is a threshold; $c$ is a single predicted value. The deep learning section has [interactive figures](../deep-learning/loss-functions.md) for these losses.

## MSE vs MAE

MSE squares errors, so its gradient grows with the error and outliers dominate; the fit is pulled toward outliers (not removed). MAE has gradient $\pm1$ whatever the error, so each point gets one vote. MAE has a kink at 0 and a constant step size near the optimum (it oscillates with a fixed learning rate).

**Why the minimizer is the mean for MSE and the median for MAE** (a single value $c$, points $y_1,\dots,y_n$):

- MSE: $\dfrac{d}{dc}\sum(y_i-c)^2=-2\sum(y_i-c)=0$ gives $c=$ mean.
- MAE: $\dfrac{d}{dc}\sum|y_i-c|=(\#\text{points below }c)-(\#\text{points above }c)=0$ gives $c=$ median.
- **Example** $1,2,3,400$: median 2.5 (any value between 2 and 3), mean 101.5.
- **Physics picture:** MSE is springs (force proportional to distance, balance = centre of mass); MAE is constant forces (balance = equal counts).
- MSE corresponds to Gaussian noise (maximum likelihood), MAE to Laplace noise.

## Huber

$$\ell_\delta(r)=\begin{cases}\tfrac12r^2 & |r|\le\delta,\\[2pt] \delta\big(|r|-\tfrac12\delta\big) & |r|>\delta.\end{cases}$$

Quadratic for small errors (smooth, gradient shrinks near the optimum), linear for large (gradient capped at $\delta$). The two pieces join smoothly at $|r|=\delta$. Large $\delta$ behaves like MSE; small $\delta$ like MAE.

With $\delta=1$: $r=0.5$ gives 0.125; $r=5$ gives 4.5 (versus squared $\tfrac12\cdot25=12.5$). On $1,2,3,400$ with $\delta=1$ the best $c$ is 2.5 (the outlier pulls with strength at most $\delta$).

## Hinge

Labels $y\in\{-1,+1\}$; raw score $s$; **margin** $=y\,s$;

$$\ell=\max(0,\,1-y\,s).$$

Zero when the margin is at least 1 (correct and confident), linear when inside the margin or wrong. The gradient is $-y\,x$ for margin $<1$ and 0 otherwise, so only margin violators (support vectors) matter. For $y=+1$: $s=2$ gives 0, $s=0.5$ gives 0.5, $s=-1$ gives 2.

Soft-margin SVM objective: $\tfrac12\|w\|^2+C\sum\text{hinge}$ ($C$ trades margin width against violations; large $C$ fits training tightly). Hinge reaches exactly zero and gives no probabilities; log loss never reaches zero and gives probabilities. See [SVM](../classical-ml/svm.md).

## Robustness

- MAE and Huber for regression outliers.
- For classification, log loss is sensitive to noisy labels (unbounded loss on confident mistakes); bounded or clipped losses and label smoothing are more robust.
- **Focal loss can hurt with noisy labels**, because mislabeled points look "hard".
