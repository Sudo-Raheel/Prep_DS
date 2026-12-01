# 3. SGD vs Adam

## 3.1 Symbols

| Symbol | Name | Meaning |
|------------------------|------------------------|------------------------|
| $\theta$ | parameters | all weights and biases, flattened into one long vector |
| $\ell_i(\theta)$ | per-example loss | loss on training example $i$ |
| $L(\theta)=\frac1n\sum_{i=1}^n\ell_i(\theta)$ | full loss | average over all $n$ training examples |
| $B$, $\lvert B\rvert$ | minibatch, batch size | a random subset of example indices, and how many it has |
| $g=\nabla L(\theta)$ | full gradient | direction of steepest increase of $L$ |
| $\hat g_B$ | minibatch gradient | the same gradient, estimated from $B$ only |
| $\eta$ | learning rate | the step size |
| $t$ | step counter | 1, 2, 3, … |
| $u$ | velocity | momentum’s running sum of past gradients |
| $\beta$, $\beta_1$, $\beta_2$ | decay rates | how fast old information is forgotten (close to 1 means a long memory) |
| $m$ | first moment | moving average of the gradient |
| $v$ | second moment | moving average of the squared gradient |
| $\hat m,\hat v$ | bias-corrected moments | $m$ and $v$ after the fix in 3.5 |
| $\epsilon$ | epsilon | tiny constant ($10^{-8}$) so we never divide by 0 |
| $\lambda$ | weight decay | strength of the pull of the weights toward 0 |
| $h$ | curvature | second derivative of the loss along a direction (on a Hessian eigenvector it is that eigenvalue) |
| $\kappa=h_{\max}/h_{\min}$ | condition number | how stretched the loss valley is |
| $\odot$ | elementwise product | $g\odot g$ squares each entry separately |

I use $u$ for momentum’s velocity so it doesn’t clash with Adam’s $v$.

## 3.2 Gradient descent and SGD

Full gradient descent (GD): $\theta_{t+1}=\theta_t-\eta\,\nabla L(\theta_t)$. Each step needs a pass over all $n$ examples, which is too expensive for large $n$.

SGD (stochastic gradient descent) draws a random minibatch $B$ and uses

$$
\hat g_B=\frac1{|B|}\sum_{i\in B}\nabla\ell_i(\theta),\qquad\theta_{t+1}=\theta_t-\eta\,\hat g_B.
$$

It is unbiased because every example is equally likely to be drawn: $\mathbb E[\hat g_B]=\frac1{|B|}\sum_{i\in B}\mathbb E[\nabla\ell_i]=\nabla L=g$. Let $\sigma^2$ be the variance of one example’s gradient (per coordinate). For independent draws, the variance of $\hat g_B$ is $\sigma^2/|B|$, so quadrupling the batch size halves the noise standard deviation, at four times the cost per step.

## 3.3 Why the learning rate is delicate

Take $f(\theta)=\tfrac12h\theta^2$ with curvature $h>0$. The gradient is $h\theta$, so one step gives

$$
\theta_{t+1}=\theta_t-\eta h\theta_t=(1-\eta h)\,\theta_t\quad\Longrightarrow\quad\theta_t=(1-\eta h)^t\theta_0.
$$

- It converges exactly when $|1-\eta h|<1$, i.e. $0<\eta<2/h$.
- $\eta=1/h$ lands on the minimum in one step.
- $\eta>2/h$ overshoots by more than it corrects, so $\theta$ grows. This is divergence.

In many dimensions, each eigen-direction $i$ of the Hessian behaves like this 1D problem with its own curvature $h_i$. Stability needs $\eta<2/h_{\max}$, set by the steepest direction. Progress along the flattest direction is then only $(1-\eta h_{\min})^t$. With $\eta\approx1/h_{\max}$ the slow rate is about $1-1/\kappa$, so you need about $\kappa\ln(1/\text{tol})$ steps. A stretched valley means slow SGD. Momentum and Adam attack exactly that.

## 3.4 Momentum

$$
u_t=\beta\,u_{t-1}+\hat g_t,\qquad\theta_{t+1}=\theta_t-\eta\,u_t.
$$

Unrolling gives $u_t=\sum_{k\ge0}\beta^k\hat g_{t-k}$, an exponentially weighted sum of past gradients. Two regimes:

- **Consistent gradient (the flat direction).** The terms add up: $u\to\hat g/(1-\beta)$. The effective learning rate becomes $\eta/(1-\beta)$, 10 times larger for $\beta=0.9$.
- **Alternating gradient (the steep direction, where plain SGD zig-zags).** The terms have opposite signs and cancel, so the oscillation is damped.

On quadratics with tuned $\eta,\beta$ the rate improves from $1-1/\kappa$ to about $1-1/\sqrt\kappa$ (Polyak’s heavy ball).

## 3.5 Per-parameter scaling and Adam

Different parameters see gradients of very different scale (a frequent feature versus a rare one, early versus late layers). So divide each coordinate’s step by a running root-mean-square of its own gradients (the RMSProp idea):

$$
v_t=\beta_2v_{t-1}+(1-\beta_2)\,g_t\odot g_t,\qquad\theta_{t+1}=\theta_t-\eta\,\frac{g_t}{\sqrt{v_t}+\epsilon}.
$$

Now $g/\sqrt v\approx\pm1$, so every coordinate moves by roughly $\eta$ per step whatever its gradient scale. Multiply the loss by 1000 and the update doesn’t change.

**Adam = momentum + per-parameter scaling + bias correction:**

$$
m_t=\beta_1m_{t-1}+(1-\beta_1)\,g_t,\qquad v_t=\beta_2v_{t-1}+(1-\beta_2)\,g_t\odot g_t,
$$

$$
\hat m_t=\frac{m_t}{1-\beta_1^{\,t}},\qquad\hat v_t=\frac{v_t}{1-\beta_2^{\,t}},\qquad\theta_{t+1}=\theta_t-\eta\,\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}.
$$

Defaults: $\beta_1=0.9$, $\beta_2=0.999$, $\epsilon=10^{-8}$, $\eta=10^{-3}$ (about $3\times10^{-4}$ is common for transformers).

**Why the bias correction.** Both moments start at $m_0=v_0=0$, so early values are pulled toward 0. Unroll the recursion:

$$
m_t=(1-\beta_1)\sum_{k=1}^t\beta_1^{\,t-k}g_k\ \Longrightarrow\ \mathbb E[m_t]=(1-\beta_1)\,\mathbb E[g]\sum_{k=1}^t\beta_1^{\,t-k}=(1-\beta_1^{\,t})\,\mathbb E[g].
$$

The factor $(1-\beta_1^{\,t})$ is the shortfall; dividing by it removes the bias. The same argument works for $v$ with $\beta_2$. At $t=1$: $m_1=0.1g$ and $v_1=0.001g^2$. Without correction the step would be $0.1g/(0.0316|g|)=3.16$ times $\eta$. With correction, $\hat m_1=g$ and $\hat v_1=g^2$, so the step is exactly $\eta$.

**What the ratio means.** $|\hat m|/\sqrt{\hat v}$ is at most about 1. It is near 1 when the gradient is consistent in sign and much smaller when it is mostly noise (mean near 0, large variance). So $\eta$ is a per-coordinate cap on the step, and Adam automatically steps less where the signal is weak.

Interactive figure: the three optimizers on the stretched bowl $f=\tfrac12(x^2+25y^2)$, with $\kappa=25$.

<div class="widget" id="w-dl-opt" markdown="0">
<div class="controls">
<label>SGD lr <input class="a" max="0.1" min="0.005" step="0.005" style="width:110px" type="range" value="0.03"/><span class="ao val">0.03</span></label>
<label>Momentum lr <input class="b" max="0.1" min="0.005" step="0.005" style="width:110px" type="range" value="0.02"/><span class="bo val">0.02</span></label>
<label>Momentum beta <input class="c" max="0.99" min="0" step="0.01" style="width:110px" type="range" value="0.9"/><span class="co val">0.9</span></label>
<label>Adam lr <input class="d" max="0.6" min="0.02" step="0.02" style="width:110px" type="range" value="0.2"/><span class="do val">0.2</span></label>
<label>Steps <input class="n" max="60" min="1" step="1" style="width:110px" type="range" value="40"/><span class="no val">40</span></label>
</div>
<div class="legend">
<span><i style="background:#2a78d6"></i>SGD (solid): <span class="fa"></span></span>
<span><i style="background:#eb6834"></i>Momentum (dashed): <span class="fb"></span></span>
<span><i style="background:#1baf7a"></i>Adam (dotted): <span class="fc"></span></span>
</div>
<canvas aria-label="Contour plot of an elongated bowl with the paths of SGD, momentum and Adam from the start point at left toward the minimum at the center" class="cv" role="img"></canvas>
<p class="wnote">Loss f = 0.5 (x^2 + 25 y^2), start at (-4, 1.5), no gradient noise. SGD is stable only for lr below 2/25 = 0.08. Adam uses beta1 = 0.9, beta2 = 0.999.</p>
</div>

Things to try: push the SGD learning rate to 0.09 (the limit is $2/25=0.08$) and it diverges. Set the momentum $\beta=0$ and it is plain SGD; raise it to 0.9 and the path overshoots then spirals in; at 0.99 it overshoots badly. Adam’s first steps are nearly diagonal because both coordinates move by about $\eta$ even though the gradients differ by 25 times.

## 3.6 Weight decay and AdamW

Plain L2 regularization adds $\lambda\theta$ to the gradient. In Adam that term also gets divided by $\sqrt{\hat v}$, so parameters with large gradients are regularized less and those with small gradients more. That is not what you want. AdamW decouples it and decays the weights directly:

$$
\theta\leftarrow\theta-\eta\Big(\frac{\hat m}{\sqrt{\hat v}+\epsilon}+\lambda\theta\Big).
$$

## 3.7 Practical recipe

- **Warmup:** ramp $\eta$ up over the first few hundred or thousand steps. Early on, $\hat v$ rests on very few gradients and is noisy.
- **Decay:** cosine or linear decay of $\eta$ towards 0 by the end.
- **Gradient clipping** by global norm (for example 1.0) as protection against exploding gradients.
- **Which one:** AdamW is the default for transformers, sparse features and noisy gradients. SGD with momentum is common for CNNs in vision and often generalizes slightly better there once tuned. This is a common observation, and how large the gap is depends on how well each is tuned.

## 3.8 Assumptions and inductive bias

|  | SGD (with momentum) | Adam / AdamW |
|------------------------|------------------------|------------------------|
| Assumes | one global learning rate suits all directions, or the loss is reasonably conditioned | per-coordinate gradient scale is informative, and coordinates are roughly independent (the update ignores correlations between them) |
| Bias it adds | follows the raw gradient, so steep directions dominate in a stretched valley | every coordinate moves by about $\eta$ whatever its gradient scale: a sign-like update |
| Fails when | $\kappa$ is large, or $\eta>2/h_{\max}$ | gradients are very noisy, $\eta$ is too high (it jitters), or coupled L2 is used. It can also settle on solutions that generalize slightly worse |
| Memory | $\theta$ and $u$: 2 copies | $\theta$, $m$, $v$: 3 copies |

The unifying idea is the preconditioner. SGD uses the identity matrix. Adam uses a diagonal matrix $\operatorname{diag}(1/\sqrt{\hat v})$, an approximation to second-order information. Newton’s method, from the logistic regression notes, uses the full inverse Hessian.

## 3.9 Check your understanding, with answers

**Q1. Quadratic with $h=25$.** The update is $\theta_{t+1}=(1-25\eta)\theta_t$. It converges for $0<\eta<2/25=0.08$. The one-step solution is $\eta=1/25=0.04$. With $\eta=0.1$ the factor is $-1.5$, so $\theta$ goes $1\to-1.5\to2.25\to-3.375$: it flips sign and grows by 1.5 times each step. Since $0.1>2/h=0.08$, that is the overshoot condition.

**Q2. Minibatch gradient.** Unbiased as shown in 3.2. The variance is $\sigma^2/|B|$, so the standard deviation is $\sigma/\sqrt{|B|}$: quadrupling $|B|$ halves it, at four times the cost per step. The linear scaling rule (raise $\eta$ about 4 times along with the batch) is a heuristic starting point, not a guarantee.

**Q3. Momentum with a constant gradient.** $\beta=0.9$, $\eta=0.1$, $g=2$:

| $t$ | $u_t=0.9\,u_{t-1}+2$ | step $\eta u_t$ |
|------------|-----------:|----------------:|
| 1          |          2 |             0.2 |
| 2          |        3.8 |            0.38 |
| 3          |       5.42 |           0.542 |
| $\infty$ | $g/(1-\beta)=20$ |             2.0 |

Plain SGD would always step $\eta g=0.2$. Momentum ramps up to 10 times that: the effective learning rate is $\eta/(1-\beta)=1.0$.

**Q4. Adam at $t=1$** with $g=(0.5,-4,0.001)$ and $\eta=0.001$. The bias correction gives $\hat m=g$ and $\sqrt{\hat v}=|g|$:

| coordinate | $g$ | $\hat m$ | $\sqrt{\hat v}$ | update $-\eta\hat m/(\sqrt{\hat v}+\epsilon)$ |
|------------|-----------:|-----------:|-----------:|------------------:|
| 1          |        0.5 |        0.5 |        0.5 |        $-0.001$ |
| 2          | $-4$ | $-4$ |          4 |        $+0.001$ |
| 3          |      0.001 |      0.001 |      0.001 |        $\approx-0.001$ |

Every coordinate moves by $\approx\eta$ against the sign of its gradient, although the gradients span a factor of 4000: the first step is sign-like and scale-free. Without bias correction the ratio would be $3.16$, so each step would be $3.16\,\eta=0.00316$, about three times too large.

**Q5. Coupled L2 versus AdamW.** With coupled L2 the gradient fed to Adam is $g+\lambda\theta$, so the decay part passes through $1/\sqrt{\hat v}$ and the actual shrinkage is about $\eta\lambda\theta/\sqrt{\hat v}$. For a weight whose gradients are 100 times larger, $\sqrt{\hat v}$ is about 100 times larger, so its decay is about 100 times weaker. The weights that most need regularization get the least. AdamW shrinks every weight by $\eta\lambda\theta$ regardless of gradient scale, so the strength of regularization means the same thing for every parameter.

**Q6. Interview.** *SGD with momentum* when: the model is a CNN or vision pipeline and you have a tuning budget, you want the best final generalization, or memory is tight (2 copies versus 3). *Adam/AdamW* when: gradients are sparse or differ a lot in scale (embeddings, transformers, NLP), you have little time to tune (it is far more forgiving of $\eta$), or gradients are noisy. *Why warmup for transformers:* early on, $\hat v$ rests on few gradients and is noisy, and bias correction makes every coordinate step about $\eta$ from step 1 whatever the signal; large erratic early updates can push the weights into a bad region. This is the usual explanation. The exact cause is still debated and part of it is architecture-specific (layer-norm placement).
