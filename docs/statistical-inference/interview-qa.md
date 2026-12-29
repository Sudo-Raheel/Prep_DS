# Statistical inference: interview Q&A

Short questions and answers on hypothesis testing, confidence intervals, the standard tests, and A/B testing.

Click a question to reveal the answer. Try answering aloud first.


## Hypothesis tests: the basics

??? question "Q1. What is a null hypothesis and an alternative hypothesis?"

    The null $H_0$ is the default claim of no effect or no difference (for example $p_B-p_A=0$). The alternative $H_1$ is what you would conclude if the data are too surprising under $H_0$. A test never proves $H_0$; it either rejects it or fails to.

??? question "Q2. What is a p-value, in one sentence?"

    The probability, assuming $H_0$ is true, of seeing a result at least as extreme as the one observed. It is not the probability that $H_0$ is true, and not the probability that the result is due to chance.

??? question "Q3. What are Type I and Type II errors?"

    Type I: rejecting a true $H_0$ (false alarm), with probability $\alpha$. Type II: failing to reject a false $H_0$ (a miss), with probability $\beta$. Power is $1-\beta$.

??? question "Q4. What does the significance level $\alpha$ control?"

    The false-alarm rate when $H_0$ is true. Choose it from the cost of acting on a false positive. 0.05 is a convention, not a law.

??? question "Q5. What is statistical power and what drives it?"

    The probability of detecting a true effect of a given size. It rises with a larger effect, a larger sample, lower noise (variance) and a larger $\alpha$. It is chosen before the experiment, usually at 80% or 90%.

??? question "Q6. A p-value of 0.03: what can and can't you say?"

    You can say data this extreme would occur about 3% of the time if there were no effect. You cannot say there is a 97% chance the effect is real, or that the effect is large. Always report the effect size and its confidence interval.

??? question "Q7. Does 'not significant' mean no effect?"

    No. It may mean the test was underpowered. Look at the confidence interval: a wide interval around zero says 'we don't know', while a narrow one around zero says 'effect is small'.

??? question "Q8. Statistical versus practical significance?"

    With enough data, a trivial difference becomes significant. Decide in advance the smallest effect worth acting on and judge the interval against it.

??? question "Q9. One-sided versus two-sided tests?"

    One-sided tests look for an effect in a single direction, giving more power in that direction but no ability to detect harm in the other. Use it only when the other direction is truly irrelevant and decided in advance; two-sided is the safe default.


## Confidence intervals and the CLT

??? question "Q10. How do you interpret a 95% confidence interval?"

    The procedure produces intervals that contain the true value in 95% of repeated experiments. For one computed interval, the true value is either in it or not. A common wrong reading is 'a 95% probability the true value lies here'.

??? question "Q11. Why is the interval $\hat\delta\pm1.96\,\mathrm{SE}$?"

    By the CLT, $\hat\delta$ is approximately normal around the true $\delta$ with standard deviation SE, and 95% of a normal lies within 1.96 SD of its centre.

??? question "Q12. What is the standard error, and how is it different from the standard deviation?"

    The standard deviation measures the spread of individual observations. The standard error is the standard deviation of an estimate (such as a mean) across repeated samples: $\sigma/\sqrt n$ for a mean, which shrinks as $n$ grows.

??? question "Q13. State the central limit theorem and what it needs."

    The mean of $n$ independent, identically distributed values with finite variance is approximately normal for large $n$, whatever the original distribution. Heavy tails, strong skew (rare events) or dependence slow or break the approximation.

??? question "Q14. When would you use a bootstrap interval?"

    When the statistic has no simple formula or the normal approximation is doubtful (median, ratios, heavy tails). Resample the data with replacement many times, recompute the statistic, and take percentiles. Resample whole clusters (for example advertisers) when observations are clustered.

??? question "Q15. Standard error of a proportion and of the difference of two proportions?"

    $\mathrm{SE}(\hat p)=\sqrt{p(1-p)/n}$. For two independent groups, $\mathrm{SE}(\hat p_B-\hat p_A)=\sqrt{\dfrac{p_A(1-p_A)}{n_A}+\dfrac{p_B(1-p_B)}{n_B}}$.


## Specific tests

??? question "Q16. z-test versus t-test?"

    A z-test uses the known population standard deviation (or a large sample where the estimate is close). A t-test uses the sample standard deviation, so its reference distribution has heavier tails, controlled by the degrees of freedom; it approaches the normal as $n$ grows.

??? question "Q17. What are the assumptions of the two-sample t-test?"

    Independent observations within and between groups, approximately normal means (or large samples), and, for the pooled version, equal variances. Welch's t-test drops the equal-variance assumption and is a safe default.

??? question "Q18. When do you use a paired t-test?"

    When each observation in one group is naturally matched to one in the other (before and after on the same user). Test the differences with a one-sample t-test; pairing removes between-subject variability and increases power.

??? question "Q19. When would you use a non-parametric test such as Wilcoxon or Mann-Whitney?"

    When the data are strongly non-normal or ordinal and the sample is small, or outliers dominate. They compare ranks, not means, so they are robust, but they test a different hypothesis (shift in distribution or median) and are less powerful when normality holds.

??? question "Q20. What does the chi-square test of independence test?"

    Whether two categorical variables are independent. It compares observed counts with the counts expected under independence, $\sum(O-E)^2/E$, against a chi-square distribution with $(r-1)(c-1)$ degrees of freedom. It needs reasonably large expected counts (about 5 per cell).

??? question "Q21. What does one-way ANOVA test, and what next if it is significant?"

    Whether all group means are equal, using the ratio of between-group to within-group variance (an F statistic). A significant result says only that some difference exists; follow up with post-hoc comparisons (Tukey), correcting for multiple comparisons.

??? question "Q22. Why not run several t-tests instead of ANOVA?"

    With $k$ groups there are $k(k-1)/2$ pairs, and each test adds a chance of a false positive. Overall Type I error would be well above $\alpha$.

??? question "Q23. How do you test whether a model's score distribution has drifted?"

    Compare the two distributions with the two-sample Kolmogorov-Smirnov test (continuous) or a chi-square test (binned or categorical), and quantify the size with PSI or a divergence. With huge samples, everything is significant, so judge the effect size too.


## A/B testing

??? question "Q24. Why randomise?"

    Random assignment makes the groups comparable on everything, measured or not, so a difference in outcomes can be attributed to the treatment. Without it, selection bias and confounding creep in.

??? question "Q25. How do you size an A/B test?"

    $n=\dfrac{(z_{1-\alpha/2}+z_{1-\beta})^2\,V}{\delta^2}$ per group, with $V=p_A(1-p_A)+p_B(1-p_B)$ and $\delta$ the smallest effect worth detecting. For $\alpha=0.05$ and 80% power the numerator factor is $(1.96+0.84)^2\approx7.84$.

??? question "Q26. Why does halving the detectable effect need about four times the data?"

    $n$ scales as $1/\delta^2$, since the standard error shrinks only as $1/\sqrt n$.

??? question "Q27. What is the minimum detectable effect and how do you choose it?"

    The smallest true effect your test can reliably detect at the chosen power: about $2.80\times\mathrm{SE}$ for $\alpha=0.05$ and 80% power. Choose it from the business: the smallest effect that would change your decision.

??? question "Q28. What is 'peeking' and why is it a problem?"

    Checking results repeatedly and stopping the first time $p<0.05$. Each look is another chance for a false positive, so the real false-alarm rate climbs well above 5%. Fix the sample size in advance, or use a sequential method designed for repeated looks.

??? question "Q29. How do you handle many metrics or many variants?"

    Pre-register one primary metric. For several tests, control the family-wise error with Bonferroni (use $\alpha/m$) or the false discovery rate with Benjamini-Hochberg, and label the rest exploratory.

??? question "Q30. What is a sample ratio mismatch (SRM)?"

    The observed split between arms deviates from the planned one (for example 50.5/49.5 when 50/50 was intended) more than chance allows, which a chi-square test detects. It indicates a bug in assignment or logging and invalidates the experiment.

??? question "Q31. What is CUPED?"

    A variance-reduction method: adjust each user's outcome using a correlated pre-experiment measurement, $Y'=Y-\theta(X-\bar X)$. Lower variance means a smaller needed sample for the same power, without biasing the estimate.

??? question "Q32. What is the unit of randomisation and why does it matter?"

    The entity assigned to an arm (user, account, session, advertiser). If you randomise by click but users make several clicks, observations are not independent and standard errors are too small. Analyse at the level you randomise, or cluster the errors.

??? question "Q33. Network effects or interference break an A/B test. What do you do?"

    Standard tests assume one unit's treatment does not affect another's outcome. When it does (marketplaces, social graphs), randomise by cluster, region or time period, or use switchback designs.

??? question "Q34. An experiment on 20,000 clicks per arm is the maximum you can run. What are your options?"

    Accept a larger minimum detectable effect and say so, relax $\alpha$ or use a justified one-sided test, reduce variance (stratification, CUPED), test in a segment with denser events, use a more sensitive validated metric, or treat the result as a pilot and report the interval.

??? question "Q35. How does the base rate affect the meaning of a 'significant' flag?"

    When the true effects are rare, many significant results are false positives. The share of true findings among the significant ones depends on the prior rate of real effects, $\alpha$ and power, just as precision depends on prevalence in classification (Bayes' rule).

??? question "Q36. Frequentist versus Bayesian A/B testing?"

    Frequentist: control the long-run error rates of a fixed procedure and report p-values and intervals. Bayesian: put a prior on the effect, report the posterior probability that B beats A and expected loss. Bayesian answers are easier to read but depend on the prior; both need good design (randomisation, enough data).
