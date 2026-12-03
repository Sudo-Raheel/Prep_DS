# Clarifications and the early overview Q&A

Points from our discussion that sit outside a single topic: the original overview, its five problems (and which topic each belongs to), and how the topics were ordered.

## The original checklist

Conditional probability, Bayes' theorem (with base-rate problems), independence, expectation, variance and covariance, and the common distributions (Bernoulli, Binomial, Poisson, Normal, Exponential, Beta) and when each applies. We then agreed to go **one topic at a time, slowly and in depth**, with practice problems after the theory and notes plus Q&A compiled afterwards, keeping the depth at what the interview is likely to ask, defining every symbol before using it, and explaining where each formula comes from.

## Why the topics are in this order

1.  Conditional probability (the foundation).
2.  Law of total probability (supplies the denominator of Bayes).
3.  Bayes' theorem (flips the conditioning).
4.  Independence (including the conditional independence used in Bayes updates).
5.  Expectation.
6.  Variance and covariance (build on expectation).
7.  Distributions, which use everything before them (Binomial uses independence, expectation and variance; Poisson and Exponential are derived from the Binomial and from probabilities of "no events").

## Distribution summary table (when each applies)

| Distribution | Models | Mean | Variance | Example |
|----|----|----|----|----|
| Bernoulli(p) | one yes/no trial | p | p(1−p) | is this transaction fraud? |
| Binomial(n, p) | number of successes in n independent trials | np | np(1−p) | frauds in a batch of n transactions |
| Poisson(λ) | number of rare independent events in a fixed interval | λ | λ | alerts per hour |
| Normal(μ, σ²) | sums or averages of many small effects | μ | σ² | measurement noise, sample means (CLT) |
| Exponential(λ) | waiting time between Poisson events | 1/λ | 1/λ² | time until the next event |
| Beta(α, β) | an unknown probability in \[0, 1\] | α/(α+β) | αβ/\[(α+β)²(α+β+1)\] | uncertainty about a rate (to be covered in 7d) |

**Relationships interviewers probe:**

- Binomial → Poisson when n is large, p small and np = λ moderate.
- Binomial → Normal when np and n(1−p) are both large (about 10 or more), by the CLT.
- Poisson ↔ Exponential: Poisson process counts are Poisson; gaps between events are Exponential(λ).
- The Exponential is memoryless: P(T \> s+t given T \> s) = P(T \> t) (often the wrong assumption for aging things).
- Independent Poisson variables add: Poisson(λ₁) + Poisson(λ₂) = Poisson(λ₁ + λ₂); independent normals add (means add, variances add).
- Beta is the conjugate prior for the Bernoulli and Binomial: prior Beta(α, β) plus k successes in n trials gives posterior **Beta(α + k, β + n − k)**; Beta(1,1) is uniform; α and β behave like pseudo-counts of successes and failures. Example: prior Beta(2, 98) for a fraud rate, then 5 frauds in 1,000: posterior Beta(7, 1093), mean ≈ 0.64%.
- Poisson caveat: mean must equal variance; if variance exceeds the mean (overdispersion, common with bursts) use a Negative Binomial.
- Normal facts: 68–95–99.7; z = 1.96 for 95%; standardise Z = (X − μ)/σ.

## The five overview problems, mapped to topics

These appeared in my first message, before we agreed the slow pace. They are solved here and also belong to later topics.

| \#  | Problem                                | Topic it belongs to             |
|-----|----------------------------------------|---------------------------------|
| 1   | Precision from TPR, FPR and base rate  | Topic 3 (Bayes)                 |
| 2   | Var(X̄) = σ²/n and the CLT              | Topic 6 (variance) and 7c (CLT) |
| 3   | Poisson process, 3 frauds per hour     | 7b (Poisson and Exponential)    |
| 4   | Zero covariance but dependent          | Topic 4 and Topic 6             |
| 5   | Binomial versus Poisson, P(at least 1) | 7a and 7b                       |

??? question "Overview Problem 1: precision from TPR, FPR and base rate"
    TPR = 90%, FPR = 2%, fraud rate = 0.5%. Of 10,000 transactions: 50 fraud (45 flagged), 9,950 legit (199 flagged), 244 flagged. Precision = 45/244 ≈ **18.4%**. In a queue of 10,000 flags: about **1,844 true** and **8,156 false**. A 2% false-positive rate applied to 9,950 legit transactions gives 199, more than four times the 45 true catches. In an interview, add that you would tune the threshold to the cost of review versus the cost of missed fraud.

??? question "Overview Problem 2: Var(X̄) = σ²/n and the CLT"
    Var(X̄) = (1/n²) Var(ΣXᵢ) = (1/n²)(nσ²) = σ²/n; independence is used only to make covariances zero. E\[X̄\] = μ by linearity. Standard error σ/√n. Correlated samples make Var(X̄) larger than σ²/n. The CLT adds the shape: X̄ is approximately Normal for large n even for skewed X (skewness of X̄ shrinks like 1/√n; Exponential data has skewness 2, about 0.37 at n = 30). Needs finite variance and roughly independent data; it is about the mean, not about X itself.

??? question "Overview Problem 3: Poisson process, 3 frauds per hour"
    Rate 3 per hour. (a) No fraud in 30 minutes: N ~ Poisson(1.5), P(N = 0) = e^(−1.5) ≈ **0.2231**. (b) Wait for the next one ~ Exponential(3 per hour), mean 20 minutes, standard deviation 20 minutes, with P(T \> 0.5 hours) = e^(−1.5) (consistent with (a)). Memoryless; real fraud is often bursty, so a constant-rate Poisson process is a baseline.

??? question "Overview Problem 4: zero covariance but dependent"
    X ~ N(0,1), Y = X²: Cov = E\[X³\] − E\[X\]E\[X²\] = 0, yet Y is a deterministic function of X. Discrete version: X uniform on {−1, 0, 1}, Y = X²; Cov = 0 but P(Y = 0 given X = 0) = 1 versus P(Y = 0) = 1/3. Covariance measures only linear association. Independent implies uncorrelated; uncorrelated does not imply independent (except for jointly Gaussian variables).

??? question "Overview Problem 5: Binomial versus Poisson, P(at least 1)"
    100 independent transactions, p = 0.01. Exact: 1 − 0.99¹⁰⁰ ≈ **0.6340**. Poisson(λ = np = 1): 1 − e⁻¹ ≈ **0.6321**. Difference about 0.002. Compute "at least one" by the complement.

## Quick-fire questions with short answers

- **Why is accuracy misleading for fraud detection?** The base rate dominates: predicting "never fraud" gets 99.9% accuracy and zero value.
- **Two children:** one is a boy gives P(both boys) = 1/3; the older is a boy gives 1/2.
- **Monty Hall:** switching wins with probability 2/3.
- **Variance of a Bernoulli(p):** p(1−p), maximised at p = 0.5.
- **Var of Poisson(λ):** λ.
- **Mean of an Exponential with rate 2 per hour:** 0.5 hours.
- **Are uncorrelated variables independent?** No (X and X² counterexample).
- **Prior Beta(2, 98), then 5 frauds in 1,000?** Posterior Beta(7, 1093), mean ≈ 0.64%.
