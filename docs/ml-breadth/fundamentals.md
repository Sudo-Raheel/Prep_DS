# Fundamentals

## Mock Q1. Underfitting vs overfitting

*Score 3/5.* How do you detect and fix each?

**Model answer**

- **Underfitting** is high bias. The model is too simple to capture the pattern, so it cannot even fit the training data well (for example, a linear model on non-linear data).
- **Overfitting** is high variance. The model memorizes the training data, including its noise, so it fails to generalize to new data. (Do not say "generalizes too well to training data".)
- **Detect underfitting:** training error is high and validation error is also high, with a small gap between them.
- **Detect overfitting:** training error is low and validation error is much higher (a large gap). Validation loss usually bottoms out and then rises while training loss keeps falling.
- **Fix underfitting:** more expressive model, better or more features, train longer, reduce regularization, more boosting rounds.
- **Fix overfitting:** more training data, simpler model (fewer layers, shallower trees, pruning), regularization (L1 or L2), dropout, early stopping, data augmentation, bagging.
- **Learning curves** plot training and validation error against training-set size.
    - High bias: both curves converge to a high error, and more data does not help.
    - High variance: a large gap between the curves, and more data helps.

!!! question "Follow-up (4/5)"
    Training error 2%, validation error 15%, and you get 10 times more data. What happens to each number?

    - Training error goes **up** slightly: the model can no longer memorize every point.
    - Validation error goes **down**: parameters are estimated from many more examples, so noise in any single one matters less.
    - The gap closes from both sides, and both settle near a level set by the model's bias and the irreducible noise.
    - With 14% training and 15% validation, the model has high bias, so more data does not help. You need a more expressive model or better features.

See also [Overfitting](../deep-learning/overfitting.md) in the deep learning section, which has an interactive figure.

## Mock Q2. L1 vs L2 regularization

*Score 4/5, then 3/5 on the follow-up.* Why does L1 give sparse solutions?

Symbols: $w$ are the weights, $\lambda$ (lambda) is the regularization strength, the **L1 norm** is $\sum|w_i|$, the **squared L2 norm** is $\sum w_i^2$.

**Model answer**

- L1 (lasso) adds $\lambda\sum_i|w_i|$ to the loss. L2 (ridge) adds $\lambda\sum_i w_i^2$.
- **Geometry.** Penalizing the loss is equivalent (via a Lagrange multiplier) to minimizing the loss subject to a budget: $\sum|w_i|\le t$ for L1, $\sum w_i^2\le t$ for L2. The L1 budget region is a diamond (in 2-D), the L2 region is a circle. The loss contours are ellipses growing from their centre. The ellipse first touches the region where it sticks out most. For the diamond that is a corner, which lies on an axis, where some weight is exactly zero. A circle has no corners, so the contact point is off-axis and all weights stay non-zero but small.
- **Gradient (subgradient) view.** The L1 penalty's derivative is $\lambda\,\text{sign}(w)$, constant in size, so every update subtracts the same amount (learning rate $\times\lambda$) from the weight's magnitude no matter how small it is, and a small weight can reach exactly zero. The L2 derivative is $2\lambda w$, which shrinks as $w$ shrinks, so the weight approaches zero but never reaches it.
- **At exactly zero** the absolute value has a corner, so there is no single derivative; any value in $[-1,1]$ is a valid subgradient. A weight stays at zero if the loss's own gradient for it is smaller in size than $\lambda$. That is the exact condition for a sparse solution.
- With plain gradient descent the weight bounces around zero with a constant step, so practical lasso solvers use **soft-thresholding** (a proximal step) that sets it to exactly zero when it crosses.
- **Bayesian view:** L2 corresponds to a Gaussian prior on the weights, L1 to a Laplace prior, which is sharply peaked at zero.
- Large weights are one symptom of overfitting, but "weights become too high" is a heuristic; regularization limits model complexity.

See [Regularization](../classical-ml/linear-regression.md#17-regularization-ridge-lasso-elastic-net) in the linear regression chapter and [MLE and MAP](../probability/mle-map.md) for the prior view.
