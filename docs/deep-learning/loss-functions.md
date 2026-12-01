# 2. Loss functions

## 2.1 Symbols

| Symbol | Name | Meaning |
|------------------------|------------------------|------------------------|
| $y$ | target | the true label or value |
| $\hat y$ | prediction | the model’s output (a number for regression) |
| $e=\hat y-y$ | error | signed prediction error |
| $\tau$ | Huber threshold | the error size where Huber switches from quadratic to linear |
| $p$ | predicted probability | the model’s probability for the positive class, $p=\sigma(z)$ |
| $z$ | logit | the raw score before the sigmoid or softmax |
| $p_t$ | probability of the true class | $p_t=p$ if $y=1$, else $1-p$ |
| $\tilde y\in\{-1,+1\}$ | signed label | label coded as $\pm1$, used by margin losses |
| $f$ | score | the model’s real-valued output for margin losses |
| $m=\tilde y\,f$ | margin | positive when correct, negative when wrong; larger means more confident |
| $\gamma$ | focusing parameter | focal-loss exponent that down-weights easy examples |
| $\varepsilon$ | smoothing amount | label smoothing mixes in this much uniform probability |
| $K$ | number of classes | for softmax |

## 2.2 The principle: loss = negative log-likelihood

Most losses are the negative log-likelihood of an assumed noise model, and the model’s output is a parameter of that distribution. Choosing a loss means choosing a noise assumption.

**MSE (squared error) = Gaussian noise.** If $y=\hat y+\text{noise}$ with Gaussian noise of variance $s^2$, then $\log P(y\mid x)=-\frac{(y-\hat y)^2}{2s^2}-\text{const}$. Maximizing the likelihood means minimizing $\sum_i(y_i-\hat y_i)^2$. The minimizer of the expected squared error is the **mean** of $y$ given $x$ (set $\frac{d}{dc}\tfrac12\mathbb E(y-c)^2=c-\mathbb E[y]=0$). The gradient is $e$, which grows with the error, so outliers pull hard.

**MAE (absolute error) = Laplace noise.** The Laplace density is $P(y\mid x)=\frac1{2b}\exp(-|y-\hat y|/b)$ with scale $b>0$. The log-likelihood over a dataset is $-n\log(2b)-\frac1b\sum_i|e_i|$. The first term and the factor $1/b$ don’t depend on the model, so maximizing it means minimizing $\sum_i|e_i|$. The minimizer is the **median**: $\frac{d}{dc}\mathbb E|y-c|=P(y<c)-P(y>c)=0$ when half the mass is on each side. The gradient is $\pm1$, so it is robust to outliers but has no curvature near the minimum.

**Huber loss** blends the two:

$$
\ell_\tau(e)=\begin{cases}\tfrac12e^2&|e|\le\tau\\ \tau\big(|e|-\tfrac12\tau\big)&|e|>\tau\end{cases}\qquad\frac{\partial\ell_\tau}{\partial\hat y}=\operatorname{clip}(e,-\tau,\tau).
$$

No single point can pull with a force larger than $\tau$. As $\tau\to\infty$ it becomes MSE, and as $\tau\to0$ it becomes a scaled MAE. Pick $\tau$ as the error size beyond which you would call a point an outlier.

## 2.3 Classification losses

**Binary cross-entropy (BCE).** The label is Bernoulli with parameter $p=\sigma(z)$:

$$
\ell=-\big[y\ln p+(1-y)\ln(1-p)\big],\qquad\frac{\partial\ell}{\partial z}=p-y.
$$

In code, never compute $\sigma$ then $\log$: use the stable logits form $\ell=\max(z,0)-zy+\ln(1+e^{-|z|})$ (PyTorch `BCEWithLogitsLoss`).

**Softmax cross-entropy.** For $K$ classes, $p_k=e^{z_k}/\sum_je^{z_j}$ and $\ell=-\sum_ky_k\ln p_k=-\ln p_{\text{true}}$, with gradient $p-y$ (derived in 1.5). Use the log-sum-exp trick: $\ln\sum_je^{z_j}=m+\ln\sum_je^{z_j-m}$ with $m=\max_jz_j$.

**Cross-entropy is a proper scoring rule.** Suppose the true probability of $y=1$ is $q$ and we predict $p$. The expected loss is $-q\ln p-(1-q)\ln(1-p)$, with derivative $-\frac qp+\frac{1-q}{1-p}$. It is zero at $p=q$, so honest probabilities are optimal. This is why cross-entropy gives calibrated-ish probabilities and hinge does not.

**Hinge loss** (SVM): $\ell=\max(0,\,1-m)$. It is zero once the margin exceeds 1 (correct and confident enough) and linear below. It gives scores, not probabilities.

**Zero-one loss** counts mistakes. It is what we want but it is flat almost everywhere, so its gradient is useless. The other losses are smooth, convex **surrogates** for it. The logistic loss $\ln(1+e^{-m})/\ln2$ and the hinge both upper-bound the zero-one loss.

**Focal loss** down-weights easy examples to focus on hard ones (useful with heavy imbalance):

$$
\ell=-(1-p_t)^\gamma\ln p_t.
$$

With $\gamma=0$ it is cross-entropy. Larger $\gamma$ shrinks the loss on well-classified examples (where $p_t\to1$) much more than on hard ones.

**Label smoothing** replaces the one-hot target by $y'=(1-\varepsilon)\,y+\varepsilon/K$. It stops the logits from growing without bound (a confident wrong label no longer costs infinite loss) and acts as a regularizer, at the price of slightly less sharp probabilities.

Interactive figure: three views. (1) Regression losses and their gradients as the error grows, with a slider for $\tau$. (2) Classification losses against the margin. (3) Focal loss against cross-entropy for a chosen $\gamma$.

<div class="widget" id="w-dl-loss" markdown="0">
<div class="controls">
<span class="tabs"><button data-v="reg">Regression</button> <button data-v="cls">Classification</button> <button data-v="foc">Focal vs cross-entropy</button></span>
<label class="rg">Huber tau <input class="tau" max="3" min="0.2" step="0.1" style="width:110px" type="range" value="1"/><span class="tv val">1.0</span></label>
<button class="tg rg">Showing: loss</button>
<label class="fc" style="display:none">gamma <input class="gam" max="5" min="0" step="0.5" style="width:110px" type="range" value="2"/><span class="gv val">2</span></label>
</div>
<div class="legend lg"></div>
<canvas aria-label="Plot of loss functions; the view is chosen with the buttons above" class="cv" role="img"></canvas>
<p class="wnote nt"></p>
</div>

## 2.4 Assumptions and inductive bias

| Loss | Assumes | Estimates | Weak when |
|------------------|------------------|------------------|------------------|
| MSE | Gaussian noise of constant variance | the conditional mean | heavy-tailed noise or outliers dominate the fit |
| MAE | Laplace noise | the conditional median | you need a smooth gradient near the optimum (slow, noisy convergence) |
| Huber | Gaussian core, rare outliers | between mean and median, set by $\tau$ | $\tau$ is badly chosen relative to the noise scale |
| BCE / softmax CE | labels are Bernoulli / categorical, probabilistic model | class probabilities | labels are noisy (overconfidence) or classes are very imbalanced |
| Hinge | only the sign and margin matter | a decision boundary, not probabilities | you need calibrated probabilities |
| Focal | hard examples are the informative ones | probabilities, distorted | hard examples are actually mislabelled (it amplifies label noise) |
| Label smoothing | the labels are slightly unreliable | softer probabilities | you need sharp, well calibrated outputs |

## 2.5 Check your understanding, with answers

**Q1. Laplace noise leads to MAE; mean or median?** Shown in 2.2: the log-likelihood is $-n\log2b-\frac1b\sum|e_i|$, so maximizing it minimizes the MAE, and the minimizer is the **median**.

**Q2. Huber gradient, and its limits.** $\operatorname{clip}(e,-\tau,\tau)$, i.e. $e$ for $|e|\le\tau$ and $\tau\,\operatorname{sign}(e)$ beyond. For $\tau\to\infty$ the quadratic zone never ends, so Huber is **MSE**. For $\tau\to0$ the gradient is $\pm\tau$ almost everywhere, so it is a scaled **MAE**.

**Q3. Softmax cross-entropy by hand.** Logits $z=(2,1,0)$, true class is the first, $y=(1,0,0)$.

$e^2=7.389,\ e^1=2.718,\ e^0=1$, sum $=11.107$, so $p=(0.6652,\ 0.2447,\ 0.0900)$, loss $-\ln0.6652=\mathbf{0.4076}$, and the gradient $p-y=(\mathbf{-0.3348},\ \mathbf{0.2447},\ \mathbf{0.0900})$. The entries sum to 0, as they must. The negative entry says “raise the true logit”, the positives say “lower the others”, with the biggest push on the most likely wrong class.

**Q4. Focal loss with $\gamma=2$.**

| Example | $p_t$ | Cross-entropy $-\ln p_t$ | Focal factor $(1-p_t)^2$ | Focal loss |
|-----------|--------------:|--------------:|--------------:|--------------:|
| Easy | 0.9 | 0.1054 | 0.01 | 0.00105 |
| Hard | 0.1 | 2.3026 | 0.81 | 1.8651 |

Under cross-entropy the hard example’s loss is $2.3026/0.1054\approx21.9$ times the easy one’s. Under focal loss it is $1.8651/0.00105\approx1770$ times. The hard example’s relative share is larger by $1770/21.9=81$, exactly $0.81/0.01$, the ratio of the focal factors.

**Q5. Choose the loss.**

- *House prices with a few extreme outliers.* **Huber** (or MAE). Squared error lets the mansions dominate. An alternative is MSE on $\log(\text{price})$, which also tames skew and makes errors relative. Choose Huber if outliers are errors or rarities you don’t want to chase, and MSE if getting the expensive cases right is the point.
- *Fraud with 0.1% positives.* **BCE with class weights** (positives weighted roughly by inverse frequency) or **focal loss**, then **tune the decision threshold** on the precision-recall curve and judge by PR-AUC or recall at a fixed precision, not accuracy. Two cautions: weighting and focal loss distort the predicted probabilities, so recalibrate if you need real probabilities; and fraud labels are often noisy or delayed, which focal loss can amplify by concentrating on the hardest (possibly mislabelled) examples.
