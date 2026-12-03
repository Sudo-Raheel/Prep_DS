# 3. Support vector machines (SVM)

## 3.1 Geometry: where the margin comes from

In a Support Vector Machine, the **margin** is the empty space (a buffer zone) between the decision boundary and the closest data points from each class. Rather than drawing just any line (hyperplane) that separates the two groups, an SVM looks for the boundary that leaves the **widest possible gap** between them. The closest points, the ones that pin the gap down, are the **support vectors**.

Labels are $y\in\{-1,+1\}$ (not 0/1), and the classifier is $f(x)=w^\top x+b$ with prediction $\mathrm{sign}(f(x))$.

The distance from $x_i$ to the hyperplane $w^\top x+b=0$ is $\dfrac{|w^\top x_i+b|}{\lVert w\rVert}$, which for a correctly classified point equals $\dfrac{y_if(x_i)}{\lVert w\rVert}$.

The margin is the distance to the closest point. The scale of $(w,b)$ is arbitrary, so fix it by requiring $\min_iy_if(x_i)=1$. The margin is then $\dfrac1{\lVert w\rVert}$ on each side, a **total width of $\dfrac2{\lVert w\rVert}$**.

```text
class +1  (y f(x) >= 1)
       o  o         o
                       f(x) = +1  - - - - - - -   <- margin boundary
       o      o                                    ^
     ----------------------------  f(x) = 0       | width 2/||w||
              s                                    v
                       f(x) = -1  - - - - - - -   <- margin boundary
       []   []     []
            class -1  (y f(x) >= 1)
       (s = support vector, lying on or inside a margin boundary)
```

Maximizing the margin means minimizing $\lVert w\rVert$. The **hard-margin primal** is:

$$
\min_{w,b}\ \tfrac12\lVert w\rVert^2\quad\text{s.t.}\quad y_i(w^\top x_i+b)\ge1\ \ \forall i
$$

This is a convex quadratic program (QP) with a unique solution. It exists only when the data is linearly separable.

## 3.2 Soft margin and hinge loss

Real data overlaps, so add slack $\xi_i\ge0$ and charge for it:

$$
\min_{w,b,\xi}\ \tfrac12\lVert w\rVert^2+C\sum_i\xi_i\quad\text{s.t.}\quad y_if(x_i)\ge1-\xi_i,\ \ \xi_i\ge0
$$

At the optimum $\xi_i=\max(0,\,1-y_if(x_i))$. Substituting gives the unconstrained **hinge-loss form**:

$$
\boxed{\ \tfrac12\lVert w\rVert^2+C\sum_i\max\big(0,\,1-y_if(x_i)\big)\ }
$$

### The hinge loss, term by term

The loss for a single point, with $f(x)=w^\top x+b$ and $y\in\{-1,+1\}$, is:

$$
\ell\big(y,f(x)\big)=\max\big(0,\;1-y\cdot f(x)\big)
$$

The product $y\cdot f(x)$ is the quantity to watch. It is positive when the prediction has the right sign, and it reaches $1$ exactly on the margin boundary.

| Where the point sits | Value of $y\cdot f(x)$ | Loss | Meaning |
|---|---|---|---|
| Outside the margin, correct side | $\ge 1$ | $0$ | Correct with a margin of at least 1, so there is no penalty |
| Inside the margin, correct side | $0< y\cdot f(x)<1$ | $1-y\,f(x)$, between 0 and 1 | The sign is right, but the point lies inside the desired buffer zone, so a small linear penalty applies |
| Wrong side of the boundary | $y\cdot f(x)<0$ | $1-y\,f(x)>1$ | Misclassified, and the penalty grows linearly with how far past the boundary the point is |

![Hinge loss plotted against y times f(x): zero to the right of 1, sloping up to the left](img/hinge-loss.png)

**Why "hinge"?** Plotted against $y\cdot f(x)$, the loss is a piecewise-linear curve with a sharp bend (the hinge) at $y\cdot f(x)=1$. To the right of the bend it is flat at $0$, and to the left it slopes upward as a straight line.

Two consequences follow, and the rest of the chapter relies on them:

- **Sparsity.** Points with $y\cdot f(x)\ge1$ contribute zero loss and zero gradient, so only points on or inside the margin (the support vectors) shape the solution.
- **Link to the slack variables.** The slack $\xi_i$ above is exactly this loss: $\xi_i=\max(0,1-y_if(x_i))$. So $\xi_i=0$ outside the margin, $0<\xi_i\le1$ inside it, and $\xi_i>1$ when misclassified.

This has the same structure as regularized logistic regression, with hinge loss in place of log loss. $C$ is the inverse of the regularization strength, so a large $C$ means a hard penalty on violations. The hinge loss is exactly zero beyond the margin, so confident points contribute nothing to the gradient, whereas log loss never reaches zero.

## 3.3 Effect of $C$ (interactive)

<div class="widget" id="w-svm" markdown="0">
<div class="controls">
<label>C <input class="c" max="2" min="-2" step="0.1" style="width:180px" type="range" value="0"/><span class="cv2 val">1</span></label>
<label><input class="out" type="checkbox"/> add an outlier</label>
</div>
<div class="legend">
<span><i class="dot" style="background:#2a78d6"></i>class +1 (circle)</span>
<span><i style="background:#eb6834"></i>class -1 (square)</span>
<span>ringed = support vector (y·f(x) ≤ 1)</span>
</div>
<div class="chartbox" style="height:340px"><canvas aria-label="Two-class scatter with SVM boundary, margin lines and ringed support vectors" class="cnv" role="img"></canvas></div>
<div class="metrics">
<div><span>margin width 2/‖w‖</span><b class="m1">-</b></div>
<div><span>support vectors</span><b class="m2">-</b></div>
<div><span>margin violations</span><b class="m3">-</b></div>
<div><span>train accuracy</span><b class="m4">-</b></div>
</div>
</div>

The widget fit a linear SVM to overlapping 2-D clusters and let you vary $C$ on a log scale. Reported quantities: margin width $2/\lVert w\rVert$, the number of support vectors, margin violations, and training accuracy.

| $C$ | Margin | Behaviour | Bias/variance |
|------------------|------------------|------------------|------------------|
| Small (about 0.01 to 0.1) | Wide | Many points sit inside the margin, so there are many support vectors | High bias, low variance |
| Large (about 10 to 100) | Narrow | The boundary tries to classify every training point correctly | Low bias, high variance |
| Large $C$ plus one outlier | Narrow | A single outlier can drag the whole boundary. Compare with small $C$. |  |

The widget’s optimizer was an approximate subgradient method, so margins could be slightly off at extreme $C$. The qualitative picture is what matters.

## 3.4 The dual (what makes kernels possible)

Start from the soft-margin primal and add multipliers $\alpha_i\ge0$ for the margin constraints and $\mu_i\ge0$ for $\xi_i\ge0$:

$$
\mathcal L=\tfrac12\lVert w\rVert^2+C\sum\xi_i-\sum\alpha_i\big[y_i(w^\top x_i+b)-1+\xi_i\big]-\sum\mu_i\xi_i
$$

Set the derivatives to zero:

- $\partial_w$: $w=\sum_i\alpha_iy_ix_i$. The weight vector is a combination of training points.
- $\partial_b$: $\sum_i\alpha_iy_i=0$
- $\partial_{\xi_i}$: $C-\alpha_i-\mu_i=0$, so $0\le\alpha_i\le C$

Substituting back gives the **dual**:

$$
\max_\alpha\ \sum_i\alpha_i-\tfrac12\sum_{i,j}\alpha_i\alpha_jy_iy_j\,\boxed{x_i^\top x_j}\quad\text{s.t.}\ \ 0\le\alpha_i\le C,\ \ \sum\alpha_iy_i=0
$$

The data enter **only through dot products**, which is the door for kernels.

**KKT complementary slackness** says what each $\alpha_i$ means:

| $\alpha_i$ | Point location                                 | $\xi_i$ |
|------------|------------------------------------------------|------------|
| $=0$ | outside the margin, $y_if\ge1$                 | 0          |
| $\in(0,C)$ | exactly on the margin, $y_if=1$              | 0          |
| $=C$ | inside the margin or misclassified, $y_if\le1$ | $\ge0$ |

Points with $\alpha_i>0$ are the **support vectors**. Only they determine $w$, and prediction is

$$
f(x)=\sum_{i\in SV}\alpha_iy_i\,x_i^\top x+b
$$

## 3.5 Kernels

Replace $x_i^\top x_j$ with $k(x_i,x_j)=\phi(x_i)^\top\phi(x_j)$. This gives a linear classifier in feature space $\phi(x)$, which is nonlinear in the input space, and you never compute $\phi$ explicitly.

Example in 2D: $k(x,z)=(x^\top z)^2$ equals $\phi(x)^\top\phi(z)$ with $\phi(x)=(x_1^2,\sqrt2x_1x_2,x_2^2)$. A $d$-dimensional polynomial of degree $p$ costs $O(d)$ via the kernel, versus $O(d^p)$ explicitly.

Common kernels:

- **Linear:** $x^\top z$
- **Polynomial:** $(\gamma x^\top z+r)^p$
- **RBF (Gaussian):** $\exp(-\gamma\lVert x-z\rVert^2)$, which corresponds to an *infinite-dimensional* $\phi$

Mercer’s condition requires $k$ to be symmetric positive semi-definite (the Gram matrix is PSD for any set of points), which guarantees the dual is still a convex QP.

For RBF, $\gamma$ sets the reach of each support vector. Large $\gamma$ gives tiny bumps around points and overfits. Small $\gamma$ gives a smooth, nearly linear boundary.

## 3.6 Interview points

- **Hinge vs logistic loss:** hinge is exactly zero beyond the margin, which gives sparsity in the support vectors. Log loss gives calibrated probabilities and is smooth. SVM outputs are not probabilities, so use Platt scaling or isotonic regression to calibrate them.
- **Scaling:** always standardize features, since the margin and RBF distance are scale-sensitive.
- **Cost:** training is roughly $O(n^2)$ to $O(n^3)$ for kernel SVMs, so it is poor for very large $n$. For linear SVMs on big data, use SGD or `LinearSVC` (liblinear).
- **Multiclass:** one-vs-rest or one-vs-one.
- **Tuning:** grid or random search over $C$ and $\gamma$, both on a log scale, with cross-validation.
- **Why maximize the margin?** The margin controls capacity (the VC-bound intuition). A larger margin means a smaller effective capacity and better generalization.

## 3.7 Practice questions and worked answers

### Q1. Reading the KKT conditions

**$\alpha_i=C$.** From $C-\alpha_i-\mu_i=0$ we get $\mu_i=0$, so $\xi_i\ge0$ is allowed to be non-zero. Complementary slackness forces $y_if(x_i)=1-\xi_i$ with $\xi_i\ge0$, so $y_if(x_i)\le1$. The point is inside the margin or on the wrong side:

- $0<\xi_i<1$: correctly classified but inside the margin
- $\xi_i=1$: exactly on the decision boundary
- $\xi_i>1$: misclassified

Its slack is $\xi_i=1-y_if(x_i)$. These are the “bounded” support vectors that pay the penalty.

**$\alpha_i=0$.** The point has $y_if(x_i)\ge1$ and $\xi_i=0$, so it is outside the margin (or exactly on it in the degenerate case). It has no influence on $w$, and you could delete it and retrain to get the same solution. This is where the sparsity comes from.

For completeness, $0<\alpha_i<C$ means the point sits exactly on the margin with $\xi_i=0$ and $y_if=1$. These are the points used to compute $b$.

### Q2. Why people care about the dual

1.  **Kernels.** The data appear only as $x_i^\top x_j$, so you can swap in $k(x_i,x_j)$ and work in a huge or infinite-dimensional feature space without computing $\phi$. The primal would need $w$ in that space explicitly.
2.  **Sparsity and prediction cost.** $f(x)=\sum_{i\in SV}\alpha_iy_ik(x_i,x)+b$ touches only support vectors, often a small fraction of the data. The dual also tells you which points matter.
3.  **Problem size.** The dual has $n$ variables instead of $d$. This helps when $d\gg n$ (text, genomics), and it is what makes kernels with huge $d_\phi$ feasible.
4.  **Solver structure.** The constraints are simple box constraints plus one equality, $\sum\alpha_iy_i=0$. This lets SMO (sequential minimal optimization) solve it by optimizing two $\alpha$s analytically at a time.

The flip side: for large $n$ and linear kernels, the primal with SGD or liblinear is usually faster.

### Q3. RBF with very large $\gamma$ and very large $C$

**What you’d see:** near-100% training accuracy and poor test accuracy, which is classic overfitting.

**Why:**

- Large $\gamma$ makes $k(x,z)=e^{-\gamma\lVert x-z\rVert^2}$ nearly zero for any two distinct points. The Gram matrix approaches the identity, so every point becomes its own isolated bump.
- Large $C$ makes violations costly, so the model uses all the flexibility $\gamma$ gives it to carve around every training point, including noisy ones and outliers.
- Almost every training point becomes a support vector (the model is nearly memorizing), and prediction on a new point far from all training points falls back to roughly $b$.

**What to change first: $\gamma$.** It sets the model’s capacity and smoothness, and it is the dominant knob for this failure. Reduce it by orders of magnitude, then tune $C$ on a log grid with cross-validation. A useful diagnostic is a large gap between training and CV scores. Reducing only $C$ while $\gamma$ is huge doesn’t help much, because the model is already too local to generalize.

A common starting point is `gamma='scale'`, which is $1/(d\cdot\mathrm{Var}(X))$. Search around it on a log scale, and always standardize features first.

### Q4. Verifying that $k(x,z)=(x^\top z)^2$ is a kernel

For $x,z\in\mathbb R^2$ take $\phi(x)=(x_1^2,\ \sqrt2\,x_1x_2,\ x_2^2)$. Then:

$$
\phi(x)^\top\phi(z)=x_1^2z_1^2+2x_1x_2z_1z_2+x_2^2z_2^2=(x_1z_1+x_2z_2)^2=(x^\top z)^2\ \checkmark
$$

So there is an explicit feature map, and $k$ is a valid kernel.

**A sum of valid kernels is valid.** Take $k=k_1+k_2$. For any points the Gram matrix is $K=K_1+K_2$, and a sum of PSD matrices is PSD, so Mercer’s condition holds. Equivalently, $k$ corresponds to the concatenated feature map $[\phi_1(x);\phi_2(x)]$, since $[\phi_1;\phi_2]^\top[\phi_1';\phi_2']=k_1+k_2$. Products of kernels are also valid (Schur product theorem), which is how you build things like polynomial kernels from linear ones.

## 3.8 Assumptions and inductive bias

**Assumptions**

- The classes are (approximately) separable by a hyperplane **in the chosen feature space**. The soft margin tolerates some violations.
- The **kernel is a meaningful similarity measure** for your data.
- Features are on comparable scales.
- No probabilistic model of the data is assumed.

**Inductive bias**

- Prefers the **maximum-margin** boundary, on the theory that a wide margin generalizes better (§3.1).
- With the RBF kernel it also assumes **smoothness**: nearby points share labels, and $\gamma$ sets how local “nearby” is.
- The solution is **sparse**, since it depends only on the support vectors (§3.4).

**What breaks when violated**

| Violation | Symptom | How to check | Usual fix |
|------------------|------------------|------------------|------------------|
| Poor kernel or hyperparameters | Low CV score, or a large train-test gap | Cross-validated grid over $C$ and $\gamma$ (log scale) | Try another kernel, reduce $\gamma$ and $C$ if overfitting |
| Unscaled features | One feature dominates the margin or distance | Compare results with and without standardization | Standardize |
| Heavy label noise with large $C$ | Boundary bends around mislabelled points | A large fraction of points are support vectors, and the CV score drops as $C$ grows | Reduce $C$ |
| Need for probabilities | Outputs are scores, not probabilities | Reliability diagram | Platt scaling or isotonic regression |
