# Probability basics

Tutorial notes for Topics 1 to 7c, with a live chart under each topic. Every symbol is defined in the glossary below and again at first use.

**Study loop for each topic:** read the theory, redo the worked examples without looking, attempt the practice problems (tap a problem to open its solution), then compare.

!!! note ""
    **Method for any probability problem:** (1) write down exactly what is given and what is asked, (2) list the surviving outcomes or the partition, (3) compute, (4) sanity-check: answers lie in 0 to 1, partitions add to 1, and an averaged answer sits between the smallest and largest conditional probability.

## Symbol glossary

| Symbol | Meaning |
|----|----|
| P(A) | probability of event A |
| Ω (omega) | the sample space, the set of all possible outcomes |
| A ∩ B | A and B both happen |
| A ∪ B | A or B or both happen |
| Aᶜ | A does not happen (complement), so P(Aᶜ) = 1 − P(A) |
| P(A&#124;B) | probability of A after learning B happened. The bar is read "given" |
| ⊥ | independent of. A ⊥ B means A and B are independent |
| Σ (capital sigma) | a sum, for example Σ x p(x) adds x p(x) over all values x |
| ∫ | integral, the area under a curve (the continuous version of a sum) |
| E\[X\] | expectation (probability-weighted average) of the random variable X |
| μ (mu) | the mean, E\[X\] |
| Var(X) | variance, the average squared distance from the mean |
| σ (sigma), σ² | standard deviation and variance (σ is the square root of the variance) |
| Cov(X, Y) | covariance of X and Y |
| ρ (rho) | correlation coefficient = Cov(X, Y) / (σ of X times σ of Y) |
| 1_A | indicator of event A: equals 1 if A happens, 0 otherwise |
| X̄ (X-bar) | the sample mean, the average of n observations |
| p̂ (p-hat) | the sample proportion, successes divided by n |
| SE | standard error, the standard deviation of a sample mean (σ divided by the square root of n) |
| iid | independent and identically distributed |
| pmf | probability mass function, P(X = x) for a discrete variable |
| pdf | probability density function, the curve whose area gives probabilities for a continuous variable |
| CDF | cumulative distribution function, P(X ≤ x) |
| X ~ D | X follows distribution D |
| n! (n factorial) | n × (n−1) × … × 1, with 0! = 1 |
| C(n, k) | n choose k = n! / (k! (n−k)!), the number of ways to pick k items from n |
| λ (lambda) | rate parameter: average number of events per interval (Poisson, Exponential) |
| e | Euler's number, about 2.71828 |
| N(μ, σ²) | Normal distribution with mean μ and variance σ² |
| Z, z-score | standard normal variable (mean 0, variance 1); z-score = number of standard deviations from the mean |
| φ(z), Φ(z) | standard normal pdf and CDF |
| CLT | central limit theorem |
| TPR, FPR | true positive rate (sensitivity or recall) and false positive rate |
| ≈, →, ∝ | approximately equal; tends toward; proportional to |

## Roadmap

| \#    | Topic                                   | Theory  | Practice set       |
|-------|-----------------------------------------|---------|--------------------|
| 1     | Conditional probability                 | Done    | Done (10 problems) |
| 2     | Law of total probability, tree diagrams | Done    | Done (5 problems)  |
| 3     | Bayes theorem, base-rate problems       | Done    | Done (6 problems)  |
| 4     | Independence                            | Done    | Done (6 problems)  |
| 5     | Expectation                             | Done    | Done (6 problems)  |
| 6     | Variance and covariance                 | Done    | Done (6 problems)  |
| 7a    | Bernoulli and Binomial                  | Done    | Not yet            |
| 7b    | Poisson and Exponential                 | Done    | Not yet            |
| 7c    | Normal and central limit theorem        | Done    | Not yet            |
| 7d    | Beta                                    | Not yet | Not yet            |
| Final | Mixed Q&A across all topics             | Not yet | Not yet            |

## Still to come

- **Topic 7d: Beta distribution**: density, mean and variance, why it is the natural prior for a probability, conjugacy with the Binomial (linking back to Bayes in Topic 3).
- **Practice sets for 7a, 7b, 7c (and 7d):** to include calculus-based problems on the Exponential and Normal, derivations, and interview-style questions.
- **Final mixed Q&A** across all topics.
- **Any extra notes** you want added after we discuss these notes.
