# 5. Batch normalization

## 5.1 Symbols

| Symbol | Name | Meaning |
|------------------------|------------------------|------------------------|
| $m$ | batch size | number of examples in the minibatch |
| $x_i$ | input value | the value of one particular unit (one feature) for example $i$ in the batch, before normalization. Usually the pre-activation $z$ |
| $\mu_B$ | batch mean | $\frac1m\sum_ix_i$ |
| $\sigma_B^2$ | batch variance | $\frac1m\sum_i(x_i-\mu_B)^2$ |
| $\epsilon$ | epsilon | a tiny constant ($10^{-5}$) so we never divide by 0 |
| $\hat x_i$ | normalized value | $x_i$ shifted and scaled to mean 0 and variance 1 |
| $\gamma$ | scale | learnable; lets the network undo or tune the normalization |
| $\beta$ | shift | learnable; same job (not to be confused with momentum’s $\beta$) |
| $y_i$ | output | what the layer passes on |
| $\mu_{\text{run}},\sigma^2_{\text{run}}$ | running statistics | moving averages of $\mu_B,\sigma_B^2$, used at inference |
| $\alpha$ | running-average momentum | how fast the running statistics update (0.1 by default in PyTorch) |

Everything below is for one unit across the batch. A layer with 128 units does this 128 times independently, each with its own $\gamma,\beta$.

## 5.2 Forward pass (training)

$$
\mu_B=\frac1m\sum_{i=1}^mx_i,\qquad\sigma_B^2=\frac1m\sum_{i=1}^m(x_i-\mu_B)^2,\qquad\hat x_i=\frac{x_i-\mu_B}{\sqrt{\sigma_B^2+\epsilon}},\qquad y_i=\gamma\,\hat x_i+\beta.
$$

Two things to notice. $\hat x$ always has mean 0 and variance 1 (up to $\epsilon$), whatever the input looked like. And $\gamma,\beta$ let the network recover any mean and scale it prefers: with $\gamma=\sqrt{\sigma_B^2+\epsilon}$ and $\beta=\mu_B$ it recovers the identity. So normalizing doesn’t reduce what the layer can represent.

Interactive figure: how $\hat x$ ignores the input’s shift and scale.

<div class="widget" id="w-dl-bn" markdown="0">
<div class="controls">
<label>Input shift <input class="a" max="5" min="-5" step="0.5" style="width:100px" type="range" value="3"/><span class="ao val">3</span></label>
<label>Input scale <input class="b" max="3" min="0.2" step="0.1" style="width:100px" type="range" value="2"/><span class="bo val">2</span></label>
<label>gamma <input class="c" max="3" min="0.2" step="0.1" style="width:100px" type="range" value="1"/><span class="co val">1</span></label>
<label>beta <input class="d" max="2" min="-2" step="0.5" style="width:100px" type="range" value="0"/><span class="do val">0</span></label>
</div>
<canvas aria-label="Three horizontal number lines. Top: raw inputs with chosen shift and scale. Middle: normalized values always centered at zero with unit spread. Bottom: after gamma and beta." class="cv" role="img"></canvas>
<p class="wnote out"></p>
</div>

## 5.3 Backward pass (the derivation)

Given $\partial\mathcal L/\partial y_i$ for all $i$ in the batch, we need $\partial\mathcal L/\partial x_i$, $\partial\mathcal L/\partial\gamma$ and $\partial\mathcal L/\partial\beta$. Write $s=\sqrt{\sigma_B^2+\epsilon}$ and $d_i=\partial\mathcal L/\partial\hat x_i$.

**Parameters.** Since $y_i=\gamma\hat x_i+\beta$:

$$
\frac{\partial\mathcal L}{\partial\gamma}=\sum_i\frac{\partial\mathcal L}{\partial y_i}\hat x_i,\qquad\frac{\partial\mathcal L}{\partial\beta}=\sum_i\frac{\partial\mathcal L}{\partial y_i},\qquad d_i=\gamma\frac{\partial\mathcal L}{\partial y_i}.
$$

**Through the normalization.** The variable $x_i$ affects $\hat x_i$ directly. It also changes $\mu_B$ and $\sigma_B^2$ and so every other $\hat x_j$. Three paths:

1.  *Variance path.* $\partial s^{-1}/\partial\sigma_B^2=-\tfrac12(\sigma_B^2+\epsilon)^{-3/2}$, so $\dfrac{\partial\mathcal L}{\partial\sigma_B^2}=-\tfrac12s^{-3}\sum_jd_j(x_j-\mu_B)$.
2.  *Mean path.* Through the direct term, $\partial\hat x_j/\partial\mu_B=-1/s$. Through the variance, $\partial\sigma_B^2/\partial\mu_B=-\frac2m\sum_j(x_j-\mu_B)=0$. So $\dfrac{\partial\mathcal L}{\partial\mu_B}=-\dfrac1s\sum_jd_j$.
3.  *Combine,* using $\partial\sigma_B^2/\partial x_i=\frac2m(x_i-\mu_B)$ and $\partial\mu_B/\partial x_i=\frac1m$:

$$
\frac{\partial\mathcal L}{\partial x_i}=\frac{d_i}{s}+\frac{\partial\mathcal L}{\partial\sigma_B^2}\frac{2(x_i-\mu_B)}m+\frac{\partial\mathcal L}{\partial\mu_B}\frac1m.
$$

Now substitute $x_j-\mu_B=s\,\hat x_j$ and simplify:

$$
\boxed{\ \frac{\partial\mathcal L}{\partial x_i}=\frac1{m\,s}\Big[m\,d_i-\sum_jd_j-\hat x_i\sum_jd_j\hat x_j\Big]\ }
$$

**Reading the formula.** The gradient reaching $x$ is the incoming gradient $d$, minus its batch mean, minus its projection onto $\hat x$. So the gradient is orthogonal to the all-ones direction and to the $\hat x$ direction, because the output can’t change when you shift or rescale the input. And it is divided by $s$: the larger the input’s spread, the smaller the gradient to the layers below, a built-in learning-rate adaptation per layer.

## 5.4 Training versus inference

At inference the batch may be of size 1, and an example’s prediction must not depend on what else is in the batch. So we use running statistics collected during training:

$$
\mu_{\text{run}}\leftarrow(1-\alpha)\,\mu_{\text{run}}+\alpha\,\mu_B,\qquad\sigma^2_{\text{run}}\leftarrow(1-\alpha)\,\sigma^2_{\text{run}}+\alpha\,\sigma_B^2.
$$

(PyTorch stores the unbiased batch variance, with $m/(m-1)$.) Inference computes $y=\gamma\dfrac{x-\mu_{\text{run}}}{\sqrt{\sigma^2_{\text{run}}+\epsilon}}+\beta$, a fixed affine map per unit that can be folded into the preceding linear or conv layer, at no deployment cost.

|  | Training | Inference |
|------------------------|------------------------|------------------------|
| Statistics | the current batch’s $\mu_B,\sigma_B^2$ | the stored $\mu_{\text{run}},\sigma^2_{\text{run}}$ |
| Updates running stats | yes | no |
| Depends on other examples | yes | no |

## 5.5 Why it helps

- **Larger learning rates and faster training** (the observed effect). The original paper’s explanation was “internal covariate shift” (each layer’s input distribution keeps moving as earlier layers change). Later work (Santurkar et al., 2018) argues the main benefit is a smoother, better-conditioned loss landscape, not the covariate-shift story. The cause is still debated.
- **Less sensitivity to initialization and weight scale.** Rescaling the weights before BN doesn’t change the output.
- **Mild regularization.** Each example’s output depends on its random batch-mates, which adds noise like dropout.
- **Placement.** Typically Linear/Conv → BN → activation. The preceding bias is then redundant (BN subtracts the mean), and $\beta$ takes over its role.
- **In conv layers,** statistics are per channel over the batch and all spatial positions, so a layer with $C$ channels has $C$ values of $\gamma,\beta$.

## 5.6 LayerNorm, the alternative

LayerNorm normalizes across the features of a single example instead of across the batch: $\mu=\frac1N\sum_jx_j$, $\sigma^2=\frac1N\sum_j(x_j-\mu)^2$, $y_j=\gamma_j\dfrac{x_j-\mu}{\sqrt{\sigma^2+\epsilon}}+\beta_j$.

|  | BatchNorm | LayerNorm |
|------------------------|------------------------|------------------------|
| Normalizes over | the batch (per feature) | the features (per example) |
| Depends on batch size | yes (bad for small $m$) | no |
| Train and inference behave differently | yes (running stats) | no, identical |
| Typical use | CNNs | transformers, RNNs, variable-length sequences |

## 5.7 Assumptions and inductive bias

|  | Batch normalization |
|------------------------------------|------------------------------------|
| Assumes | batch statistics are a good estimate of the population’s, so the batch must be large enough and reasonably i.i.d. |
| Bias it adds | a preference for well-scaled, zero-centered activations at every layer. The function becomes invariant to weight scale and to input shift per layer |
| Fails when | batches are tiny (e.g. $m=1$ or 2) or non-i.i.d. (a batch of one class), or when training and inference distributions differ so the running statistics are wrong |
| Interacts badly with | dropout before it (variance shift), and sequence models with varying lengths |
| Cost | extra memory and time in training, plus the train/eval discrepancy to remember |

## 5.8 Check your understanding, with answers

**Q1. Forward pass.** $x=(2,4,6,8)$, $\gamma=2$, $\beta=1$, $\epsilon=0$. $\mu_B=5$. $\sigma_B^2=\frac{9+1+1+9}4=5$, so $\sigma_B=2.2361$. $\hat x=\frac{(-3,-1,1,3)}{2.2361}=(-1.3416,\ -0.4472,\ 0.4472,\ 1.3416)$. $y=2\hat x+1=(-1.6833,\ 0.1056,\ 1.8944,\ 3.6833)$. Check: $\hat x$ has mean 0 and variance 1; $y$ has mean $\beta=1$ and variance $\gamma^2=4$.

**Q2. Invariance to $x\to ax+b$ ($a>0$).** The new mean is $a\mu+b$, the deviations are $a(x_i-\mu)$, and the new standard deviation is $a\sigma$, so $\hat x'_i=\frac{a(x_i-\mu)}{a\sigma}=\hat x_i$. Implications: a bias in the layer before BN adds the same constant to every example and is removed exactly, so it does nothing (use `bias=False`); $\beta$ plays that role after the normalization. If the previous layer’s weights are multiplied by 10 (zero bias), its output becomes $10z$, i.e. $a=10$, and BN’s output is unchanged (up to the tiny $\epsilon$ effect). The gradient with respect to those weights scales as $1/10$ in compensation, so large weights get a smaller effective learning rate automatically.

**Q3. Parameter counts.** Fully connected, 128 units: learnable $\gamma,\beta$ = $128+128=256$; buffers $\mu_{\text{run}},\sigma^2_{\text{run}}$ = 256 (plus one scalar step counter in PyTorch). Conv with 64 channels: learnable $64+64=128$, buffers 128, independent of image size. Only $\gamma,\beta$ receive gradients; the running statistics are updated by the moving-average rule.

**Q4. Gradient orthogonality.** From the boxed formula, with $\sum_i\hat x_i=0$ and $\sum_i\hat x_i^2=m$:

$$
\sum_i\frac{\partial\mathcal L}{\partial x_i}=\frac1{ms}\Big[m\sum_id_i-m\sum_jd_j-\Big(\sum_i\hat x_i\Big)\sum_jd_j\hat x_j\Big]=0,
$$

$$
\sum_i\hat x_i\frac{\partial\mathcal L}{\partial x_i}=\frac1{ms}\Big[mS-\Big(\sum_i\hat x_i\Big)\sum_jd_j-\Big(\sum_i\hat x_i^2\Big)S\Big]=\frac1{ms}\big[mS-0-mS\big]=0,\quad S=\sum_jd_j\hat x_j.
$$

This is the invariance of Q2 seen from the gradient side: the output can’t change under a shift (the all-ones direction) or a rescale (the $\hat x$ direction), so the gradient has no component along them.

**Q5. Batch size 1.** For a fully connected unit with $m=1$: $\mu_B=x$ and $\sigma_B^2=0$, so $\hat x=0$ for every input. The output is the constant $\beta$ and all information about the input is destroyed, so the network can’t learn. (Conv layers still see $H\times W$ values per channel and degrade less, but small batches still give noisy statistics.) Why not use the current batch’s statistics at inference: the prediction would depend on whichever other examples share the batch; at deployment you often score one example at a time, which brings back $\hat x=0$; and the model was trained assuming normalization by stable statistics. So inference uses the running averages, a fixed estimate of the population statistics. This is also why a distribution shift between training and test can make BN models misbehave.

**Q6. Interview.** *BatchNorm or LayerNorm for a transformer?* LayerNorm: sequences have variable length and padding, so batch statistics over tokens would mix real and padded positions; large models train with small per-device batches where batch statistics are noisy; LayerNorm computes the same function in training and inference; and each token is normalized on its own. *Why can the learning rate be larger with BN?* (1) Activations stay in a controlled range, so a large step in one layer can’t blow up everything after it and units don’t saturate. (2) The scale invariance of Q2: gradients shrink as weights grow, which stabilizes the effective step. (3) Per Santurkar et al., the loss surface becomes smoother and more predictable, so the gradient stays a reliable guide for longer steps. The exact mechanism is debated.
