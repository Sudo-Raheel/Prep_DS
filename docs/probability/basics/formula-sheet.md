# Master formula sheet and pitfalls checklist

Every formula with where it comes from.

| Topic | Formula | Where it comes from |
|----|----|----|
| 1 Conditional | P(A&#124;B) = P(A∩B)/P(B) | restrict to B, rescale by P(B) |
| 1 Multiplication | P(A∩B) = P(A&#124;B) P(B) | rearranged definition |
| 1 Chain rule | P(A∩B∩C) = P(A) P(B&#124;A) P(C&#124;A∩B) | repeated multiplication |
| 2 Total probability | P(B) = Σ P(B&#124;Aᵢ) P(Aᵢ) | split B along a partition, then multiply |
| 3 Bayes | P(A&#124;B) = P(B&#124;A) P(A) / P(B) | multiplication rule both ways |
| 3 Bayes (odds) | posterior odds = prior odds × likelihood ratio | LR = TPR/FPR for a positive test |
| 4 Independence | P(A∩B) = P(A) P(B), equivalently P(A&#124;B) = P(A) | definition |
| 4 At least one | 1 − ∏(1 − pᵢ) | complement of 'none', independence |
| 4 Conditional independence | P(A∩B&#124;C) = P(A&#124;C) P(B&#124;C) | independence inside the world C |
| 5 Expectation | E\[X\] = Σ x P(X = x) | probability-weighted average |
| 5 LOTUS | E\[g(X)\] = Σ g(x) P(X = x) | apply g to each value |
| 5 Linearity | E\[aX + bY\] = aE\[X\] + bE\[Y\] | no independence needed |
| 5 Indicator | E\[1_A\] = P(A) | 1·P(A) + 0·P(Aᶜ) |
| 5 Total expectation | E\[X\] = Σ E\[X&#124;Aᵢ\] P(Aᵢ) | weighted average of group means |
| 5 First success | E\[T\] = 1/p | condition on first trial |
| 6 Variance | Var(X) = E\[X²\] − (E\[X\])² | expand E\[(X−μ)²\] |
| 6 Scaling | Var(aX + b) = a² Var(X) | shift drops out, scale squares |
| 6 Covariance | Cov(X,Y) = E\[XY\] − E\[X\]E\[Y\] | expand E\[(X−μₓ)(Y−μᵧ)\] |
| 6 Variance of a sum | Var(X+Y) = Var(X) + Var(Y) + 2Cov(X,Y) | expand the square |
| 6 Correlation | ρ = Cov(X,Y)/(σₓ σᵧ), in \[−1, 1\] | unit-free covariance |
| 6 Sample mean | Var(X̄) = σ²/n (independent); (σ²/n)(1 + (n−1)ρ) (equicorrelated) | covariances vanish or add n(n−1)ρσ² |
| 6 Total variance | Var(X) = E\[Var(X&#124;Y)\] + Var(E\[X&#124;Y\]) | within plus between |
| 7a Binomial pmf | P(X = k) = C(n,k) pᵏ (1−p)ⁿ⁻ᵏ | one sequence times arrangements |
| 7a Binomial moments | mean np, variance np(1−p) | sum of n independent Bernoulli |
| 7a Sample proportion | mean p, SE = √(p(1−p)/n) | average of Bernoulli |
| 7b Poisson pmf | P(X = k) = e^(−λ) λᵏ/k! | limit of Binomial with p = λ/n |
| 7b Poisson moments | mean λ, variance λ | series manipulation |
| 7b Exponential | P(T \> t) = e^(−λt), mean 1/λ, variance 1/λ² | 'no events in \[0, t\]' |
| 7c Normal pdf | (1/(σ√(2π))) exp(−(x−μ)²/(2σ²)) | bell shape, area 1 |
| 7c Standardise | Z = (X − μ)/σ | linear transformation of a normal |
| 7c CLT | X̄ ≈ N(μ, σ²/n) | sum of many small independent effects |
| 7c 95% interval for a proportion | p̂ ± 1.96 √(p̂(1−p̂)/n) | normal approximation |

## Cross-topic pitfalls checklist

- **P(A|B) is not P(B|A).** Check which event is after the "given" bar and what the denominator is.
- **Accuracy is not precision.** With a tiny base rate most positives are false (Bayes).
- **Disjoint is not independent.** Pairwise independence is not mutual independence. Conditional and marginal independence do not imply each other.
- **E\[g(X)\] is not g(E\[X\]).** E\[XY\] = E\[X\]E\[Y\] needs independence or zero covariance. Linearity of expectation needs neither.
- **Variance of a sum needs the covariance term.** Var(aX) = a²Var(X). Var(X − Y) adds variances for independent X and Y.
- **Uncorrelated is not independent** (U-shaped relationships), except for jointly Gaussian variables.
- **Standard deviation versus standard error.** SE = σ/√n; correlated samples shrink the effective sample size.
- **Binomial needs fixed n, constant p, independence.** Variance below the mean fits a Binomial; variance above the mean signals overdispersion.
- **Match λ to the window length** for Poisson problems. Memorylessness is a strong assumption.
- **The CLT is about averages**, not the data, and needs finite variance. Use the continuity correction for discrete approximations. Normal tails are thin.
- **Use the complement** for "at least one" questions.
- **Always state assumptions aloud** in an interview (what "accuracy" means, independence, constant rate).
