# 6. Variance and covariance

Expectation says where a distribution is centred; variance says how spread out it is; covariance says how two variables move together. Compare Game X (+₹1 or −₹1, each 1/2) and Game Y (+₹100 or −₹100, each 1/2): both have mean 0, but very different spread.

## Variance

Let μ = E\[X\].

$$
\operatorname{Var}(X)=E[(X-\mu)^2]=E[X^2]-(E[X])^2
$$

It is the average squared distance from the mean. The standard deviation σ = √Var(X) has the same units as X (variance has squared units). **Why square?** Otherwise positive and negative deviations cancel (E\[X − μ\] = 0 always); squaring also penalises large deviations more.

**Shortcut derivation (uses only linearity):** E\[(X−μ)²\] = E\[X² − 2μX + μ²\] = E\[X²\] − 2μE\[X\] + μ² = E\[X²\] − 2μ² + μ² = E\[X²\] − μ². Since variance is never negative, E\[X²\] ≥ (E\[X\])² always.

- Game X: E\[X²\] = 1, mean 0, Var = 1, σ = 1. Game Y: Var = 10,000, σ = 100.
- **One die:** E\[X\] = 3.5, E\[X²\] = 91/6, so Var = 91/6 − 49/4 = (182 − 147)/12 = **35/12 ≈ 2.917**, σ ≈ 1.708.
- The Topic 5 pmf (−1, 0, 2, 5): E\[X²\] = 6.7, (E\[X\])² = 2.89, Var = **3.81**.
- **Bernoulli(p):** X² = X so E\[X²\] = p and Var = p − p² = **p(1 − p)**, largest (0.25) at p = 1/2, zero at p = 0 or 1.

## Properties of variance

- Var(X) ≥ 0, and = 0 exactly when X is constant.
- Var(X + b) = Var(X): shifting does not change spread.
- Var(aX) = a² Var(X): scaling by a scales spread by |a| and variance by a².

$$
\operatorname{Var}(aX+b)=a^2\operatorname{Var}(X),\qquad \sigma(aX+b)=|a|\,\sigma(X)
$$

Proof: E\[aX + b\] = aμ + b, so Var = E\[(aX + b − aμ − b)²\] = E\[a²(X−μ)²\] = a²Var(X). Example: Fahrenheit F = 1.8C + 32; if Celsius has σ = 5, Fahrenheit has σ = 9 (the +32 drops out). **Var(−X) = Var(X)**, never negative.

## Covariance

$$
\operatorname{Cov}(X,Y)=E[(X-\mu_X)(Y-\mu_Y)]=E[XY]-E[X]\,E[Y]
$$

Cov \> 0: when X is above its mean, Y tends to be above its mean (move together). Cov &lt; 0: move oppositely. Cov = 0: no **linear** tendency (this does not mean independence).

Properties: Cov(X,X) = Var(X); symmetric; Cov(X, c) = 0 for a constant c; Cov(aX + b, cY + d) = ac Cov(X,Y); bilinear (Cov(X + Z, Y) = Cov(X,Y) + Cov(Z,Y)); independent variables have Cov = 0 (because E\[XY\] = E\[X\]E\[Y\]).

**Small joint example:** (X, Y) equally likely (0,0), (1,1), (1,0), (2,1). E\[X\] = 1, E\[Y\] = 0.5, E\[XY\] = 0.75, so Cov = 0.75 − 0.5 = **0.25** (positive).

## Variance of a sum

$$
\operatorname{Var}(X+Y)=\operatorname{Var}(X)+\operatorname{Var}(Y)+2\operatorname{Cov}(X,Y)
$$

**Derivation:** Var(X+Y) = E\[((X−μₓ) + (Y−μᵧ))²\] = E\[(X−μₓ)²\] + E\[(Y−μᵧ)²\] + 2E\[(X−μₓ)(Y−μᵧ)\]. Similarly Var(X − Y) = Var(X) + Var(Y) − 2Cov(X,Y). For independent (or uncorrelated) X and Y the covariance term vanishes and **Var(X − Y) = Var(X) + Var(Y)**: subtracting a noisy quantity does not cancel its noise.

**General sum:** Var(ΣXᵢ) = ΣVar(Xᵢ) + Σᵢ≠ⱼ Cov(Xᵢ, Xⱼ) (n(n−1) ordered pairs).

**Dice examples:** independent dice: Var(X+Y) = 35/12 + 35/12 = **35/6 ≈ 5.83**. The same die twice: Var(X+X) = Var(2X) = 4 × 35/12 = **35/3 ≈ 11.67** (perfect positive dependence doubles the noise versus independence). Var(X − X) = 0.

**Diversification:** positively correlated quantities add risk; uncorrelated add less; negatively correlated can reduce it.

## Correlation

$$
\rho=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\,\sigma_Y}
$$

ρ is unit-free and always lies in \[−1, 1\]. ρ = +1 or −1 exactly when Y = aX + b (a \> 0 or a &lt; 0). ρ = 0 means uncorrelated. Example (the joint table above): Var(X) = 0.5, Var(Y) = 0.25, ρ = 0.25/(0.7071 × 0.5) ≈ **0.707**. Caveats: it measures only linear association, is sensitive to outliers, and correlation is not causation.

<div class="pbviz" data-viz="scatter" markdown="0"></div>

## Independent implies uncorrelated, but not the reverse

Independent gives E\[XY\] = E\[X\]E\[Y\], so Cov = 0. **Counterexample:** X uniform on {−1, 0, 1}, Y = X². E\[X\] = 0 and XY = X³ = X so E\[XY\] = 0; Cov = 0. But Y is a function of X: P(Y = 0 given X = 0) = 1 while P(Y = 0) = 1/3. The relationship is a symmetric U-shape, so positive and negative sides cancel in the covariance. (Same with X ~ N(0,1), Y = X².) **Exception:** if X and Y are jointly Gaussian (together bell-shaped), uncorrelated does imply independent.

## Variance of the sample mean

X₁, …, Xₙ iid (independent and identically distributed) with variance σ²; X̄ = their average.

$$
\operatorname{Var}(\bar X)=\frac1{n^2}\operatorname{Var}\Big(\sum X_i\Big)=\frac1{n^2}\,(n\sigma^2)=\frac{\sigma^2}{n}
$$

The covariance terms vanish because of independence. The **standard error** is σ/√n; halving it needs 4× the data.

**If every pair has correlation ρ:** Var(ΣXᵢ) = nσ² + n(n−1)ρσ², so Var(X̄) = (σ²/n)\[1 + (n−1)ρ\]. As n grows this tends to ρσ², not 0: averaging cannot remove a shared correlated part. **Effective sample size** = n / \[1 + (n−1)ρ\]. Example: n = 100, ρ = 0.1: factor 10.9, effective size ≈ 9.2. Repeated measurements on the same user carry much less information than their count suggests.

<div class="pbviz" data-viz="se" markdown="0"></div>

## Variance of a count

Independent indicators (Binomial): Var = np(1 − p).

**Dependent indicators, aces in a 5-card hand:** each indicator has variance (1/13)(12/13) = 12/169; for two cards P(both aces) = 1/221, so Cov = 1/221 − 1/169 = **−4/2873** (negative). Var = 5(12/169) + 20(−4/2873) = 940/2873 ≈ **0.327**, versus 0.355 with replacement. Sampling without replacement shrinks the variance by (N − n)/(N − 1) = 47/51 (finite-population correction).

## Law of total variance

$$
\operatorname{Var}(X)=E\big[\operatorname{Var}(X\mid Y)\big]+\operatorname{Var}\big(E[X\mid Y]\big)
$$

Total variance = average within-group variance + variance of the group means. Example: two equally likely groups, A with mean 0 and variance 1, B with mean 4 and variance 1. Within part = 1; between part = variance of {0, 4} around overall mean 2 = 4; total = **5**. Check: E\[X²\] = ½(1 + 0) + ½(1 + 16) = 9, minus 2² = 5. Underlies ANOVA and "explained versus unexplained variance" (R²).

!!! warning "Pitfalls"
    - Var(X+Y) = Var(X) + Var(Y) only if uncorrelated; otherwise add 2Cov.
    - Var(aX) = a²Var(X), not a·Var(X); Var(aX + b) ignores b.
    - Var(X − Y) adds the variances (for independent X, Y).
    - Uncorrelated is not independent.
    - Variance is never negative (a negative answer is an arithmetic error).
    - Variance has squared units; report σ.
    - Assuming iid when samples are correlated understates the standard error.
    - One outlier can change ρ dramatically; correlation is not causation.

## Checkpoint

- Define Var(X) and derive E\[X²\] − (E\[X\])²; state Var(aX + b) = a²Var(X).
- Define Cov and ρ; say what ρ = ±1 and 0 mean.
- Derive Var(X+Y) and its X − Y version.
- Give the X uniform on {−1,0,1}, Y = X² counterexample.
- Derive Var(X̄) = σ²/n and explain how correlation inflates it.
- State the law of total variance in words.

## Practice problems with solutions

Method: get E\[X\] and E\[X²\] first, then apply the variance rules.

??? question "Problem 1 (shortcut and scaling)"
    X takes 0, 1, 2, 4 with probabilities 0.1, 0.4, 0.3, 0.2.

    \(a\) E\[X\] = 0.4 + 0.6 + 0.8 = **1.8**; E\[X²\] = 0.4 + 1.2 + 3.2 = **4.8**; Var = 4.8 − 3.24 = **1.56**; σ ≈ **1.249**.

    \(b\) Y = 3 − 2X: E\[Y\] = 3 − 3.6 = **−0.6**; Var(Y) = (−2)² × 1.56 = **6.24**; σ ≈ **2.498** (the +3 drops out; the sign vanishes when squared).

??? question "Problem 2 (opposite face of a die)"
    Y = 7 − X, Var(X) = 35/12.

    \(a\) Var(Y) = **35/12**. (b) Cov(X, 7 − X) = 0 − Var(X) = **−35/12**. (c) ρ = (−35/12)/(35/12) = **−1**.

    \(d\) Var(X+Y) = 35/12 + 35/12 − 2(35/12) = **0**; indeed X + Y = 7 always.

    \(e\) Var(X − Y) = 35/12 + 35/12 + 2(35/12) = **35/3**; check: X − Y = 2X − 7, variance 4 × 35/12.

??? question "Problem 3 (two investments)"
    Var(A) = 16, Var(B) = 25, Cov(A,B) = −6; portfolio P = 0.6A + 0.4B.

    \(a\) ρ = −6/(4 × 5) = **−0.3**.

    \(b\) Var(P) = 0.36(16) + 0.16(25) + 2(0.6)(0.4)(−6) = 5.76 + 4.00 − 2.88 = **6.88**, σ ≈ **2.62%**.

    \(c\) With Cov = 0: **9.76** (σ ≈ 3.12%). With ρ = +1: Cov = 20, Var = 5.76 + 4 + 9.6 = **19.36**, σ = 4.4% = 0.6(4) + 0.4(5). Diversification: portfolio σ (2.62%) is below both individual σ values.

??? question "Problem 4 (zero covariance, dependent)"
    X equally likely −2, −1, 1, 2; Y = |X|.

    \(a\) E\[X\] = 0, E\[Y\] = 1.5, XY takes −4, −1, 1, 4 so E\[XY\] = 0; **Cov = 0**.

    \(b\) P(Y = 1) = 1/2 but P(Y = 1 given X = 1) = 1: **dependent**.

    \(c\) The relationship is V-shaped; for negative X, Y falls as X rises, for positive X it rises, and the two halves cancel in the covariance.

??? question "Problem 5 (sample mean)"
    σ = 12.

    \(a\) n = 36: SE = 12/6 = **2**. (b) SE = 1 needs √n = 12, **n = 144**. (c) SE from 2 to 0.5 (factor 4): n grows **16×**.

    \(d\) n = 36, pairwise ρ = 0.2: Var(X̄) = (144/36)\[1 + 35(0.2)\] = 4 × 8 = **32**, SE ≈ **5.66** (nearly 3× the independent value), effective sample size = 36/8 = **4.5**.

??? question "Problem 6 (total variance)"
    City A (60%): mean 30, σ = 5. City B (40%): mean 50, σ = 10.

    \(a\) Overall mean = 18 + 20 = **38**.

    \(b\) Within-city variance = 0.6(25) + 0.4(100) = **55**.

    \(c\) Between-city variance = 0.6(30−38)² + 0.4(50−38)² = 38.4 + 57.6 = **96**.

    \(d\) Total = **151**, σ ≈ **12.29 minutes**. Check: E\[X²\] = 0.6(925) + 0.4(2600) = 1595; 1595 − 38² = 151. Most of the spread (96 of 151) comes from differences between cities.
