# Optimization and training

## Q21. Vanishing and exploding gradients

By the chain rule the gradient at an early layer is a **product** of per-layer factors (about a weight times an activation derivative). Factors below 1 make it shrink exponentially with depth; above 1 make it explode. The sigmoid slope is at most 0.25, so ten layers give up to $0.25^{10}\approx10^{-6}$. There is an [interactive figure](../deep-learning/backpropagation.md) in the Backpropagation chapter.

- **Exploding** comes from large weights (and from recurrent networks multiplying the same matrix every step), not from the sigmoid. Symptoms: loss spikes or NaN.
- **Vanishing:** early layers barely learn.

**Fixes**

- **ReLU** (slope 1 for positive inputs; watch for "dying ReLU"; GELU and leaky variants).
- **Initialization.** Xavier/Glorot for sigmoid and tanh, with variance $\approx1/\text{average of fan-in and fan-out}$; He for ReLU, with variance $2/\text{fan-in}$.
- **Residual connections.** $y=x+F(x)$ gives $\partial y/\partial x=I+\partial F/\partial x$, a direct gradient path.
- **Normalization** (see [Dropout and normalization](dropout-and-normalization.md)).
- **Gradient clipping.** If $\|g\|>c$, rescale to norm $c$.
- **Gated cells** (LSTM, GRU) for recurrent networks.

## Q22. Gradient descent, SGD, mini-batch; batch size and learning rate

**Update:** $\theta_t=\theta_{t-1}-\eta\,\nabla L(\theta_{t-1})$, where $\eta$ (eta) is the learning rate and $\nabla L$ the gradient of the loss with respect to the weights $\theta$.

- **Batch GD** uses all data per update; **SGD** (strict) uses one example; **mini-batch** uses a small batch (32 to 512), which is what deep learning usually calls "SGD".
- **Curvature** is the second derivative (the Hessian in many dimensions): how fast the slope itself changes. Gradient descent uses only the slope, not the curvature. The noise of mini-batches helps escape sharp minima and saddle points.
- **Learning rate.** Too large oscillates or diverges; too small is slow or stalls. Use warm-up and decay.
- **Batch size $B$.** Gradient-noise variance falls roughly like $1/B$.
    - Large batches: smoother, parallel-friendly, fewer updates per epoch, tend toward sharper minima unless $\eta$ is raised (the linear scaling rule: multiply $\eta$ by $k$ when multiplying $B$ by $k$, with warm-up).
    - Small batches: noisier, a mild regularizer, less hardware-efficient.

For momentum, Adam and why second-order methods are not used, see [Adam vs SGD](adam-vs-sgd.md).
