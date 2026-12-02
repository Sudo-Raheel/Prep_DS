# Dropout and normalization

Both questions were taught first, because the answer was "not sure". Full derivations and interactive figures are in [Dropout](../deep-learning/dropout.md) and [Batch normalization](../deep-learning/batch-normalization.md).

## Mock Q3. Dropout

*Taught first, then 4/5.* What is it, and does anything change at inference?

- **What it is.** During training, at every step (every mini-batch, not every epoch), randomly switch off each neuron in a layer with some probability (for example 20%). A switched-off neuron outputs zero for that step and gets no gradient. A different random set is switched off each step.
- **Why it helps.**
    1. *Co-adaptation:* neurons cannot rely on specific partners because any partner may be missing, so each neuron must learn something useful on its own.
    2. *Ensemble view:* each step trains a different thinned sub-network; the full network behaves like an average of many sub-networks, which reduces variance.
- **At inference** dropout is switched off. All neurons are on and there is no randomness. That creates a scale mismatch: in training the next layer saw on average only the keep probability (say 0.8) times the full signal, but at inference it would see 1.0 times.
- **Older formulation** (no scaling in training): at inference multiply the outgoing weights by the keep probability. Check: keep probability 0.5, a neuron outputs 10. In training the next layer sees 10 half the time and 0 half the time, so 5 on average. At inference the weight is halved, so the contribution is 5 every time.
- **Inverted dropout** (what libraries use): divide the surviving outputs by the keep probability during training, and do nothing at inference.
- In code, switch to evaluation mode (`model.eval()` in PyTorch), or dropout stays on at inference.
- Used mostly in fully connected layers, and in transformers on the attention weights and feed-forward outputs.

!!! tip "Mnemonic"
    Older method: drop in training, scale by the keep probability at inference. Inverted method: scale by $1/\text{keep probability}$ in training, nothing at inference.

**Assumptions and inductive bias.** Assumes the useful signal is redundant enough that the network can still work with part of its units missing. Biases the network toward distributed representations.

## Mock Q4. Batch normalization vs layer normalization

*Taught first, 3/5.*

Symbols: $\hat x$ is the normalized value, $\mu$ (mu) the mean, $\sigma^2$ (sigma squared) the variance, $\varepsilon$ (epsilon) a tiny constant (about $10^{-5}$) to avoid dividing by zero, $\gamma$ (gamma) a learnable scale, $\beta$ (beta) a learnable shift.

$$\hat x=\frac{x-\mu}{\sqrt{\sigma^2+\varepsilon}},\qquad y=\gamma\,\hat x+\beta.$$

- **Why normalize inside a network.** Values drifting to very large or very small ranges make gradients unstable and force tiny learning rates. Re-centring and rescaling keeps training stable and tolerates higher learning rates. $\gamma$ and $\beta$ let the network undo the normalization if that works better.
- **Picture a table:** each row is an example in the batch, each column is a feature.
    - **Batch normalization:** $\mu$ and $\sigma^2$ are computed **down each column**: one feature across all examples in the batch.
    - **Layer normalization:** $\mu$ and $\sigma^2$ are computed **along each row**: one example across all its features.
- **Training vs inference.**
    - Batch norm in training uses the current batch's own mean and variance (noisy, different for each batch). It also keeps running averages: running mean $=m\cdot(\text{old running mean})+(1-m)\cdot(\text{current batch mean})$, where $m$ is a momentum such as 0.9, and the same for variance. At inference it uses those stored running averages as fixed numbers. So it computes differently in training and inference.
    - Layer norm uses only the example's own features in both cases, so it behaves identically.
- **Why layer norm for transformers and sequences.** Variable lengths and padding make batch statistics meaningless; small batches make them noisy; there are no running averages, so no train/inference mismatch.
- **Which is preferred?** It depends. Batch norm is classic for convolutional networks with large batches. Layer norm is the default for transformers and sequences. Group normalization (averages over groups of channels per example) is used when batches are small.

!!! tip "One-line version"
    Batch norm uses batch statistics in training and stored running averages at inference; layer norm uses each example's own statistics both times.
