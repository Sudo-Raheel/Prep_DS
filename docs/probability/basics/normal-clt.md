# 7c. The Normal distribution and the central limit theorem

Why it matters: (1) many quantities are sums of many small independent effects, which look bell-shaped; (2) it is fully described by two numbers, μ and σ², and sums of normals are normal; (3) the central limit theorem (CLT) makes averages of almost any distribution approximately Normal, the foundation of confidence intervals and many tests.

## Definition

X ~ N(μ, σ²) has the probability density function

$$
f(x)=\frac{1}{\sigma\sqrt{2\pi}}\exp\!\Big(-\frac{(x-\mu)^2}{2\sigma^2}\Big)
$$

(exp(a) means e raised to the power a.) Where each part comes from:

- **(x − μ)² with a minus sign in the exponent:** highest at x = μ, falling symmetrically: the bell shape.
- **Dividing by 2σ²:** sets the scale; the curve depends on distance measured in units of σ, namely (x − μ)/σ.
- **The constant 1/(σ√(2π)):** makes the total area 1. It comes from the known integral ∫ e^(−z²/2) dz = √(2π) over all z. The 1/σ offsets stretching the curve horizontally by σ. Peak height ≈ 0.3989/σ.

**Mean and variance are really μ and σ²** (check on the standard normal φ(z) = e^(−z²/2)/√(2π)): the mean is 0 by symmetry; for the variance, zφ(z) = −φ′(z), so E\[Z²\] = ∫ z·\[zφ(z)\] dz = \[−zφ(z)\] + ∫ φ(z) dz = 0 + 1 = 1.

**Properties:** symmetric about μ; mean = median = mode = μ. **68–95–99.7 rule** (more precisely 68.27%, 95.45%, 99.73% within 1, 2, 3 standard deviations). Cut-offs to memorise: **z = 1.645** (5% in the upper tail, 90% two-sided), **z = 1.96** (95% two-sided, 2.5% in each tail), **z = 2.576** (99% two-sided).

<div class="pbviz" data-viz="normal" markdown="0"></div>

## Standardising

$$
Z=\frac{X-\mu}{\sigma}\sim N(0,1),\qquad P(X\le x)=\Phi\!\Big(\frac{x-\mu}{\sigma}\Big)
$$

If X ~ N(μ, σ²) define Z = (X − μ)/σ. By Topic 6 rules E\[Z\] = 0 and Var(Z) = 1, and a linear transformation of a normal is normal, so Z ~ N(0, 1). Φ is the standard normal CDF, a left-tail area (for an upper tail use 1 − Φ).

**Exam scores N(70, 10²):**

- P(score \> 85): z = 1.5, P = 1 − Φ(1.5) = 1 − 0.9332 = **0.0668**.
- P(60 &lt; score &lt; 80): z from −1 to +1 = **0.6827**.
- 90th percentile: Φ(z) = 0.90 gives z ≈ 1.2816, so 70 + 12.816 ≈ **82.8**.
- Common use: flag values with |z| \> 3 as outliers (only 0.27% of normal data lie that far out), which only makes sense if the data is roughly normal.

## Sums and differences of independent normals

If X ~ N(μ₁, σ₁²) and Y ~ N(μ₂, σ₂²) are independent:

$$
\begin{aligned}X+Y&\sim N(\mu_1+\mu_2,\ \sigma_1^2+\sigma_2^2)\\ X-Y&\sim N(\mu_1-\mu_2,\ \sigma_1^2+\sigma_2^2)\end{aligned}
$$

Means add by linearity; variances add by independence (even for a difference); the result is exactly normal. **Variances add, standard deviations do not.** Example: weights X ~ N(10, 1²) and Y ~ N(12, 2²) grams; W = X + Y ~ N(22, 5), σ = √5 ≈ 2.236. P(W \> 25): z = 3/2.236 = 1.342, P ≈ 1 − 0.9102 = **0.0898**. For jointly normal variables, uncorrelated implies independent.

## The central limit theorem (CLT)

Let X₁, …, Xₙ be iid with mean μ and finite variance σ², and X̄ their average. As n grows,

$$
\frac{\bar X-\mu}{\sigma/\sqrt n}\to N(0,1)
$$

In practice X̄ ≈ N(μ, σ²/n), and the sum ΣXᵢ ≈ N(nμ, nσ²). The **mean μ and variance σ²/n** of X̄ were already derived from linearity and independence (Topics 5 and 6) for any n. What the CLT adds is the **shape**: bell-shaped for large n **whatever the shape of the individual Xᵢ**.

**Intuition:** an average is a sum of many small independent contributions; large deviations in one direction are usually offset in the other, the specific features (skew, lumps) average out, and only the mean and variance survive.

**Requirements:** independent (or weakly dependent) observations; finite variance (fails for heavy-tailed data such as the Cauchy); large enough n (rule of thumb n ≥ 30, but strongly skewed data need more; the skewness of X̄ shrinks like 1/√n).

<div class="pbviz" data-viz="clt" markdown="0"></div>

**Example 1, average of dice.** 100 rolls: one die has μ = 3.5, σ² = 35/12 ≈ 2.917, so X̄ ≈ N(3.5, 0.029167), SE ≈ 0.1708. P(X̄ \> 3.7): z = 0.2/0.1708 ≈ 1.171, P ≈ **0.121**.

**Example 2, normal approximation to the Binomial with continuity correction.** 100 fair flips: X ~ Binomial(100, 0.5), mean 50, σ = 5. P(X ≥ 60): the discrete value 60 occupies the interval 59.5 to 60.5, so use 59.5: z = 1.9, P ≈ 1 − 0.9713 = **0.0287**. Without the correction z = 2 gives 0.0228; the exact Binomial answer is **0.0284**. Use the approximation when both np and n(1−p) are at least about 10.

**Example 3, a 95% interval for a sample proportion.** n = 400, p̂ = 0.10: SE = √(0.1 × 0.9/400) = 0.015. Interval p̂ ± 1.96 × SE = 0.10 ± 0.0294, about **(0.071, 0.129)**. The 1.96 is the z-value leaving 2.5% in each tail.

**Poisson with large λ** (about 10 or more) is also approximately N(λ, λ).

!!! warning "Pitfalls"
    - "The data become normal as n grows" is wrong: the CLT is about the distribution of the average (or sum), not of individual observations.
    - Adding standard deviations instead of variances for independent normals.
    - The CLT needs finite variance; heavy-tailed data (very large transaction amounts) can make averages unstable.
    - The normal's tails are thin: real data often has heavier tails, so a 3-sigma event happens more often than 0.27%.
    - Forgetting the continuity correction for a discrete distribution.
    - Using 68–95–99.7 on non-normal data.
    - Reading Φ the wrong way: it is a left-tail area, so upper tails need 1 − Φ(z).
    - Treating a density value as a probability (P(X = x) = 0 for a continuous variable).
    - Confusing standard deviation (individual observations) with standard error σ/√n (the sample mean).
    - Ignoring dependence between observations (effective sample size is smaller, Topic 6).

## Checkpoint

- Write the Normal pdf and explain each part, including where 1/(σ√(2π)) comes from.
- Standardise and use z-scores; know 1.645, 1.96, 2.576.
- Combine independent normals (variances add).
- State the CLT precisely and say what it adds beyond the mean and variance formulas.
- Apply the normal approximation to a Binomial with continuity correction.
- Compute a 95% interval for a sample proportion.
- List situations where the CLT or the normal model fails.
