# Q16. Logistic regression

Symbols: $z=w\cdot x+b$ (the logit, the linear score); $p=\sigma(z)=\dfrac1{1+e^{-z}}$; $y\in\{0,1\}$ the label; $\lambda$ regularization strength. The full chapter is [Logistic regression](../classical-ml/logistic-regression.md); this page is the interview version.

## Assumption and loss

- **Assumption:** the log-odds are linear, $\log\dfrac p{1-p}=z$. Inverting gives the sigmoid.
- **Loss.** The Bernoulli likelihood is $p^y(1-p)^{1-y}$; maximizing it equals minimizing the negative log likelihood, which is binary cross-entropy. There is no closed form; it is solved iteratively (gradient descent, L-BFGS, Newton / iteratively reweighted least squares). The weights are fit jointly with the sigmoid inside the loss, not "linear regression then sigmoid".

## Convexity

With $p=\sigma(z)$, the loss per example simplifies to $\ell=\log(1+e^z)-y\,z$. Then

$$\nabla_w\ell=(p-y)\,x,\qquad H=p(1-p)\,x\,x^\top.$$

The Hessian is positive semidefinite ($v^\top Hv=p(1-p)(v\cdot x)^2\ge0$), so the loss is convex and has no bad local minima. If the classes are perfectly separable the weights grow without bound; L2 makes it strictly convex. MSE with a sigmoid is not convex, and its gradient carries the factor $p(1-p)$, which vanishes when saturated.

## Decision boundary

$p\ge0.5$ means $z\ge0$, so the boundary is the hyperplane $w\cdot x+b=0$ (a linear classifier). A threshold $t$ moves it to $z=\log\dfrac t{1-t}$ ($t=0.9$ gives $z\approx2.2$), a parallel shift. Raising the threshold lowers recall for sure; precision usually rises but is not guaranteed and gets noisy.

## Regularization

Add $\lambda\|w\|^2$ (L2) or $\lambda\sum|w_i|$ (L1); do not penalize the bias. L2 is a Gaussian prior, L1 a Laplace prior (maximum a posteriori). In scikit-learn $C=1/\lambda$.

**Standardize features first.** The penalty acts on weight size, which depends on units (income in rupees vs lakhs changes the penalty by about ten billion times), and standardizing also rounds out the loss surface for optimization.

## Calibration

Logistic regression is usually reasonably calibrated (log loss is a proper scoring rule), but strong regularization pulls probabilities toward 0.5, and resampling or class weights shift prevalence.

- **Check** with a reliability diagram, the expected calibration error $\sum\frac{n_{\text{bin}}}{N}\,|\text{observed}-\text{predicted}|$, and the Brier score $\overline{(p-y)^2}$.
- **Fix** on a held-out set with Platt scaling ($p'=\sigma(a\,s+b)$) or isotonic regression (a free-form increasing step function, needs more data).

**Assumptions and inductive bias.** Linear log-odds; independent errors; no strong multicollinearity. The bias is toward a linear boundary in the features you give it.
