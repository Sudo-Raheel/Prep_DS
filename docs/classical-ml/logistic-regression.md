# 2. Logistic regression

## 2.1 Setup

Binary labels $y\in\{0,1\}$ and features $x\in\mathbb R^d$. The model assumes the **log-odds are linear** in $x$:

$$
\log\frac{p(y=1\mid x)}{p(y=0\mid x)}=w^\top x+b\;\;\Longrightarrow\;\;p(y=1\mid x)=\sigma(z)=\frac1{1+e^{-z}},\quad z=w^\top x+b
$$

Useful identity: $\sigma'(z)=\sigma(z)\,(1-\sigma(z))$.

## 2.2 Loss from maximum likelihood

Each label is Bernoulli with $\hat p_i=\sigma(z_i)$:

$$
P(y_i\mid x_i)=\hat p_i^{\,y_i}(1-\hat p_i)^{1-y_i}
$$

Assuming i.i.d. samples, the negative log-likelihood is the **binary cross-entropy**:

$$
\mathcal L(w,b)=-\frac1n\sum_{i=1}^n\Big[y_i\log\hat p_i+(1-y_i)\log(1-\hat p_i)\Big]
$$

## 2.3 Gradient derivation

For one sample, with $\ell=-[y\log\hat p+(1-y)\log(1-\hat p)]$ and $\hat p=\sigma(z)$:

$$
\frac{\partial\ell}{\partial\hat p}=-\frac y{\hat p}+\frac{1-y}{1-\hat p}=\frac{\hat p-y}{\hat p(1-\hat p)},\qquad\frac{\partial\hat p}{\partial z}=\hat p(1-\hat p)
$$

By the chain rule the $\hat p(1-\hat p)$ factors cancel:

$$
\frac{\partial\ell}{\partial z}=\hat p-y,\qquad\frac{\partial z}{\partial w}=x
$$

$$
\boxed{\nabla_w\mathcal L=\frac1n\sum_i(\hat p_i-y_i)\,x_i=\frac1nX^\top(\hat p-y),\qquad\frac{\partial\mathcal L}{\partial b}=\frac1n\sum_i(\hat p_i-y_i)}
$$

This has the same form as the gradient of linear regression with squared loss. Both are members of the exponential-family / GLM class with a canonical link.

## 2.4 Hessian, convexity, and Newton’s method

**Notation.** To keep the algebra clean, absorb the bias into the weights: append a constant 1 to every input, $x_i\leftarrow[x_i;1]$, and write $w\leftarrow[w;b]$. Then $z_i=w^\top x_i$, and $X$ is the $n\times(d+1)$ matrix whose $i$-th row is $x_i^\top$. (This is only for the derivation. Later sections treat $b$ separately.)

### Derivation, step by step

The **Hessian** is the matrix of second derivatives, $H_{jk}=\partial^2\mathcal L/\partial w_j\partial w_k$. Equivalently, it is what you get by differentiating the gradient (a vector) once more with respect to $w$. From §2.3 the gradient of one sample’s loss is

$$
\nabla_w\ell_i=(\hat p_i-y_i)\,x_i .
$$

Here $x_i$ and $y_i$ are fixed data. Only $\hat p_i=\sigma(w^\top x_i)$ depends on $w$.

**Step 1: how $\hat p_i$ changes with $w$.** By the chain rule and $\sigma'=\sigma(1-\sigma)$:

$$
\frac{\partial\hat p_i}{\partial w}=\sigma'(z_i)\,\frac{\partial z_i}{\partial w}=\hat p_i(1-\hat p_i)\,x_i .
$$

**Step 2: differentiate the gradient once more.** The factor $x_i$ is constant, and the constant $y_i$ vanishes under differentiation:

$$
\nabla_w^2\ell_i=x_i\Big(\frac{\partial\hat p_i}{\partial w}\Big)^{\!\top}=\hat p_i(1-\hat p_i)\;x_ix_i^\top .
$$

So each sample contributes a $(d+1)\times(d+1)$ matrix $x_ix_i^\top$ (an outer product, of rank 1) scaled by the number $s_i=\hat p_i(1-\hat p_i)$. **The labels $y_i$ do not appear in the Hessian at all.**

**Step 3: average over samples.**

$$
H=\frac1n\sum_{i=1}^n s_i\,x_ix_i^\top,\qquad s_i=\hat p_i(1-\hat p_i).
$$

**Step 4: matrix form.** Let $S=\mathrm{diag}(s_1,\dots,s_n)$. Since $X^\top=[x_1\ \cdots\ x_n]$ has the $x_i$ as columns,

$$
X^\top SX=\sum_i s_i\,x_ix_i^\top\quad\Longrightarrow\quad\boxed{\,H=\frac1nX^\top SX\,}
$$

**Sanity check with one feature (no bias).** $X$ is a column of numbers, $H$ is a $1\times1$ matrix, and $H=\frac1n\sum_is_ix_i^2$. That is exactly the ordinary second derivative of a function of one variable, so the matrix formula is just its multi-dimensional version.

**What the weights $s_i$ mean.** $s_i=\hat p_i(1-\hat p_i)\in(0,\tfrac14]$. It is largest when the model is unsure and tiny when it is confident:

| $\hat p_i$ |    0.5 |    0.9 |   0.99 |  0.999 |
|----------:|-------:|-------:|-------:|-------:|
| $s_i$ | 0.2500 | 0.0900 | 0.0099 | 0.0010 |

So **curvature comes from points near the decision boundary**. Confidently classified points contribute almost nothing, because the loss is nearly flat there.

### Why $H$ is positive semi-definite, so the loss is convex

For any vector $v$:

$$
v^\top Hv=\frac1n\sum_is_i\,v^\top x_ix_i^\top v=\frac1n\sum_is_i\,(x_i^\top v)^2\ \ge0,
$$

because $s_i>0$ and a square is non-negative. So $H\succeq0$ (positive semi-definite) at every $w$. By the second-order condition, this means $\mathcal L$ is **convex**: every local minimum is a global minimum, and gradient descent cannot get trapped.

When is it *strictly* positive? The sum is zero only if every term is zero, so $x_i^\top v=0$ for all $i$, that is $Xv=0$. Hence:

- $H\succ0$ (positive definite) if and only if $X$ has full column rank, meaning no feature is a linear combination of the others and $n\ge d+1$.
- If features are collinear, some direction $v$ has $v^\top Hv=0$. The loss is flat along it, and the minimizer is not unique.

**One more fact that matters later.** For any finite $w$ every $s_i>0$, so $H$ is positive definite (given full rank). But when $\lVert w\rVert$ becomes large, the $\hat p_i$ approach 0 or 1, every $s_i\to0$, and $H\to0$. The loss surface does not become non-convex. It becomes **flatter and flatter**, with no strong curvature to pin down a minimum. This is the seed of the separable-data problem in §2.9.

### Newton’s method and IRLS

Newton’s method uses $H$ to take curvature-aware steps: $w\leftarrow w-H^{-1}\nabla\mathcal L$. With $\nabla\mathcal L=\frac1nX^\top(\hat p-y)$ and $H=\frac1nX^\top SX$ the factors of $\frac1n$ cancel:

$$
w_{\text{new}}=w-(X^\top SX)^{-1}X^\top(\hat p-y)=(X^\top SX)^{-1}X^\top S\,\zeta,\qquad\zeta=Xw-S^{-1}(\hat p-y).
$$

(To check the second equality, expand $(X^\top SX)^{-1}X^\top S\,(Xw-S^{-1}(\hat p-y))=w-(X^\top SX)^{-1}X^\top(\hat p-y)$.) This is a **weighted least-squares** problem with weights $s_i$ and “working response” $\zeta$. Re-solving it with updated $s_i$ each iteration is **IRLS** (iteratively reweighted least squares). Each iteration costs $O(nd^2+d^3)$ and needs $X^\top SX$ to be invertible, which is one more reason regularization helps.

**A bound on the step size.** Since $s_i\le\frac14$, we get $H\preceq\frac1{4n}X^\top X$. So plain gradient descent is guaranteed to converge with step size $\eta\le 1/L$, where $L=\lambda_{\max}(X^\top X)/(4n)$.

## 2.5 Why not squared error on a sigmoid?

For a positive example ($y=1$), the gradient of the loss with respect to the logit $z$ is:

- Cross-entropy: $\hat p-1$, so the magnitude is $1-\sigma(z)$
- Squared error $\tfrac12(\sigma-1)^2$: $(\sigma-1)\sigma(1-\sigma)$, so the magnitude is $(1-\sigma)\,\sigma(1-\sigma)$

| $z$ | $\sigma(z)$ | CE gradient magnitude | MSE gradient magnitude |
|-----------:|-----------:|----------------------:|-----------------------:|
|         -8 |     0.0003 |                0.9997 |                 0.0003 |
|         -4 |     0.0180 |                0.9820 |                 0.0173 |
|         -2 |     0.1192 |                0.8808 |                 0.0925 |
|          0 |     0.5000 |                0.5000 |                 0.1250 |
|          2 |     0.8808 |                0.1192 |                 0.0125 |
|          4 |     0.9820 |                0.0180 |                 0.0003 |
|          8 |     0.9997 |                0.0003 |             0.00000004 |

<div class="widget" id="w-sigmoid" markdown="0">
<div class="legend">
<span><i style="background:#2a78d6"></i>sigmoid(z)</span>
<span><i style="background:#eb6834"></i>|dL/dz| cross-entropy = 1 - sigmoid(z)</span>
<span><i style="background:#6250d6"></i>|dL/dz| squared error (dashed)</span>
</div>
<div class="chartbox" style="height:300px"><canvas aria-label="For y=1, cross-entropy gradient stays near 1 when z is very negative while squared-error gradient vanishes" role="img"></canvas></div>
<p class="wnote">Positive example (y = 1). The left side is where the model is confidently wrong.</p>
</div>

When the model is **confidently wrong** (large negative $z$ for a positive example), cross-entropy keeps a large gradient and corrects the mistake. Squared error’s extra $\hat p(1-\hat p)$ factor shrinks the gradient toward zero, so learning stalls exactly where the error is worst. Squared error on a sigmoid is also non-convex in $w$.

## 2.6 Training behaviour (interactive)

<div class="widget" id="w-lr" markdown="0">
<div class="controls">
<label>learning rate <input class="lr" max="2" min="0.05" step="0.05" style="width:90px" type="range" value="0.5"/><span class="lrv val">0.5</span></label>
<label>λ (L2) <input class="lam" max="0.5" min="0" step="0.01" style="width:90px" type="range" value="0"/><span class="lamv val">0</span></label>
<label><input class="sep" type="checkbox"/> separable data</label>
<button class="step">Train 20 steps</button>
<button class="reset">Reset</button>
</div>
<div class="legend">
<span><i class="dot" style="background:#2a78d6"></i>class 1 (circle)</span>
<span><i style="background:#eb6834"></i>class 0 (square)</span>
<span>solid line: p = 0.5, dashed: p = 0.1 and 0.9</span>
</div>
<div class="chartbox" style="height:340px"><canvas aria-label="Scatter of two classes with the logistic regression decision boundary" class="cv" role="img"></canvas></div>
<div class="metrics">
<div><span>steps</span><b class="m1">0</b></div>
<div><span>loss (with penalty)</span><b class="m2">0.693</b></div>
<div><span>‖w‖</span><b class="m3">0.00</b></div>
<div><span>accuracy</span><b class="m4">50%</b></div>
</div>
</div>

The widget trained a 2-D logistic regression by full-batch gradient descent with sliders for the learning rate, the L2 strength $\lambda$, and a toggle for separable data. What it showed:

| Setting | What you observe |
|------------------------------------|------------------------------------|
| Overlapping classes, $\lambda=0$ | The loss converges, $\lVert w\rVert$ stabilizes. The dashed $p=0.1$ and $p=0.9$ contours show finite confidence. |
| Separable classes, $\lambda=0$ | Accuracy reaches 100%, but $\lVert w\rVert$ keeps growing and the loss keeps shrinking toward 0 as you train longer. The MLE does not exist. |
| Separable classes, $\lambda=0.1$ | $\lVert w\rVert$ converges to a finite value, and the contours stay a finite distance apart. |

## 2.7 Interview points

- **Regularization:** L2 adds $\frac\lambda2\lVert w\rVert^2$, which is a Gaussian prior (MAP). L1 is a Laplace prior and yields sparsity. Don’t regularize the bias $b$.
- **Separable data:** the MLE does not exist because $\lVert w\rVert\to\infty$ and the loss $\to0$. Regularization (or early stopping) fixes this. Full explanation in §2.9. Note that logistic regression does *not* assume the classes are separable. It assumes the log-odds are linear.
- **Multiclass:** softmax gives $\nabla_W=\frac1n(\hat P-Y)^\top X$, the same pattern as the binary case.
- **Calibration:** logistic regression is usually well calibrated, unlike SVMs and boosted trees.
- **Class imbalance:** use class weights or threshold tuning, and judge by PR-AUC rather than accuracy.

## 2.8 Practice questions and worked answers

> Of the original four questions, a generic “99.9% accuracy on fraud data” question was removed as off-topic. The separable-data question was skipped at the time and is now covered in full in §2.9 (including the follow-up questions about the Hessian, why $b$ is not regularized, and what “the MLE does not exist” means).

### Q1. Softmax + cross-entropy gradient

Setup: $p_k=\dfrac{e^{z_k}}{\sum_je^{z_j}}$, $\ell=-\sum_ky_k\log p_k$, with $y$ one-hot. Show $\partial\ell/\partial z_k=p_k-y_k$.

**Step 1, the softmax Jacobian.** For $k=j$ the quotient rule gives $\partial p_k/\partial z_k=p_k(1-p_k)$. For $k\neq j$, $\partial p_k/\partial z_j=-p_kp_j$. Together:

$$
\frac{\partial p_k}{\partial z_j}=p_k(\delta_{kj}-p_j)
$$

**Step 2, chain rule.**

$$
\frac{\partial\ell}{\partial z_j}=-\sum_k\frac{y_k}{p_k}\,p_k(\delta_{kj}-p_j)=-\sum_ky_k(\delta_{kj}-p_j)=-y_j+p_j\underbrace{\sum_ky_k}_{=1}=\boxed{p_j-y_j}
$$

**Shortcut (log-sum-exp form).** With true class $c$, $\ell=-z_c+\log\sum_je^{z_j}$, so $\partial\ell/\partial z_j=-\mathbb 1[j=c]+p_j$, the same result in one line.

For $K=2$ this reduces to the sigmoid case $\hat p-y$. For the weight matrix, $\nabla_W\mathcal L=\frac1n(P-Y)^\top X$.

### Q4. L2-regularized gradient and weight decay

$$
\mathcal L_\lambda(w,b)=\mathcal L+\frac\lambda2\lVert w\rVert^2
$$

**Gradient** (the derivative of $\frac\lambda2\lVert w\rVert^2$ is $\lambda w$):

$$
\nabla_w\mathcal L_\lambda=\frac1nX^\top(\hat p-y)+\lambda w,\qquad\frac{\partial\mathcal L_\lambda}{\partial b}=\frac1n\sum_i(\hat p_i-y_i)\ \ (\text{no penalty on }b)
$$

**Update rule** with learning rate $\eta$:

$$
w\leftarrow w-\eta\Big[\tfrac1nX^\top(\hat p-y)+\lambda w\Big]=\underbrace{(1-\eta\lambda)}_{\text{shrink}}\,w-\eta\,\tfrac1nX^\top(\hat p-y)
$$

Each step first multiplies the weights by a factor slightly below 1 (hence “weight decay”), then takes the usual gradient step.

**Points worth stating in an interview:**

- **Strict convexity:** the Hessian becomes $\frac1nX^\top SX+\lambda I\succeq\lambda I$. This gives a unique minimizer, a better-conditioned problem, and a finite $w$ even on separable data. The derivation of the Hessian is in §2.4, and the step-by-step argument for why this works is in §2.9.
- **Bayesian view:** the penalty is a MAP estimate with prior $w\sim\mathcal N(0,\sigma^2I)$ and $\lambda=\frac1{n\sigma^2}$. Larger $\lambda$ means a tighter prior.
- **Convention trap:** scikit-learn puts $C$ on the data term, so $C\approx\frac1{\lambda n}$. Small $C$ means strong regularization.
- **L2 vs weight decay:** identical for plain SGD but different for adaptive optimizers like Adam, because Adam rescales the $\lambda w$ term along with the gradient. AdamW decouples the decay.
- **Scale your features:** the penalty treats all weights equally, so unscaled features are penalized unevenly.
- **Why $b$ is not penalized:** see §2.9.

## 2.9 Deep dive: separable data, the MLE, and why regularization helps

This section answers four follow-up questions: what the Hessian derivation says (§2.4), what “separable” means, why the MLE fails to exist, and why $b$ is not regularized.

### What “linearly separable” means, and what logistic regression actually assumes

**Linearly separable** is a property of the *dataset*: there exist $(w_0,b_0)$ such that, writing labels as $\tilde y_i=2y_i-1\in\{-1,+1\}$,

$$
\tilde y_i\,(w_0^\top x_i+b_0)>0\quad\text{for every }i .
$$

In words, one hyperplane puts all positives on one side and all negatives on the other, with zero errors.

**What logistic regression assumes** is different: it assumes the **log-odds are linear in $x$**,

$$
\log\frac{P(y=1\mid x)}{P(y=0\mid x)}=w^\top x+b .
$$

This is a statement about the *shape of the probability function*: a smooth S-shaped ramp across a linear boundary. It is not a claim that the labels are perfectly separated. If $P(y=1\mid x)=0.7$ at some $x$, then 30% of the points at that $x$ are negative, and the model is still exactly right. The classes can overlap heavily and the assumption can still hold. Compare linear regression, which assumes a linear *mean* and does not require all points to lie on the line.

So logistic regression is built for **overlapping (noisy) classes**. Perfectly separable data is the degenerate edge case, and it is exactly where the maximum-likelihood estimate breaks (next section). Separability is typical when $n$ is small, when $d$ is large (any $n\le d+1$ points in general position can be separated for every labelling), or when one feature leaks the label.

### Why “the MLE does not exist” under separation

Write the loss in margin form. For $\tilde y_i=\pm1$ and $z_i=w^\top x_i+b$, the per-sample loss is

$$
\ell_i=\log\big(1+e^{-\tilde y_iz_i}\big).
$$

(Check: for $y=1$, $-\log\sigma(z)=\log(1+e^{-z})$. For $y=0$, $-\log(1-\sigma(z))=\log(1+e^{z})$.)

Take a separating direction $(w_0,b_0)$ and **scale** it by $c>0$. The margins $m_i=\tilde y_i(w_0^\top x_i+b_0)$ are all positive, and

$$
\mathcal L(cw_0,cb_0)=\frac1n\sum_i\log\big(1+e^{-c\,m_i}\big).
$$

- The decision boundary is **identical for every $c$**, since scaling does not change the sign of $z_i$.
- Each term is **strictly decreasing in $c$** and tends to $0$ as $c\to\infty$.
- Yet every term is **strictly positive** for any finite $c$.

So the loss can be pushed arbitrarily close to $0$ but never reaches it. The infimum (0) is **not attained** at any finite $w$. That is precisely what “the MLE does not exist” means: there is no finite maximizer of the likelihood, and the supremum is only approached as $\lVert w\rVert\to\infty$. It does not mean the model “fails” at classification. It classifies the training set perfectly. What fails is the *parameter estimate*, which wants to be infinite.

Worked numbers (margins $m=(0.5,\,0.8,\,1.0,\,1.2,\,1.5,\,2.0)$ and $\lVert w_0\rVert=1$):

| scale $c$ |      1 |      5 |     10 |       20 |               40 |
|-----------------:|-------:|-------:|-------:|---------:|-----------------:|
|       $\mathcal L$ | 0.2917 | 0.0178 | 0.0012 | 0.000008 | about $10^{-16}$ |

The loss keeps falling forever, with no minimum.

**Consequences in practice:**

- **Gradient descent never converges.** $\lVert w\rVert$ keeps growing (roughly like $\log t$), while the loss creeps toward 0.
- **Predicted probabilities collapse to exactly 0 or 1.** They are overconfident and useless for ranking by confidence. Statistical packages warn about “complete separation” or “fitted probabilities numerically 0 or 1”, and standard errors blow up.
- **The direction still behaves.** It is a known result (Soudry et al., 2018) that $w/\lVert w\rVert$ converges to the hard-margin SVM direction, so classification stays sensible. The problem is the magnitude.
- **Hessian view.** As $c$ grows every $s_i\to0$, so $H\to0$. The loss is a flat valley that slopes down forever.

### How L2 regularization fixes it, via the Hessian

Add the penalty $\frac\lambda2\lVert w\rVert^2$. Its gradient is $\lambda w$. Its Hessian is $\lambda I$, because $\frac{\partial^2}{\partial w_j\partial w_k}\big(\frac\lambda2\sum_lw_l^2\big)=\lambda\,\delta_{jk}$. Hessians add, so

$$
H_\lambda=\frac1nX^\top SX+\lambda I .
$$

**Eigenvalues.** Let $H$ have eigenvalues $\mu_1,\dots,\mu_d\ge0$ with eigenvectors $u_j$. Then

$$
(H+\lambda I)\,u_j=\mu_ju_j+\lambda u_j=(\mu_j+\lambda)\,u_j ,
$$

so $H_\lambda$ has the same eigenvectors with eigenvalues $\mu_j+\lambda\ \ge\lambda>0$. Equivalently, $v^\top H_\lambda v\ge\lambda\lVert v\rVert^2$ for every $v$. This is **strong convexity** with parameter $\lambda$, and it holds at *every* $w$, however large, even when all $s_i\to0$ and $H\to0$.

Three consequences:

**(a) A finite, unique minimizer exists.**

- *Uniqueness:* strong convexity allows at most one minimizer.
- *Existence:* $\mathcal L_\lambda(w)\ge\frac\lambda2\lVert w\rVert^2\to\infty$ as $\lVert w\rVert\to\infty$, so the minimum cannot run off to infinity.
- *Explicit bound:* the minimizer satisfies $\mathcal L_\lambda(w^*)\le\mathcal L_\lambda(0)=\log2$, and $\mathcal L_\lambda(w^*)\ge\frac\lambda2\lVert w^*\rVert^2$, so $\lVert w^*\rVert\le\sqrt{2\log2/\lambda}$.

**(b) The tug-of-war picture.** Along the scaling direction $c$, the data term $\frac1n\sum_i\log(1+e^{-cm_i})$ decays *exponentially* in $c$, while the penalty $\frac\lambda2c^2\lVert w_0\rVert^2$ grows *quadratically*. Their sum therefore has a minimum at a finite $c^*$. With the margins above (and $\lVert w_0\rVert=1$):

| $\lambda$ | 0 | 0.002 | 0.01 | 0.05 | 0.2 |
|-----------:|-----------:|-----------:|-----------:|-----------:|-----------:|
| optimal scale $c^*=\lVert w^*\rVert$ | none ($\to\infty$) | 5.06 | 3.33 | 1.99 | 1.12 |
| bound $\sqrt{2\log2/\lambda}$ | none | 26.3 | 11.8 | 5.27 | 2.63 |
| minimum of total loss | $\to0$, never reached | 0.0428 | 0.1058 | 0.2296 | 0.3888 |

The bound is respected, and larger $\lambda$ gives smaller weights. The interactive plot below lets you drag $\lambda$ and watch the minimum appear.

<div class="widget" id="w-sep" markdown="0">
<div class="controls">
<label>λ (L2 strength) <input class="lam" max="0.2" min="0" step="0.002" style="width:220px" type="range" value="0"/><span class="lv val" style="min-width:44px">0</span></label>
</div>
<div class="legend">
<span><i style="background:#2a78d6"></i>data term (1/n) Σ log(1 + e^(−c·mᵢ)) (dashed)</span>
<span><i style="background:#eb6834"></i>penalty (λ/2) c² (dotted)</span>
<span><i style="background:#6250d6"></i>total loss</span>
</div>
<div class="chartbox" style="height:300px"><canvas aria-label="Loss along the scaling direction c of a separating hyperplane: the data term decays forever, the penalty grows, and the total has a finite minimum when lambda is positive" role="img">Data term, penalty and total loss as functions of the scale c.</canvas></div>
<div class="metrics">
<div><span>best scale c* = ‖w*‖</span><b class="m1">-</b></div>
<div><span>total loss at c*</span><b class="m2">-</b></div>
<div><span>bound √(2 ln2 / λ)</span><b class="m3">-</b></div>
</div>
<p class="wnote">Separable example with margins 0.5, 0.8, 1.0, 1.2, 1.5, 2.0 and ‖w₀‖ = 1, scaled by c along the separating direction. At λ = 0 the loss keeps falling forever (no minimum). Any λ &gt; 0 creates one.</p>
</div>

**(c) Better conditioned, and invertible.** The condition number is 

$$
\kappa(H_\lambda)=\frac{\mu_{\max}+\lambda}{\mu_{\min}+\lambda}\le\frac{\mu_{\max}+\lambda}{\lambda},
$$

which is finite even when $\mu_{\min}=0$ (collinear features, or the flat separable valley). Gradient descent converges at a rate set by $\kappa$, and the Newton/IRLS matrix $X^\top SX+n\lambda I$ is always invertible.

**Trade-off.** $\lambda\to0$ recovers the MLE (ill-conditioned, infinite on separable data). $\lambda\to\infty$ drives $w\to0$ (underfitting). Choose $\lambda$ by cross-validation. Other remedies in the literature: early stopping, and Firth’s penalized likelihood (a Jeffreys-prior penalty, popular in statistics for rare events).

*If $b$ is left unpenalized, the loss is still strictly convex.* For a direction $v=(u,t)$ (weights $u$, bias $t$), $v^\top H_{\text{total}}v=\frac1n\sum_is_i(x_i^\top u+t)^2+\lambda\lVert u\rVert^2$. This is zero only if $u=0$, and then $t^2\cdot\frac1n\sum s_i=0$ forces $t=0$, because every $s_i>0$.

### Why the bias $b$ is not regularized

1.  **Calibration-in-the-large.** The derivative with respect to $b$ at the optimum is $\frac1n\sum_i(\hat p_i-y_i)=0$, so the **average predicted probability equals the observed positive rate**. If you penalize $b$, the condition becomes $\frac1n\sum_i(\hat p_i-y_i)+\lambda b=0$, so $\overline{\hat p}=\bar y-\lambda b$. With rare positives ($b<0$) the model then systematically over-predicts the positive rate, by $\lambda|b|$.
2.  **The intercept carries the base rate.** With 1% positives and $w=0$, the right value is $b=\log\frac{0.01}{0.99}\approx-4.6$. A penalty pulls $b$ toward 0, which means toward a 50% prior. That bias has nothing to do with overfitting.
3.  **Regularization controls complexity, and $b$ has none.** The penalty exists to limit how sharply predictions vary with the inputs, which is governed by the slopes $w$. The intercept is a pure offset and cannot make the function wiggle, so penalizing it buys no variance reduction.
4.  **Translation invariance.** If you shift every input by a constant vector $a$ (so $x\to x+a$), an unpenalized model gives the same weights $w$ and just changes $b$ by $-w^\top a$. If $b$ were penalized, the fit would depend on the arbitrary origin of your features. This is the same reason ridge regression leaves the intercept out (and why people center features).
5.  **Practical gotcha.** In scikit-learn, the default `lbfgs`-family solvers leave the intercept unpenalized, but the `liblinear` solver treats it as one more regularized feature. This difference can change results.

## 2.10 Assumptions and inductive bias

**Assumptions**

- The **log-odds are linear** in the features, so the decision boundary is linear in whatever feature space you provide.
- Labels are Bernoulli given $x$, and samples are independent.
- Features are not perfectly collinear. Otherwise the coefficients are not unique (§2.4).
- It does **not** require Gaussian features, and it does **not** require the classes to be separable (§2.9).

**Inductive bias**

- Prefers smooth, **linear** boundaries, with each feature having a monotone effect on the probability.
- L2 adds a preference for small weights spread across features. L1 adds a preference for sparse weights.

**What breaks when violated**

| Violation | Symptom | How to check | Usual fix |
|------------------|------------------|------------------|------------------|
| Nonlinear structure | Underfitting | Compare against a tree ensemble, or add polynomial or interaction terms and see if validation improves | Feature engineering, splines, interactions |
| Correlated features | Unstable, sign-flipping coefficients | Variance inflation factor (VIF), condition number of $X^\top X$ | Drop or combine features, L2 regularization |
| Complete separation | Huge weights, probabilities at 0 or 1 | Solver warnings, very large coefficients | L2 or Firth penalty (§2.9) |
| Non-i.i.d. rows | Optimistic validation scores | Compare random and group or time splits | Group or time-based cross-validation |
