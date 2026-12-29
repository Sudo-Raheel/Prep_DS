# Probability Q&A

Interview-style questions, each with a short answer and the derivation behind it.

## Q1. Undersampling shifts the priors. What does cost reweighting change?

**Question.** With random undersampling, calibration is off because the class priors change. What changes when we use cost reweighting (class weights in the loss) instead?

**Short answer.** The same thing. Cost reweighting does not change the likelihood either. Like undersampling, it acts on the **prior**, as long as the weight depends only on the class. So the model's predicted odds are off by a constant factor, which gives a constant **logit offset** with the same kind of fix.

### Symbols

| Symbol | Meaning |
|---|---|
| $x$ | features |
| $y\in\{0,1\}$ | label |
| $\pi=P(y=1)$ | the true prior (prevalence of the positive class) |
| $\eta(x)=P(y=1\mid x)$ | the true posterior probability |
| $p(x\mid y)$ | the class-conditional density (the "likelihood") |
| $w_1,\,w_0$ | loss weights on positive and negative samples |
| $q(x)$ | the model's predicted probability when trained with the weighted loss |

### Derivation

At a single point $x$, the weighted log-loss risk is

$$
R(q)=w_1\,\eta(x)\,\big(-\ln q\big)+w_0\,\big(1-\eta(x)\big)\,\big(-\ln(1-q)\big)
$$

The first term is the loss when the label is positive (probability $\eta$), the second when it is negative (probability $1-\eta$). Setting $\dfrac{dR}{dq}=0$ gives

$$
-\frac{w_1\,\eta}{q}+\frac{w_0\,(1-\eta)}{1-q}=0
\quad\Longrightarrow\quad
\frac{q(x)}{1-q(x)}=\frac{w_1}{w_0}\cdot\frac{\eta(x)}{1-\eta(x)}
$$

So the **predicted odds are the true odds multiplied by $w_1/w_0$**.

In Bayes form, write the true odds as likelihood ratio times prior odds:

$$
\frac{q}{1-q}=\underbrace{\frac{p(x\mid 1)}{p(x\mid 0)}}_{\text{likelihood ratio (unchanged)}}\cdot\underbrace{\frac{w_1\,\pi}{w_0\,(1-\pi)}}_{\text{prior odds, rescaled}}
$$

The likelihood ratio is untouched. The weights only multiply the prior odds, exactly as if positives were $w_1/w_0$ times more common. That is why a class weight $r$ on the positives is equivalent to oversampling the positives by a factor $r$.

### Correction

$$
\operatorname{logit}\eta(x)=\operatorname{logit}q(x)-\ln\frac{w_1}{w_0}
$$

This is the same kind of constant shift as for undersampling. If you keep a fraction $\beta$ of the negatives, the shift was $+\ln\beta$. The two agree: keeping a fraction $\beta$ of negatives is, in expectation, the same as giving negatives weight $\beta$, so $w_1/w_0=1/\beta$ and $-\ln(1/\beta)=+\ln\beta$.

### Worked example

Weight positives 10 times as heavily as negatives ($w_1/w_0=10$), and the model outputs $q=0.5$. Then $\operatorname{logit}q=0$, so

$$
\operatorname{logit}\eta=0-\ln 10\quad\Longrightarrow\quad\eta=\frac{1}{1+10}\approx 9\%
$$

This matches the undersampling example in [Imbalanced data](../ml-breadth/imbalanced-data.md#calibration) ($\beta=0.1$, $p_s=0.5$, true probability about 9%).

### What to remember

- Both undersampling and class-dependent cost weights change the **prior odds**, not the likelihood ratio $p(x\mid1)/p(x\mid0)$.
- The effect on the output is a constant shift in logit space, so the **ranking (and AUC) is unchanged**. Only the probability values and any fixed threshold are affected.
- Fix it by subtracting $\ln(w_1/w_0)$ from the logit (or adding $\ln\beta$ for undersampling), or choose the decision threshold on the weighted scale.
- This holds only when the weight depends **only on the class**. Weights that depend on $x$ (per-example costs) also change the likelihood side, and this simple correction no longer applies.

---

# Quick-fire questions (Q2 onward)

Short questions and answers across the probability basics, distributions and MLE/MAP pages. Click a question to reveal the answer.

## Conditional probability and Bayes

??? question "Q2. Define conditional probability and give the multiplication rule."

    $P(A\mid B)=P(A\cap B)/P(B)$ for $P(B)>0$: restrict the world to $B$ and ask what share of it is $A$. Rearranged, $P(A\cap B)=P(A\mid B)\,P(B)$.

??? question "Q3. State the law of total probability."

    If $B_1,\dots,B_k$ partition the sample space, $P(A)=\sum_i P(A\mid B_i)\,P(B_i)$. It supplies the denominator in Bayes' theorem and is what a probability tree computes.

??? question "Q4. State Bayes' theorem and name the parts."

    $P(H\mid E)=\dfrac{P(E\mid H)\,P(H)}{P(E)}$: posterior $=$ likelihood $\times$ prior $/$ evidence. It flips the conditioning from $P(E\mid H)$ to $P(H\mid E)$.

??? question "Q5. A test is 99% sensitive and 99% specific, and prevalence is 1%. What is $P(\text{disease}\mid\text{positive})$?"

    $\dfrac{0.99\times0.01}{0.99\times0.01+0.01\times0.99}=50\%$. Out of 10,000 people, 99 true positives and 99 false positives. The low base rate cuts the posterior far below the test's accuracy.

??? question "Q6. What is the base-rate fallacy?"

    Ignoring the prior when interpreting evidence. A very accurate test on a rare condition still yields mostly false positives, because the healthy group is so much larger.

??? question "Q7. Why is $P(A\mid B)\ne P(B\mid A)$ in general?"

    They condition on different events and have different denominators: $P(A\mid B)=P(A\cap B)/P(B)$ versus $P(A\cap B)/P(A)$. They are equal only when $P(A)=P(B)$. Confusing them is the 'prosecutor's fallacy'.

??? question "Q8. How do you update odds with Bayes?"

    Posterior odds $=$ prior odds $\times$ likelihood ratio, $\dfrac{P(H\mid E)}{P(\bar H\mid E)}=\dfrac{P(H)}{P(\bar H)}\cdot\dfrac{P(E\mid H)}{P(E\mid\bar H)}$. With independent pieces of evidence, multiply the likelihood ratios (or add log-ratios).


## Independence

??? question "Q9. What does independence mean?"

    $P(A\cap B)=P(A)P(B)$, equivalently $P(A\mid B)=P(A)$: knowing $B$ tells you nothing about $A$.

??? question "Q10. Independent versus mutually exclusive?"

    Mutually exclusive events cannot both happen, so $P(A\cap B)=0$; if both have positive probability they are strongly dependent (one occurring rules out the other). Independent events with positive probabilities can and do happen together.

??? question "Q11. What is conditional independence and why does it matter?"

    $A$ and $B$ are independent given $C$ if $P(A\cap B\mid C)=P(A\mid C)P(B\mid C)$. Naive Bayes assumes it for features given the class. It does not imply unconditional independence and vice versa.

??? question "Q12. Does pairwise independence imply mutual independence?"

    No. Three events can be pairwise independent but jointly dependent (for example two fair coin flips and the event 'they match').


## Expectation, variance, covariance

??? question "Q13. What is linearity of expectation and why is it so useful?"

    $E[X+Y]=E[X]+E[Y]$ always, with no independence needed, and $E[aX+b]=aE[X]+b$. It lets you compute expectations of complicated counts by summing indicators: for example the expected number of fixed points of a random permutation is 1.

??? question "Q14. Variance of a sum?"

    $\mathrm{Var}(X+Y)=\mathrm{Var}(X)+\mathrm{Var}(Y)+2\,\mathrm{Cov}(X,Y)$. For independent variables the covariance term is zero, so variances add (not standard deviations). Also $\mathrm{Var}(aX)=a^2\mathrm{Var}(X)$.

??? question "Q15. Write the computational formula for variance and for covariance."

    $\mathrm{Var}(X)=E[X^2]-(E[X])^2$ and $\mathrm{Cov}(X,Y)=E[XY]-E[X]E[Y]$.

??? question "Q16. Does zero correlation imply independence?"

    No. Independence implies zero covariance, but not the reverse: $X\sim N(0,1)$ and $Y=X^2$ are uncorrelated yet completely dependent. For jointly normal variables, uncorrelated does imply independent.

??? question "Q17. What is the variance of the mean of $n$ i.i.d. observations?"

    $\sigma^2/n$, so the standard error is $\sigma/\sqrt n$. This $1/\sqrt n$ rate is why quadrupling the data halves the error.

??? question "Q18. What do the law of large numbers and the CLT say, and how do they differ?"

    The LLN: the sample mean converges to the true mean as $n$ grows. The CLT: the distribution of the (centred, scaled) sample mean approaches a normal, $\sqrt n(\bar X-\mu)/\sigma\to N(0,1)$. The first is about where it settles, the second about the shape of the fluctuations.


## Distributions

??? question "Q19. Mean and variance of a Bernoulli($p$) and a Binomial($n,p$)?"

    Bernoulli: mean $p$, variance $p(1-p)$. Binomial (a sum of $n$ independent Bernoullis): mean $np$, variance $np(1-p)$.

??? question "Q20. When is a Poisson model appropriate?"

    Counts of rare, independent events in a fixed interval at a constant rate, such as alerts per hour. Mean and variance both equal $\lambda$; if the variance is much larger (overdispersion), use a negative binomial.

??? question "Q21. How is Poisson related to Binomial?"

    Binomial($n,p$) with $n$ large, $p$ small and $np=\lambda$ fixed converges to Poisson($\lambda$).

??? question "Q22. What is the memoryless property of the exponential?"

    $P(T>s+t\mid T>s)=P(T>t)$: the time already waited tells you nothing about the time left. It is the continuous analogue of the geometric distribution and the waiting time between events of a Poisson process.

??? question "Q23. Why is the normal distribution so common?"

    By the CLT, sums and averages of many small independent effects are approximately normal. It is also the maximum-entropy distribution for a given mean and variance, and it is closed under sums and linear transformations.

??? question "Q24. What do the 68-95-99.7 rule and z-scores say?"

    About 68%, 95% and 99.7% of a normal lie within 1, 2 and 3 standard deviations of the mean (1.96 for exactly 95%). A z-score $(x-\mu)/\sigma$ counts how many standard deviations a value is from the mean.

??? question "Q25. Which distribution models a probability itself, such as a conversion rate?"

    The Beta distribution on $[0,1]$. It is the conjugate prior for a Bernoulli or Binomial likelihood: a Beta($\alpha,\beta$) prior after $k$ successes in $n$ trials becomes Beta($\alpha+k,\beta+n-k$).


## Estimation: MLE and MAP

??? question "Q26. What does maximum likelihood estimation do?"

    Choose the parameter that makes the observed data most probable: $\hat\theta=\arg\max_\theta\prod_i p(x_i\mid\theta)$, usually by maximising the log-likelihood, which turns the product into a sum.

??? question "Q27. Why does the Bernoulli MLE equal $k/n$?"

    The log-likelihood is $k\ln\theta+(n-k)\ln(1-\theta)$. Setting the derivative $k/\theta-(n-k)/(1-\theta)$ to zero gives $\hat\theta=k/n$: the observed fraction of successes.

??? question "Q28. Is the MLE of the variance of a normal biased?"

    Yes. $\hat\sigma^2_{MLE}=\frac1n\sum(x_i-\bar x)^2$ has expectation $\frac{n-1}{n}\sigma^2$, because $\bar x$ was fitted to the same data. Dividing by $n-1$ is unbiased. The MLE is still consistent: the bias vanishes as $n$ grows.

??? question "Q29. How does MAP differ from MLE?"

    MAP maximises the posterior: the log-likelihood plus a log-prior. A flat prior makes it identical to MLE; as $n$ grows the likelihood dominates and the prior washes out.

??? question "Q30. Three heads in three flips: what do MLE and MAP give?"

    MLE says $\hat\theta=1$ (tails impossible). With a Beta(2,2) prior, MAP is $\dfrac{k+\alpha-1}{n+\alpha+\beta-2}=\dfrac{4}{5}=0.8$, as if you had added one imaginary head and one imaginary tail.

??? question "Q31. Why does minimising MSE correspond to a Gaussian assumption?"

    If $y=f(x;\theta)+\varepsilon$ with $\varepsilon\sim N(0,\sigma^2)$, then $y\mid x\sim N(f(x;\theta),\sigma^2)$ and the log-likelihood is a constant minus $\frac1{2\sigma^2}\sum(y_i-f)^2$. Maximum likelihood is then least squares. Laplace noise gives absolute error, Bernoulli gives cross-entropy.


## First-step analysis and classic puzzles

??? question "Q32. How does first-step analysis work?"

    Condition on the first step, write the expectation as a weighted sum of expectations from each resulting state plus the cost of the step, and solve the equations. For example, for the expected tosses to the first head: $E=1+\tfrac12\cdot0+\tfrac12E$, so $E=2$.

??? question "Q33. Expected tosses of a fair coin until two heads in a row (HH)?"

    6. With $E_0$ from scratch and $E_1$ after one head: $E_1=1+\tfrac12\cdot0+\tfrac12E_0$ and $E_0=1+\tfrac12E_1+\tfrac12E_0$, which solve to $E_0=6$.

??? question "Q34. Expected rolls of a fair die until the first 6?"

    6. The number of trials to first success with probability $p$ is geometric with mean $1/p$.

??? question "Q35. Why is the expected waiting time for HHT different from HH?"

    Overlap matters. After a failed attempt at HH you may keep part of the progress or lose it all; HHT has no self-overlap, giving 8 tosses against 6 for HH.

??? question "Q36. Birthday problem: how many people before a shared birthday is more likely than not?"

    23. $P(\text{no match})=\prod_{i=0}^{n-1}\frac{365-i}{365}$ drops below 0.5 at $n=23$, because the number of pairs grows like $n^2/2$.

??? question "Q37. Expected number of draws to see all $n$ coupons (coupon collector)?"

    $n\left(1+\frac12+\dots+\frac1n\right)\approx n\ln n$. Waiting for the $k$-th new coupon is geometric with mean $n/(n-k+1)$, and the waits add by linearity.

??? question "Q38. Why does 'the expected value of a product' need care?"

    $E[XY]=E[X]E[Y]$ only when $X$ and $Y$ are uncorrelated (in particular independent). In general $E[XY]=E[X]E[Y]+\mathrm{Cov}(X,Y)$.
