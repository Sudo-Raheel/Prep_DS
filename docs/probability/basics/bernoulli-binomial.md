# 7a. Bernoulli and Binomial distributions

A **named distribution** is a ready-made description of a common pattern, defined by **parameters** (the numbers that pin it down). Here the parameters are **p** (probability of success on one trial) and **n** (number of trials, Binomial only). The interview skill is to recognise which distribution fits and to state the assumptions that make it fit.

## Bernoulli distribution

**Models one trial with two outcomes** (one coin flip, one transaction fraudulent or not, one visitor clicking or not). X ~ Bernoulli(p): X = 1 (success) with probability p, X = 0 (failure) with probability 1 − p.

- **Mean:** E\[X\] = 1·p + 0·(1−p) = **p**.
- **Variance:** X² = X, so E\[X²\] = p and Var(X) = p − p² = **p(1 − p)**: zero at p = 0 or 1 (no uncertainty), largest (0.25) at p = 1/2.
- A Bernoulli variable is an **indicator**, so E\[X\] = P(event). The Topic 5 indicator trick is "break a count into Bernoulli pieces".

## Binomial distribution

**Models the number of successes in n repeated trials.** The four conditions (state them in an interview):

1.  Fixed number of trials n, decided in advance.
2.  Two outcomes on each trial.
3.  The same success probability p on every trial.
4.  Independent trials.

Then X ~ Binomial(n, p), and X = I₁ + … + Iₙ, the sum of n independent Bernoulli(p) variables. So Bernoulli(p) = Binomial(1, p).

**Deriving the pmf, P(X = k) for k successes:**

1.  **One specific sequence** (say successes first, then failures): by independence the probability is pᵏ (1−p)ⁿ⁻ᵏ. Every arrangement with k successes has the same probability.
2.  **Count the arrangements:** the number of ways to choose which k of n trials succeed is C(n, k) = n! / (k! (n−k)!). Reason: there are n! orderings of the n trials; the order within the successes (k!) and within the failures ((n−k)!) does not matter, so divide those out.
3.  **Multiply** (arrangements are mutually exclusive, each with the same probability):

$$
P(X=k)=\binom nk\,p^k\,(1-p)^{n-k},\qquad k=0,1,\dots,n
$$

Sums to 1 by the binomial theorem: Σ C(n,k) pᵏ (1−p)ⁿ⁻ᵏ = (p + (1−p))ⁿ = 1.

**Mean and variance (from the Bernoulli sum):** linearity (Topic 5) gives **E\[X\] = np**. Independence makes covariances zero, so variances add (Topic 6): **Var(X) = np(1 − p)**; σ = √(np(1−p)).

**Shape:** symmetric at p = 0.5; leans toward small values if p &lt; 0.5 (long right tail) and toward large values if p \> 0.5; the mode sits near np.

<div class="pbviz" data-viz="binom" markdown="0"></div>

## Worked examples

**Example 1: five fair flips.** X ~ Binomial(5, 0.5), P(X = k) = C(5,k)/32:

| k        | 0     | 1     | 2     | 3     | 4     | 5     |
|----------|-------|-------|-------|-------|-------|-------|
| C(5, k)  | 1     | 5     | 10    | 10    | 5     | 1     |
| P(X = k) | 0.031 | 0.156 | 0.313 | 0.313 | 0.156 | 0.031 |

P(exactly 2 heads) = 10/32 = **0.3125**. Mean 2.5, variance 1.25.

**Example 2: defective items.** Batch of 10, each independently defective with probability 0.1; X ~ Binomial(10, 0.1). P(none) = 0.9¹⁰ ≈ **0.3487**. P(exactly 1) = 10(0.1)(0.9)⁹ ≈ **0.3874**. P(at least 2) = 1 − 0.3487 − 0.3874 = **0.2639** (use the complement for "at least"). Mean 1, variance 0.9, σ ≈ 0.95.

**Example 3: guessing on a test.** 10 questions, 4 options each, all guessed (p = 0.25). Mean 2.5, σ = √(10 × 0.25 × 0.75) ≈ 1.37. P(at least 6 correct) = P(6) + … + P(10) ≈ 0.01622 + 0.00309 + 0.00039 + 0.00003 + 0.000001 ≈ **0.0197** (about 2%): 6 is more than two standard deviations above the mean.

**Example 4: at least one in many trials.** 50 items, each independently defective with probability 0.02: P(at least one) = 1 − (0.98)⁵⁰ ≈ **0.636**. In general P(X ≥ 1) = 1 − (1 − p)ⁿ.

## The sample proportion (common in A/B testing)

With n independent yes/no outcomes, the **sample proportion** is p̂ = X/n (successes divided by n). Since it is the average of n Bernoulli variables (Topics 5 and 6): E\[p̂\] = p (unbiased); Var(p̂) = p(1−p)/n (this is σ²/n with σ² = p(1−p)); standard error = √(p(1−p)/n).

Example: n = 100 visitors, true click rate 0.10: SE = √(0.1 × 0.9/100) = **0.03** (about ±3 percentage points). n = 400 gives 0.015. The SE depends on p itself and is largest near p = 0.5. Note the count X has standard deviation √(np(1−p)) and the proportion has √(p(1−p)/n); they differ by the factor n.

## Bernoulli versus Binomial in plain words

The **number of successes is modelled by the Binomial**, not by the Bernoulli. A Bernoulli covers a single trial, where the only possible "number of successes" is 0 or 1 (which is why Bernoulli = Binomial with n = 1). Example with ad clicks (each visitor clicks with probability 0.1, independently):

- **Bernoulli, one visitor:** "Does this visitor click?" Two answers, yes (1) or no (0). Use it for one individual trial; it is the building block.
- **Binomial, a group:** "Out of these 100 visitors, how many click?" Answer 0 to 100. Use it for the total count over a fixed number of independent trials with the same p. The Binomial is just "add up the Bernoulli results".

| The thing you measure | Use |
|----|----|
| Yes/no for a single case | Bernoulli |
| A count of yeses out of n cases | Binomial |
| A fraction of yeses out of n cases | Binomial count divided by n (the sample proportion) |

Data like "100 visitors, 10 clicks" can be seen as 100 separate Bernoulli outcomes or as one Binomial count; the Binomial just records the total. If you care about individual visitors (for example modelling each visitor's click probability with logistic regression), each visitor is a Bernoulli. If p differs between visitors (mobile versus desktop), the total is not exactly Binomial, although each visitor is still a Bernoulli with its own p.

## Relationships

- Bernoulli(p) = Binomial(1, p).
- Independent Binomial(n₁, p) + Binomial(n₂, p) = Binomial(n₁ + n₂, p).
- Large n, small p, np moderate: approximately Poisson (7b).
- Large n: approximately Normal (7c).

## When the Binomial does not fit

- **Trials not independent** (clustered data): real variance exceeds np(1−p), called **overdispersion**.
- **p varies from trial to trial.**
- **Sampling without replacement from a small population:** the correct distribution is the hypergeometric, with slightly smaller variance (the aces-in-a-hand example). With a very large population the Binomial approximates it.
- **Number of trials not fixed:** flipping until the first success is the geometric distribution, with mean 1/p.
- **Useful fact:** Binomial variance np(1−p) is always less than the mean np. If count data has variance clearly above its mean, a Binomial (or Poisson) is probably the wrong model.

!!! warning "Pitfalls"
    - Forgetting the binomial coefficient (pᵏ(1−p)ⁿ⁻ᵏ is only one arrangement).
    - Using the Binomial without independence or constant p.
    - Summing many terms instead of using the complement for "at least".
    - Mixing up n and k, or p and 1 − p.
    - Confusing the standard error of the count with that of the proportion.
    - Treating the Binomial as the model for "number of trials until success" (that is geometric).

## Checkpoint

- State the Bernoulli pmf and derive mean p and variance p(1−p).
- List the four Binomial conditions and which can fail.
- Derive the Binomial pmf (one arrangement times C(n, k)).
- Derive mean np and variance np(1−p).
- Compute "exactly k" and "at least k" probabilities.
- Give the mean and standard error of the sample proportion.
- Explain why variance below the mean suggests a Binomial and above the mean suggests overdispersion.
