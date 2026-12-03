# 7b. Poisson and Exponential distributions

Two questions about events occurring at random moments (customer arrivals, calls, errors, typos): **how many** events happen in a fixed window (Poisson), and **how long** until the next event (Exponential). They are two views of the same process.

## Poisson distribution

**Use it for a count of events in a fixed interval of time or space,** when events are rare and random, with **no natural upper limit** on the count. Contrast the Binomial: a fixed number n of trials, count bounded by n. X ~ Poisson(λ), where **λ (lambda) is the average number of events per interval**:

$$
P(X=k)=e^{-\lambda}\,\frac{\lambda^k}{k!},\qquad k=0,1,2,\dots
$$

**Sums to 1:** the series e^λ = Σ λᵏ/k! gives Σ e^(−λ) λᵏ/k! = e^(−λ) · e^λ = 1.

**Where the formula comes from (limit of a Binomial).** Take Binomial(n, p) with p = λ/n so the mean np = λ stays fixed, and let n → ∞. P(X = k) = C(n,k)(λ/n)ᵏ (1 − λ/n)ⁿ⁻ᵏ. As n grows: C(n,k)/nᵏ → 1/k!; (1 − λ/n)ⁿ → e^(−λ); (1 − λ/n)^(−k) → 1. So P(X = k) → λᵏ e^(−λ)/k!. Intuition: cut an hour into a huge number of tiny slices, each with a tiny chance of an event.

**Mean and variance, derived:** E\[X\] = Σ k e^(−λ) λᵏ/k!. The k = 0 term is 0 and k/k! = 1/(k−1)!, so E\[X\] = λ e^(−λ) Σ λ^(k−1)/(k−1)! = λ e^(−λ) e^λ = **λ**. Also E\[X(X−1)\] = Σ k(k−1) e^(−λ) λᵏ/k! = λ². So E\[X²\] = λ² + λ and Var(X) = λ² + λ − λ² = **λ**.

!!! note ""
    **Mean = variance = λ is the signature of a Poisson.** Count data with variance clearly above the mean is **overdispersed** and not Poisson.

**Assumptions (a Poisson process):** events occur one at a time; counts in non-overlapping intervals are independent; the average rate is constant.

**Rate scaling:** a rate of λ per hour gives Poisson(λt) in a window of t hours. Always match λ to the window length. **Adding:** independent Poisson(λ₁) + Poisson(λ₂) = Poisson(λ₁ + λ₂).

## Poisson worked examples

**Customers per hour,** X ~ Poisson(3), e⁻³ ≈ 0.04979:

| k        | 0      | 1      | 2      | 3      | 4      |
|----------|--------|--------|--------|--------|--------|
| P(X = k) | 0.0498 | 0.1494 | 0.2240 | 0.2240 | 0.1680 |

P(none in an hour) = **0.0498**; P(exactly 3) = 27/6 × 0.04979 = **0.2240**; P(at least 1) = **0.9502**; P(at least 5) = 1 − 0.8153 = **0.1847**. In 30 minutes λt = 1.5, so P(none) = e^(−1.5) ≈ **0.2231**.

**Poisson versus Binomial:** 100 items each defective with probability 0.01. Exact P(X = 2) = C(100,2)(0.01)²(0.99)⁹⁸ ≈ **0.1848**; Poisson(1): e⁻¹/2 ≈ **0.1839**. Also P(at least one) exact 0.6340 versus Poisson 1 − e⁻¹ = 0.6321. Good when n is large and p small.

|  | Binomial | Poisson |
|----|----|----|
| Setting | n separate trials, count successes | events over a time or space interval |
| Maximum count | n | none |
| Parameters | n and p | λ only |
| Mean / variance | np / np(1−p) (variance below mean) | λ / λ (equal) |

<div class="pbviz" data-viz="poisson" markdown="0"></div>

## Exponential distribution

**A continuous random variable** can take any value in a range. The probability of an exact value is 0; probabilities are areas under a **probability density function (pdf)** f(x): P(a ≤ X ≤ b) = ∫ f(x) dx from a to b. The density is non-negative with total area 1, and E\[X\] = ∫ x f(x) dx. The **CDF** F(x) = P(X ≤ x) is the area to the left of x.

**The Exponential models the waiting time until the next event** in a Poisson process (the gap between consecutive events), with the same rate λ.

**Derivation from the Poisson.** Let T be the wait for the first event. "T \> t" means no events in \[0, t\], whose count is Poisson(λt), so:

$$
P(T>t)=e^{-\lambda t},\quad F(t)=1-e^{-\lambda t},\quad f(t)=\lambda e^{-\lambda t},\qquad t\ge0
$$

**Mean (shortcut for non-negative variables):** E\[T\] = ∫₀^∞ P(T \> t) dt = ∫₀^∞ e^(−λt) dt = **1/λ**.

**Second moment (integration by parts, u = t², dv = λe^(−λt) dt):** E\[T²\] = \[−t² e^(−λt)\] + ∫ 2t e^(−λt) dt = 0 + (2/λ)∫ t λe^(−λt) dt = (2/λ)(1/λ) = 2/λ². So **Var(T) = 2/λ² − 1/λ² = 1/λ²** and σ = 1/λ (equal to the mean). **Median:** solve 1 − e^(−λt) = 1/2, giving t = ln 2/λ ≈ 0.693/λ, below the mean (long right tail). Units: if λ = 3 per hour, mean wait = 1/3 hour = 20 minutes.

**Memoryless property:** P(T \> s + t given T \> s) = e^(−λ(s+t))/e^(−λs) = e^(−λt) = P(T \> t). Having already waited s with no event, the remaining wait has the same distribution as a fresh wait. The Exponential is the only continuous distribution with this property. **Caution:** a strong assumption; aging things (a five-year-old machine) are not memoryless. Use it only when the event rate really is constant.

**Minimum of independent Exponentials:** P(min(T₁, T₂) \> t) = e^(−λ₁t) e^(−λ₂t) = e^(−(λ₁+λ₂)t), so min(T₁, T₂) ~ Exponential(λ₁ + λ₂). It matches the Poisson addition rule.

<div class="pbviz" data-viz="expo" markdown="0"></div>

## Exponential worked example

Customers arrive at 3 per hour (0.05 per minute).

- Mean wait = **20 minutes**. Median ≈ 0.693 × 20 ≈ **13.9 minutes**.
- P(wait \> 30 minutes) = e^(−1.5) ≈ **0.2231** (same as P(no arrivals in 30 minutes)).
- P(wait &lt; 10 minutes) = 1 − e^(−0.5) ≈ **0.3935**.
- Memoryless check: 20 minutes already passed with nobody; P(at least 30 more minutes) = e^(−1.5) ≈ **0.2231**, same as a fresh wait.

## How Poisson and Exponential connect

| View                                 | Variable         | Distribution   |
|--------------------------------------|------------------|----------------|
| Count events in a window of length t | number of events | Poisson(λt)    |
| Time until the next event            | waiting time     | Exponential(λ) |

If gaps between events are independent Exponential(λ), counts in windows are Poisson, and vice versa. The same process described two ways. (This is also the overview Problem 3 about frauds at 3 per hour: P(none in 30 minutes) = e^(−1.5) ≈ 0.223; wait ~ Exponential(3 per hour), mean 20 minutes.)

!!! warning "Pitfalls"
    - Mismatched units for λ (rate per hour, window in minutes).
    - Using Poisson when there is a hard maximum count or defined n trials (use Binomial).
    - Ignoring overdispersion in bursty counts.
    - Assuming memorylessness for aging processes.
    - Confusing the Exponential mean 1/λ with the rate λ.
    - Treating a density value as a probability (f(t) can exceed 1; only area is probability).
    - Forgetting P(T = t) = 0 for a continuous variable, so P(T ≤ t) = P(T &lt; t).

## Checkpoint

- Write the Poisson pmf, say what λ is, show it sums to 1.
- Explain how Poisson arises from a Binomial with n large and p = λ/n.
- Derive that mean and variance are both λ; scale λ to the window.
- Derive the Exponential CDF from P(no events in \[0, t\]); compute mean 1/λ and variance 1/λ² with integrals.
- State and prove memorylessness, and say when it is unrealistic.
- Explain Poisson counts and Exponential gaps as one process.
