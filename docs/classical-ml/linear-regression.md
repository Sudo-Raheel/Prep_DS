# 1. Linear regression

## 1.1 Setup

A real-valued target $y\in\mathbb R$ and features $x\in\mathbb R^d$. The model says the **conditional mean is linear** in $x$:

$$
y=w^\top x+b+\varepsilon,\qquad \mathbb E[\varepsilon\mid x]=0\;\;\Longrightarrow\;\;\mathbb E[y\mid x]=w^\top x+b
$$

**Notation.** Absorb the intercept as in the logistic regression chapter: append a constant 1 to every input, $x_i\leftarrow[x_i;1]$, and write $w\leftarrow[w;b]$. Stack the rows into the $n\times p$ design matrix $X$ with $p=d+1$, and the targets into $y\in\mathbb R^n$. Then the predictions are $\hat y=Xw$.

"Linear" means linear **in the parameters** $w$, not in the raw inputs. A model like $y=w_0+w_1x+w_2x^2+w_3\log z$ is still linear regression, because the features $x, x^2, \log z$ are fixed transformations and $w$ enters linearly. This is how linear regression fits curves (§1.8).

## 1.2 Loss: least squares, and why

Ordinary least squares (OLS) picks $w$ to minimize the sum of squared residuals:

$$
\mathcal L(w)=\frac1{2n}\sum_{i=1}^n\big(y_i-x_i^\top w\big)^2=\frac1{2n}\lVert y-Xw\rVert^2
$$

**Where the square comes from (MLE).** Assume the noise is Gaussian, $\varepsilon_i\sim\mathcal N(0,\sigma^2)$, independent across samples. Then $y_i\mid x_i\sim\mathcal N(x_i^\top w,\sigma^2)$, and the negative log-likelihood is

$$
-\log L(w,\sigma^2)=\frac n2\log(2\pi\sigma^2)+\frac1{2\sigma^2}\lVert y-Xw\rVert^2 .
$$

For any fixed $\sigma^2$ the first term is constant in $w$, so **maximizing the Gaussian likelihood is exactly minimizing squared error**. This is the same move as logistic regression, where a Bernoulli likelihood gave cross-entropy. The [MLE and MAP](../probability/mle-map.md) notes cover the general recipe.

Two consequences worth stating:

- Squared loss is minimized by the **conditional mean**. Absolute loss would give the conditional median instead (§1.10 Q2).
- A residual of 10 costs 100 times as much as a residual of 1, so a few outliers can dominate the fit.

## 1.3 Normal equations and a worked example

**Gradient.** For one sample, $\ell_i=\tfrac12(x_i^\top w-y_i)^2$, so $\nabla_w\ell_i=(\hat y_i-y_i)\,x_i$. Averaging:

$$
\nabla_w\mathcal L=\frac1nX^\top(Xw-y)=\frac1nX^\top(\hat y-y)
$$

This has exactly the form of the logistic regression gradient $\frac1nX^\top(\hat p-y)$. Both are generalized linear models with a canonical link, which is why the gradients match.

**Hessian.** Differentiating once more gives $H=\frac1nX^\top X$, which does not depend on $w$ at all. For any $v$, $v^\top X^\top Xv=\lVert Xv\rVert^2\ge0$, so $H\succeq0$ and the loss is a convex quadratic bowl. It is strictly convex, with a unique minimizer, exactly when $X$ has full column rank.

**Normal equations.** Setting the gradient to zero:

$$
X^\top X\,\hat w=X^\top y\quad\Longrightarrow\quad\boxed{\,\hat w=(X^\top X)^{-1}X^\top y\,}\quad\text{(when }X^\top X\text{ is invertible)}
$$

With a single feature this reduces to the familiar formulas $\hat w_1=\dfrac{\sum_i(x_i-\bar x)(y_i-\bar y)}{\sum_i(x_i-\bar x)^2}$ and $\hat b=\bar y-\hat w_1\bar x$.

**Worked example.** Take $x=(1,2,3,4)$ and $y=(2,3,5,6)$, so $\bar x=2.5$ and $\bar y=4$.

| $i$ | $x_i-\bar x$ | $y_i-\bar y$ | product | $(x_i-\bar x)^2$ |
|---:|---:|---:|---:|---:|
| 1 | −1.5 | −2 | 3.0 | 2.25 |
| 2 | −0.5 | −1 | 0.5 | 0.25 |
| 3 | 0.5 | 1 | 0.5 | 0.25 |
| 4 | 1.5 | 2 | 3.0 | 2.25 |
| sum | | | 7.0 | 5.00 |

- Slope $\hat w_1=7/5=1.4$, intercept $\hat b=4-1.4\times2.5=0.5$.
- Fitted values $(1.9,\,3.3,\,4.7,\,6.1)$, residuals $e=(0.1,\,-0.3,\,0.3,\,-0.1)$.
- Check: $\sum_ie_i=0$ and $\sum_ix_ie_i=0.1-0.6+0.9-0.4=0$. The residuals are orthogonal to every column of $X$, which is what the normal equations say (§1.4).
- $\text{RSS}=0.01+0.09+0.09+0.01=0.2$ and $\text{TSS}=\sum(y_i-\bar y)^2=10$, so $R^2=1-0.2/10=0.98$.

## 1.4 Geometry: projection onto the column space

The fitted vector $\hat y=X\hat w$ lies in the column space of $X$, the set of all vectors $Xw$. Least squares picks the point in that space **closest to $y$**, which is the orthogonal projection:

$$
\hat y=Hy,\qquad H=X(X^\top X)^{-1}X^\top
$$

$H$ is called the **hat matrix** (it puts the hat on $y$). It is symmetric and idempotent ($H^2=H$, projecting twice changes nothing), and its trace equals $p$, the number of parameters.

The residual $e=y-\hat y=(I-H)y$ is perpendicular to the column space, so $X^\top e=0$. That one line is the normal equations again. With an intercept column of ones, it implies the residuals sum to zero.

The diagonal entries $h_{ii}$ are the **leverages**. A point with large $h_{ii}$ (far from the bulk of the data in feature space) pulls the fitted line toward itself. Since $\sum_ih_{ii}=p$, the average leverage is $p/n$, and values above about $2p/n$ deserve a look.

## 1.5 Solving it in practice

| Method | Cost | When to use |
|---|---|---|
| Normal equations (Cholesky of $X^\top X$) | $O(nd^2+d^3)$ | Small, well-conditioned problems |
| QR decomposition of $X$ | $O(nd^2)$ | The standard default in statistics packages |
| SVD of $X$ | $O(nd^2)$, larger constant | Rank-deficient or ill-conditioned $X$, gives the minimum-norm solution |
| Gradient descent or SGD | $O(nd)$ per pass | Very large $n$ or $d$, streaming data |

- **Avoid forming $X^\top X$ when it is ill-conditioned.** Its condition number is the square of that of $X$, $\kappa(X^\top X)=\kappa(X)^2$, so solving the normal equations loses twice as many digits as QR does.
- **Never compute the inverse explicitly.** Solve the linear system instead.
- **Gradient descent step size.** The Hessian is $\frac1nX^\top X$, so gradient descent converges for $\eta<2/L$ with $L=\lambda_{\max}(X^\top X)/n$. Ill-conditioned features (very different scales) make the bowl a long narrow valley and slow convergence, which is why you standardize features before gradient-based training.

## 1.6 Inference: standard errors, Gauss–Markov, and $R^2$

Treat $X$ as fixed and assume $\mathrm{Var}(\varepsilon)=\sigma^2I$. Substituting $y=Xw+\varepsilon$ into the OLS formula gives $\hat w=w+(X^\top X)^{-1}X^\top\varepsilon$, so

$$
\mathbb E[\hat w]=w,\qquad\mathrm{Var}(\hat w)=\sigma^2(X^\top X)^{-1}.
$$

- **Unbiased** whenever $\mathbb E[\varepsilon\mid X]=0$.
- **Estimate of $\sigma^2$:** $\hat\sigma^2=\text{RSS}/(n-p)$. Dividing by $n$ (the MLE) is biased low, because the fit has already used $p$ degrees of freedom.
- **Standard errors and $t$-tests:** $\text{SE}(\hat w_j)=\hat\sigma\sqrt{[(X^\top X)^{-1}]_{jj}}$, and under Gaussian noise $\hat w_j/\text{SE}(\hat w_j)$ follows a [$t$ distribution](../statistical-inference/p-value/t-distribution.md) with $n-p$ degrees of freedom. In the worked example, $\hat\sigma^2=0.2/2=0.1$, $\text{SE}(\hat w_1)=\sqrt{0.1/5}\approx0.141$, and $t\approx9.9$.

**Gauss–Markov theorem.** If the model is linear, $X$ has full rank, $\mathbb E[\varepsilon\mid X]=0$, and the errors are uncorrelated with constant variance $\sigma^2$, then OLS is **BLUE**: the best (lowest-variance) linear unbiased estimator. Normality is **not** needed for this. It is only needed for exact $t$ and $F$ tests in small samples. Note the word "unbiased": ridge regression is biased and can have lower mean squared error, which does not contradict the theorem.

**$R^2$ and its limits.** $R^2=1-\text{RSS}/\text{TSS}$ is the fraction of variance in $y$ explained by the fit.

- Adding any feature, even pure noise, can never decrease the training $R^2$, because the old solution is still available. Adjusted $R^2=1-(1-R^2)\dfrac{n-1}{n-d-1}$ charges for each extra feature.
- A high $R^2$ does not mean the model is correct (a curved relationship can have $R^2=0.9$ with a clear pattern in the residuals), and a low $R^2$ can still come with precise, useful coefficients. Judge predictive models on held-out error instead.

## 1.7 Regularization: ridge, lasso, elastic net

**Ridge (L2).** Minimize $\lVert y-Xw\rVert^2+\lambda\lVert w\rVert^2$ (not penalizing the intercept). Setting the gradient to zero:

$$
\hat w_{\text{ridge}}=(X^\top X+\lambda I)^{-1}X^\top y
$$

- $X^\top X+\lambda I$ has eigenvalues $\mu_j+\lambda\ge\lambda>0$, so it is **always invertible**, even with collinear features or $d>n$. This is the same eigenvalue-shift argument as in the logistic regression chapter (§2.9).
- **Shrinkage in the SVD basis.** With $X=UDV^\top$, the ridge fit is $X\hat w_{\text{ridge}}=\sum_ju_j\dfrac{d_j^2}{d_j^2+\lambda}u_j^\top y$. Directions with large singular value $d_j$ (lots of spread in the data) are barely shrunk. Directions with small $d_j$, where the data says little and OLS has high variance, are shrunk hard.
- **Bayesian view:** ridge is the MAP estimate under a prior $w\sim\mathcal N(0,\tau^2I)$, with $\lambda=\sigma^2/\tau^2$.

**Lasso (L1).** Minimize $\tfrac12\lVert y-Xw\rVert^2+\lambda\lVert w\rVert_1$. There is no closed form in general (solved by coordinate descent), but it sets some coefficients **exactly to zero**, so it does feature selection (§1.10 Q3). It is the MAP estimate under a Laplace prior.

**Elastic net** combines both penalties. It keeps lasso's sparsity but, like ridge, tends to keep groups of correlated features together instead of picking one at random.

As with any penalty on weights, **standardize the features first**. Otherwise the penalty depends on the arbitrary units each feature is measured in. Choose $\lambda$ by cross-validation.

## 1.8 Overfitting and regularization (interactive)

<div class="widget" id="w-poly" markdown="0">
<div class="controls">
<label>polynomial degree <input type="range" class="deg" min="1" max="12" step="1" value="3" style="width:140px"><span class="dv val">3</span></label>
<label>ridge λ <input type="range" class="lam" min="-7" max="1" step="0.5" value="-7" style="width:160px"><span class="lv val">0</span></label>
</div>
<div class="legend">
<span><i class="dot" style="background:#2a78d6"></i>15 training points</span>
<span><i style="background:#6250d6"></i>fitted polynomial</span>
<span>dashed: true function sin(πx)</span>
</div>
<div class="chartbox" style="height:320px"><canvas class="cv" role="img" aria-label="Polynomial regression fit to 15 noisy points from a sine curve, with sliders for degree and ridge penalty"></canvas></div>
<div class="metrics">
<div><span>train MSE</span><b class="m1">-</b></div>
<div><span>test MSE (200 new points)</span><b class="m2">-</b></div>
<div><span>‖w‖ (without intercept)</span><b class="m3">-</b></div>
</div>
<p class="wnote">Data: y = sin(πx) + Gaussian noise with σ = 0.3, so even the true function has test MSE about 0.09. Features are 1, x, x², …, x^degree. The intercept is not penalized.</p>
</div>

The widget fits polynomial features of increasing degree to 15 noisy points by least squares, optionally with a ridge penalty. Typical values from this data:

| Setting | Train MSE | Test MSE | What you observe |
|---|---:|---:|---|
| Degree 1, $\lambda=0$ | 0.44 | 0.36 | A straight line cannot follow the sine: underfitting (high bias). |
| Degree 3, $\lambda=0$ | 0.12 | 0.15 | Close to the true curve. Test error is near the best achievable. |
| Degree 9, $\lambda=0$ | 0.02 | 0.40 | The curve starts chasing individual points. |
| Degree 12, $\lambda=0$ | 0.01 | 5.3 | Wild oscillations between and beyond the points, and $\lVert w\rVert$ in the thousands: overfitting (high variance). |
| Degree 12, $\lambda=0.1$ | 0.13 | 0.15 | Ridge tames the same 13 features back to a smooth curve. |
| Degree 12, $\lambda=10$ | 0.49 | 0.54 | Too much shrinkage, back to underfitting. |

Two lessons: training error alone always rewards more flexibility, and you can control capacity either by limiting the features (degree) or by keeping all of them and shrinking the weights ($\lambda$).

## 1.9 Interview points

- **Interpreting a coefficient:** $w_j$ is the expected change in $y$ for a one-unit increase in $x_j$, **holding the other features fixed**. With correlated features "holding the others fixed" may describe a situation that never happens in the data. If $y$ is log-transformed, a one-unit change in $x_j$ multiplies $y$ by $e^{w_j}$, about $100\,w_j$ percent for small $w_j$.
- **Correlation is not causation:** a coefficient is causal only if there are no omitted confounders ($\mathbb E[\varepsilon\mid x]=0$ holds with respect to the causal model).
- **Categorical features:** one-hot encode and drop one level (or drop the intercept). Keeping all levels plus an intercept makes $X$ rank-deficient, the "dummy-variable trap".
- **Outliers:** squared loss gives them quadratic influence. Use Huber loss or absolute loss for robustness, and check leverage and Cook's distance.
- **Scaling:** not needed for plain OLS predictions (rescaling a feature just rescales its coefficient), but needed for regularization and for gradient descent.
- **Linear vs logistic regression:** same linear score $w^\top x$. Linear regression models $\mathbb E[y\mid x]$ directly with Gaussian noise, logistic regression passes the score through a sigmoid and uses a Bernoulli likelihood. Using linear regression on 0/1 labels (the "linear probability model") can predict values outside $[0,1]$.

## 1.10 Practice questions and worked answers

### Q1. Derive the normal equations. When is $X^\top X$ singular, and what then?

Expand the loss: $\lVert y-Xw\rVert^2=y^\top y-2w^\top X^\top y+w^\top X^\top Xw$. The gradient is $-2X^\top y+2X^\top Xw$, and setting it to zero gives $X^\top X\,w=X^\top y$.

$X^\top X$ is singular exactly when the columns of $X$ are linearly dependent:

- more parameters than samples ($p>n$),
- a feature that is an exact linear combination of others (for example, total = part A + part B),
- the dummy-variable trap (all one-hot levels plus an intercept).

Then there are infinitely many minimizers. They all give the **same fitted values** $\hat y$, because the projection onto the column space is unique, but the coefficients are not identifiable. Remedies: remove the redundant columns, add a ridge penalty ($X^\top X+\lambda I$ is always invertible), or use the pseudo-inverse $X^+y$, which picks the minimum-norm solution. Gradient descent started from $w=0$ also converges to the minimum-norm solution, because its updates $X^\top(\cdot)$ never leave the row space of $X$.

### Q2. Why squared error? What if the noise is not Gaussian?

Under Gaussian noise, the negative log-likelihood is $\frac1{2\sigma^2}\lVert y-Xw\rVert^2$ plus a constant (§1.2), so least squares is the MLE. The MLE of the noise variance is $\text{RSS}/n$, which is biased. The unbiased version divides by $n-p$.

If the noise is **Laplace**, $p(\varepsilon)\propto e^{-|\varepsilon|/s}$, the negative log-likelihood is proportional to $\sum_i|y_i-x_i^\top w|$. That is least absolute deviations, which estimates the **conditional median** and is far less sensitive to outliers, since a large residual costs linearly rather than quadratically. **Huber loss** is quadratic for small residuals and linear for large ones, a common compromise.

Note that OLS is still unbiased and BLUE without Gaussian noise (§1.6). What you lose is efficiency against heavy tails and exact small-sample tests.

### Q3. Ridge vs lasso: why does lasso give exact zeros?

**Orthonormal design** ($X^\top X=I$), where OLS gives $\hat w=X^\top y$ and both penalties have closed forms:

| Penalty | Objective | Solution |
|---|---|---|
| Ridge | $\tfrac12\lVert y-Xw\rVert^2+\tfrac\lambda2\lVert w\rVert^2$ | $\hat w_j/(1+\lambda)$, a proportional shrink |
| Lasso | $\tfrac12\lVert y-Xw\rVert^2+\lambda\lVert w\rVert_1$ | $\mathrm{sign}(\hat w_j)\,(\lvert\hat w_j\rvert-\lambda)_+$, a soft threshold |

For example, with OLS coefficients $(3,\ 0.5,\ -1.2)$ and $\lambda=1$, ridge gives $(1.5,\ 0.25,\ -0.6)$, while lasso gives $(2,\ 0,\ -0.2)$. Ridge never reaches zero. Lasso subtracts a fixed amount and clips, so small coefficients become exactly zero.

**Geometry.** Write the penalty as a constraint, $\lVert w\rVert_1\le t$ or $\lVert w\rVert_2\le t$. The elliptical contours of the RSS grow until they first touch the constraint region. The L1 ball is a diamond with corners on the axes, and the first contact is usually at a corner, where some coordinates are zero. The L2 ball is round, so contact happens at a generic point with all coordinates non-zero.

**Practical differences:** with a group of correlated features, lasso tends to keep one and drop the rest (somewhat arbitrarily, and unstably across resamples), while ridge spreads the weight across them. When $d>n$, lasso selects at most $n$ features. Elastic net is the usual answer when you want sparsity and stability together.

### Q4. Two features are highly correlated. What happens to the fit?

**Predictions** are mostly fine within the range of the training data, because the model only needs the combination of the two features, which is well determined.

**Coefficients** are not. Their variance is

$$
\mathrm{Var}(\hat w_j)=\frac{\sigma^2}{\sum_i(x_{ij}-\bar x_j)^2}\cdot\frac1{1-R_j^2},
$$

where $R_j^2$ is the $R^2$ from regressing feature $j$ on all the other features. The second factor is the **variance inflation factor**, $\text{VIF}_j=1/(1-R_j^2)$. With two features at correlation 0.95, $R_j^2=0.9025$ and $\text{VIF}\approx10.3$, so the standard error is about $\sqrt{10.3}\approx3.2$ times larger than with uncorrelated features. Symptoms: large standard errors, coefficients that flip sign between resamples, and individually "insignificant" features that are jointly significant.

**Fixes:** drop or combine the correlated features (for example average them, or use PCA), use ridge regression, or collect data where they vary independently. A VIF above about 5 to 10 is the usual warning level.

## 1.11 Assumptions and inductive bias

**Assumptions**

- **Linearity:** $\mathbb E[y\mid x]$ is linear in the (possibly transformed) features.
- **Exogeneity:** $\mathbb E[\varepsilon\mid x]=0$, so no omitted variable is correlated with the included features. Needed for unbiased coefficients.
- **Independent errors** (no autocorrelation), and **constant variance** (homoscedasticity). Needed for the usual standard errors and for Gauss–Markov.
- **No perfect multicollinearity:** $X$ has full column rank (§1.10 Q1).
- **Normal errors** only for exact small-sample $t$ and $F$ tests and prediction intervals. Not needed for unbiasedness, and large samples make the tests approximately valid anyway.

**Inductive bias**

- Prefers functions that are **linear and additive** in the features: each feature has a constant effect regardless of the others, unless you add interaction terms.
- Squared loss targets the conditional mean and weights large errors heavily.
- Ridge adds a preference for small weights spread across features. Lasso adds a preference for sparse weights.
- Predictions **extrapolate linearly** beyond the training range, which can be useful or badly wrong.

**What breaks when violated**

| Violation | Symptom | How to check | Usual fix |
|---|---|---|---|
| Nonlinear relationship | Underfitting, curved pattern in residuals | Residuals vs fitted values plot | Transform features, add polynomial, spline, or interaction terms |
| Heteroscedasticity | Standard errors and p-values wrong (coefficients still unbiased) | Funnel shape in residuals vs fitted, Breusch–Pagan test | Robust (HC) standard errors, weighted least squares, log-transform $y$ |
| Correlated errors (time series, groups) | Standard errors too small, overconfident tests | Durbin–Watson test, residual autocorrelation plot | HAC (Newey–West) or clustered standard errors, time-series models |
| Multicollinearity | Unstable, sign-flipping coefficients, large standard errors | VIF, condition number of $X^\top X$ | Drop or combine features, ridge (§1.10 Q4) |
| Outliers and high-leverage points | Fit pulled toward a few points | Leverage $h_{ii}$, Cook's distance (§1.4) | Investigate them, Huber or absolute loss |
| Omitted confounder | Biased coefficients that do not reflect causal effects | Domain knowledge, coefficients changing a lot when a variable is added | Include the confounder, instrumental variables, randomized experiments |
| Non-normal errors | Small-sample tests and intervals inaccurate | Q-Q plot of residuals | Larger samples, bootstrap intervals, transform $y$ |
