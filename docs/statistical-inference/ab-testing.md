# A/B Testing From the Curves Up

Statistics and probability notes for the Amazon Applied Scientist II (Traffic Quality) interview. Everything is built on one picture: the H₀ curve and the H₁ curve.

## 1. Symbols and glossary

Every symbol used in these notes, defined once.

| Symbol | Meaning |
|----|----|
| p~A~, p~B~ | True invalid-click rates under the old system (A, control) and the new filter (B, treatment). Unknown. |
| p̂~A~, p̂~B~ | Rates observed in our sample (a "hat" means "estimated from data"). |
| δ | True effect = p~B~ − p~A~. Negative means the filter lets fewer invalid clicks through, which is good. |
| δ̂ | Observed gap = p̂~B~ − p̂~A~. A random variable: it changes every time the experiment is repeated. |
| n | Clicks per group. |
| V | V = p~A~(1−p~A~) + p~B~(1−p~B~), the sum of the two per-click Bernoulli variances. The variance of δ̂ is V/n. |
| SE | Standard error = √(V/n): the standard deviation of δ̂ across repeated experiments. It is the width of both bell curves. |
| H₀, H₁ | Null hypothesis (δ = 0, the filter does nothing) and alternative (δ is some real effect). |
| α | False-alarm rate: P(reject H₀ \| H₀ true). Chosen before the experiment, often 0.05. |
| β, power | β = P(fail to reject \| H₁ true), a miss. Power = 1 − β. |
| z~q~ | The point on the standard normal curve with area q to its left. z~0.975~ = 1.96, z~0.80~ = 0.84, z~0.90~ = 1.28. |
| Φ | The standard normal "area to the left of" function. Φ(1.96) = 0.975. |
| MDE | Minimum detectable effect: the smallest true effect the test is designed to catch. |
| TPR, FPR, π | True positive rate (recall), false positive rate, and prevalence (share of clicks that are truly invalid). |

## 2. Warm-up: base rates and Bayes

**Setup.** A classifier flags invalid clicks. TPR = 95%, FPR = 1%, prevalence π = 0.5% (not 5%: say the percentage aloud and repeat the inputs back before computing).

**Natural frequencies.** Take 100,000 clicks.

|                                | Count             |
|--------------------------------|-------------------|
| Invalid clicks (0.5%)          | 500               |
| Caught (95% of 500)            | 475               |
| Valid clicks                   | 99,500            |
| Wrongly flagged (1% of 99,500) | 995               |
| Flagged in total               | 475 + 995 = 1,470 |

```text
precision = TP / (TP + FP) = 475 / 1,470 ≈ 32%
Bayes form: P(invalid | flagged) = TPR·π / ( TPR·π + FPR·(1−π) )
```

Even with 95% recall and a 1% FPR, about two thirds of flags are valid clicks, because the base rate is low.

### What to do in production

Costs: catching one invalid click saves \&#36;2; wrongly flagging one valid click costs \&#36;1. Per 10 flags at 30% precision: 3 × \&#36;2 − 7 × \&#36;1 = −\&#36;1. Flag only when the (calibrated) probability p satisfies p·\&#36;2 \> (1−p)·\&#36;1, so **p \> 1/3**. We are at about 32%, just under break-even.

- Raise the score threshold (flag fewer clicks, higher precision) and check the precision-recall curve.
- Combine with a second model (for example semi-supervised anomaly detection) to remove valid clicks from the flagged pool, then validate.
- Use a graded response instead of hard blocking: monitor, challenge, or delay the decision, which makes a false positive cheaper and collects labels.

!!! warning "Slips to avoid"
    "3 out of 10 invalid clicks caught" is recall; "3 out of 10 flagged clicks are invalid" is precision. To raise precision you raise the threshold, and you flag fewer clicks.

## 3. Why randomize, and other ways to evaluate

**Confounding.** Comparing this week with last week, or big advertisers with small ones, mixes the filter's effect with everything else that differs (traffic mix, seasonality, bot attacks). An A/B test runs both versions at the same time on comparable units, each assigned by chance. Because a coin flip is independent of every other factor, including ones you never measured, any systematic difference in the outcome can be attributed to the filter. Non-random rules ("every 100th click", "large advertisers first") can line up with hidden patterns such as periodic bot bursts.

Three terms: the **unit** (what is randomized: click, account, advertiser), the **metric** (the number compared) and the **effect** (metric in B minus metric in A).

### Alternatives to a live test

| Method | What it gives | Limits |
|----|----|----|
| Offline backtest on labeled history | Precision, recall, PR-AUC of both models on the same clicks. Cheap and safe; the right first step. | Labels may come mostly from the old system's flags (bias toward it). Drift. Nothing is actually blocked, so no feedback effects. |
| Shadow mode (score everything, block nothing, wait for labels) | No feedback bias and no drift. Both models score the same clicks, so a paired comparison is more powerful. | Measures detection quality, not the effect of acting. Still needs unbiased labels. |
| Pooling labels | Investigate the union of clicks flagged by A or B. Fair to both models; precision of each is measurable. | Bots missed by both stay invisible, so true recall is unknown. |
| Random audit of unflagged clicks | Label a random sample (say 1 in 1,000) of clicks neither model flagged; weight each by 1,000 to estimate missed bots and true recall. | Costs labeling effort. Random sampling plays the role of randomization. |
| Live A/B test | The causal effect of acting on the flag, including feedback from advertisers and bots. | Costs traffic and time; needs power planning (Section 8). |

The statistics below (hypothesis tests, intervals, power) apply equally to a backtest comparison: with 31.8% vs 32.4% precision on 10,000 labeled clicks, is the gap real or luck?

## 4. The test as two curves

**The horizontal axis is the observed gap δ̂ = p̂~B~ − p̂~A~, in standard errors.** Imagine repeating the whole experiment many times: each run yields one δ̂, so δ̂ is a random variable, and a bell curve shows how those values are spread out. Press the steps to build the picture.

<div class="ab" markdown="0">
<figure>
<div aria-label="Steps" class="row" id="stepBtns" role="group"></div>
<div id="stepChart"></div>
<p id="stepCap" style="margin:8px 0;font-size:.95rem"></p>
<div style="display:flex;align-items:center;gap:10px;margin:6px 0;">
<label for="stepM" style="font-size:.85rem;color:var(--ink-2);flex:none">True effect (SE)</label>
<input id="stepM" max="0" min="-5" step="0.1" style="flex:1" type="range" value="-2.8"/>
<span id="stepMout" style="font-size:.9rem;font-weight:600;min-width:38px;text-align:right">−2.8</span>
</div>
<div id="stepRead" style="font-size:.9rem;color:var(--ink-2);background:var(--soft);border-radius:8px;padding:8px 12px"></div>
<figcaption>Interactive: steps 1 to 5 add one layer each. From step 4, drag the slider to move the H₁ curve and watch power change at step 5.</figcaption>
</figure>
</div>

1.  **H₀ curve.** The "nothing is happening" world, p~A~ = p~B~. Gaps scatter around 0 by chance alone. The curve's width is the SE; a larger n makes it narrower.
2.  **Observed gap and p-value.** Run once, get one δ̂. The p-value is the area of H₀ at least as far from 0 as δ̂, in both tails.
3.  **Cutoff and α.** Before the experiment, set cutoffs at ±1.96 SE so the outer tails of H₀ hold 5% (α). Beyond a cutoff: reject H₀. Inside: fail to reject.
4.  **H₁ curve.** If the filter truly has effect δ, the gaps scatter around δ instead of 0 with the same width. H₁ is the H₀ curve slid sideways.
5.  **Power and β.** The cutoff stays where H₀ put it. The share of H₁ beyond the cutoff is the power; the share inside is β.

### Two-sided test, read off the curves

<div class="ab" markdown="0">
<figure>
<div id="figTwoSided"></div>
<div class="key"><span><i style="background:var(--c-help);opacity:.7"></i>Filter helps and we detect it</span><span><i style="background:var(--c-hurt);opacity:.7"></i>Filter hurts and we detect it</span><span><i style="background:var(--c-h0);opacity:.5"></i>Real effect, missed (β)</span><span><i style="background:var(--c-alpha);opacity:.8"></i>False alarm (α)</span></div>
<figcaption>H₀ at 0; the family of H₁ curves is every position the center could take. Left of −1.96: significant gain (B better). Right of +1.96: significant harm (B worse). Between: no evidence. Only the left side is favorable, but a two-sided test also reveals harm.</figcaption>
</figure>
</div>

### Two-sided versus one-sided

- **Two-sided** asks "is there any systematic difference, in either direction?" It splits α: 2.5% per tail, cutoffs ±1.96.
- **One-sided** asks "is B better than A?" All 5% goes in the left tail, cutoff −1.645. It reaches significance with a smaller effect in that direction but says nothing about harm.
- Choose the side before seeing data, only when improvement is all you would act on, and keep a separate guardrail for harm.

!!! note "Sign habit"
    Before reading any interval or curve, write down what negative means: δ = p~B~ − p~A~ \< 0 means fewer invalid clicks. Some teams define the effect as p~A~ − p~B~ so that positive means good; the math is identical with the sign flipped.

## 5. α, β, Type I and II, and power

|  | H₀ true (filter useless) | H₁ true (filter works) |
|----|----|----|
| Reject H₀ | **Type I error**, false alarm (false positive). Probability α. | Correct. Probability = power = 1 − β. |
| Fail to reject | Correct. | **Type II error**, a miss (false negative). Probability β. |

- **Memory aid:** Type I = false positive ("I see something that isn't there"); Type II = false negative ("I miss something that is").
- **Two levels, do not mix them.** Per click, a false positive is a valid click wrongly flagged. Per experiment, Type I is "we shipped a useless filter" and Type II is "we discarded a good one". In a hypothesis test, a *positive* means rejecting H₀.
- **α in practice (A/A test).** Give both groups the same old system and repeat 100 times: about 5 runs will still look "significant" by luck. That is α = 5%. It has the same shape as the classifier FPR: a probability conditioned on the "negative" truth.
- **Failing to reject is not proof of no effect.** With a small sample, a real effect easily misses significance, so "not significant" may be a Type II error.
- **α is a convention** (Fisher, 1920s), not a law. Choose it from the cost of a false alarm. If missing a good filter is costly (fraud losses), a looser α such as 0.10 with high power can be justified. Particle physics demands about 5σ (a one-sided p-value near 3 × 10⁻⁷) because a false discovery is very costly.

!!! warning "α is not 'the probability that a significant result is false'"
    That depends on how often filters truly work. Test 100 filters where only 1 works, with 80% power: true detections 1 × 0.80 = 0.8; false alarms 99 × 0.05 ≈ 4.95. Only 0.8 / 5.75 ≈ 14% of significant results are real. This is the same base-rate trap as the Bayes warm-up.

## 6. The p-value

!!! note "Definition"
    The p-value is the probability, computed assuming H₀ is true, of seeing a gap at least as extreme as the one observed. On the picture: the area of the H₀ curve beyond \|δ̂\|, in both tails for a two-sided test.

- **Coin example:** 60 heads in 100 flips of a fair coin. P(60 or more) ≈ 2.8% (one-sided); including 40 or fewer, ≈ 5.7% (two-sided).
- **Decision rule:** reject H₀ if p ≤ α. This is the same decision as "δ̂ is beyond the cutoff".
- **Correct reading of p = 0.03:** if the filter did nothing, a gap this large or larger would appear in about 3% of repeated experiments. It is **not** "a 3% chance that H₀ is true"; that needs Bayesian reasoning with a prior.
- **p-value versus α:** the p-value is computed from your data and changes from experiment to experiment; α is a threshold you fix in advance.
- **Other tests:** the Wilcoxon signed-rank test is a paired, non-parametric test (used for example to compare methods across datasets). The sign test is a simpler, different one.

## 7. Standard error, the CLT and confidence intervals

### Variance of one click (Bernoulli)

A click is X = 1 (invalid, probability p) or X = 0. E\[X\] = p. Since X² = X, E\[X²\] = p. So Var(X) = E\[X²\] − (E\[X\])² = p − p² = **p(1−p)**. It is largest at p = 0.5 and zero at p = 0 or 1. For p = 0.5%: 0.005 × 0.995 ≈ 0.005.

### Standard error of a rate and of the gap

```text
SE(p̂) = √( p(1−p) / n )          (variance of an average of n clicks is divided by n)
Var(δ̂) = Var(p̂B) + Var(p̂A) − 2·Cov(p̂A, p̂B)
Groups are independent (randomization) ⇒ Cov = 0
SE(δ̂) = √( pA(1−pA)/n + pB(1−pB)/n ) = √(V / n)
```

Worked example (planning values p~A~ = 0.5%, p~B~ = 0.4%): 0.005 × 0.995 = 0.004975; 0.004 × 0.996 = 0.003984; V = 0.008959 ≈ 0.00896. With n = 20,000: V/n = 4.48 × 10⁻⁷, SE ≈ 0.000669 = 0.067 percentage points. With n ≈ 100,000: SE ≈ 0.03 points.

- SE is a standard deviation, not a variance. V is not the variance of δ̂; Var(δ̂) = V/n.
- Under H₀ the common rate gives V₀ = 2p(1−p); under H₁ it is V₁ above. For small effects the difference is negligible (0.008960 vs 0.008959), so both curves are drawn with the same width.
- In a **paired** design (the same clicks scored by both models) Cov \> 0 and the −2·Cov term shrinks the variance of the difference, so paired comparisons are more powerful.

### Why the interval is δ̂ ± 1.96 SE

1.  Each rate is an average of n independent 0/1 values. By the **Central Limit Theorem**, such an average is approximately normal (bell-shaped), centered on the true p with spread SE, even though a single click is just 0 or 1.
2.  The difference of two independent approximately normal quantities is normal: center δ, variance = sum of variances.
3.  A normal curve has 95% of its area within 1.96 standard deviations of its center (2.5% in each tail; 90% uses 1.645, 99% uses 2.576).
4.  So in 95% of experiments \|δ̂ − δ\| ≤ 1.96·SE. Flip it around: δ lies within 1.96·SE of δ̂.

```text
95% CI = δ̂ ± 1.96 × SE
```

Illustration (SE = 0.03 points, δ̂ = −0.10): −0.10 ± 0.059 = (−0.16, −0.04): the filter likely cuts the rate by 0.04 to 0.16 points.

!!! note "Correct meaning"
    If the experiment were repeated many times and an interval built each time, about 95% of intervals would contain the true δ. It does not say "this interval has a 95% chance of containing δ". If 0 is outside the 95% interval, the two-sided test rejects H₀ at α = 0.05.

### Worked check: interval (−0.25, +0.05) points

- It contains 0, so the result is **not significant** at 0.05.
- Center δ̂ = −0.10; half-width 0.15 = 1.96·SE, so SE ≈ 0.077.
- Most of the interval is negative, which means **fewer** invalid clicks: promising but inconclusive (wide, probably under-powered). Run longer or collect more data; do not conclude "harmful" or "useless".

### When the approximation is weaker

- **Rare events / small samples:** need roughly n·p ≥ 10 and n·(1−p) ≥ 10 per group. Here 70,000 × 0.005 = 350 events, fine. Use exact or Wilson intervals for tiny counts.
- **Dependence:** if clicks from the same advertiser or bot ring are correlated, the true variance is larger than p(1−p)/n. Randomize and analyze at the account or advertiser level, or use clustered standard errors.
- **Binary model:** Bernoulli is exact for a binary outcome under independence; the approximations are the normal shape and plugging in p̂ for p. For non-binary metrics (money lost per account) estimate the variance from the data.
- **Labels:** noisy or delayed labels mean you measure "labeled invalid", not "invalid".

### Bootstrap

Resample n clicks *with replacement* from each observed group, recompute δ̂, repeat about 1,000 times; the middle 95% of those δ̂ values is a percentile interval. It needs no normality assumption. The replicates share data, so they are correlated with each other, but conditional on the observed sample each resample is drawn independently; the number of replicates only controls simulation accuracy. All replicates inherit the luck of the one real sample. With clustered data, resample whole advertisers.

## 8. Power and sample size

### Where 1.96 and 0.84 come from

<div class="ab" markdown="0">
<figure>
<div id="figGeom"></div>
<div class="key"><span><i style="background:var(--c-help);opacity:.7"></i>80% of H₁ beyond the cutoff (power)</span><span><i style="background:var(--c-h0);opacity:.5"></i>20% short of it (β)</span><span><i style="background:var(--c-alpha);opacity:.8"></i>Tails of H₀ (α)</span></div>
<figcaption>The cutoff at −1.96 SE depends only on H₀ and α. For 80% power the H₁ center must sit 0.84 SE beyond the cutoff, because the point with 20% of a bell curve below it lies 0.84 SD below its center. So δ = (1.96 + 0.84) × SE = 2.80 × SE. It multiplies the SE, not the variance.</figcaption>
</figure>
</div>

- **1.96 = z~0.975~:** leaves 2.5% in a tail (α/2).
- **0.84 = z~0.80~:** leaves 20% in the lower tail (β = 1 − power). For 90% power use 1.28.
- **H₁ is not one curve but a family** (one per possible δ). Its position is a **planning choice**: the smallest effect worth detecting. After the experiment you ignore H₁'s center and use the observed δ̂ and its interval.

| True effect \|δ\|/SE | Power (two-sided, α = 0.05) |
|----------------------|-----------------------------|
| 0                    | 5% (just α)                 |
| 1.96                 | 50%                         |
| 2.80                 | 80%                         |
| 3.24                 | 90%                         |

```text
power ≈ Φ( |δ|/SE − 1.96 )        (the far tail is negligible)
```

### Sample-size formula

```text
n per group = ( z(1−α/2) + z(1−β) )² · V / δ²
```

$$
n=\frac{\left(z_{1-\alpha/2}+z_{1-\beta}\right)^2\,V}{\delta^2}
$$

**What each symbol means**

| Symbol | Name | Meaning | Value in the running example |
|---|---|---|---|
| $n$ | Sample size per group | Number of clicks in **each** arm (A and B), not the total. Total traffic is $2n$. This is what the formula solves for. | about 70,000 |
| $\delta$ | Minimum detectable effect (MDE) | The smallest true difference in rates, $p_B-p_A$, that you want the test to catch. It is a planning choice from the business, not something you measure. Only its size matters, so the sign does not. | $0.001$ (0.5% down to 0.4%) |
| $V$ | Variance factor | $V=p_A(1-p_A)+p_B(1-p_B)$, the sum of the two Bernoulli variances per click. It measures how noisy one click is. It is not the variance of $\hat\delta$: that is $V/n$. | $0.00896$ |
| $p_A,\,p_B$ | Rates in the two arms | The baseline rate and the rate you expect under the new version, used as planning values. | $0.005,\ 0.004$ |
| $\alpha$ | Significance level | The false-alarm probability you accept: the chance of declaring an effect when there is none (Type I error). | $0.05$ |
| $z_{1-\alpha/2}$ | Critical value for $\alpha$ | The point on the standard normal curve that leaves $\alpha/2$ in each tail (two-sided test). It sets the cutoff under $H_0$. | $1.96$ |
| $\beta$ | Type II error rate | The chance of missing a real effect of size $\delta$. Power is $1-\beta$. | $0.20$ |
| $z_{1-\beta}$ | Critical value for power | The point on the standard normal curve with $1-\beta$ of the area below it. It sets how far the $H_1$ curve must sit past the cutoff. | $0.84$ for 80% power ($1.28$ for 90%) |

How to read it: the top, $\left(z_{1-\alpha/2}+z_{1-\beta}\right)^2$, is the price of your risk choices (false alarms and misses). For $\alpha=0.05$ and 80% power it is $(1.96+0.84)^2\approx7.84$. The bottom, $\delta^2$, is how small an effect you want to see. The $V$ on top is how noisy each click is. So **more noise, stricter error rates, or a smaller target effect all need more data**, and halving $\delta$ needs four times the clicks.

Plugging in: $n = 7.84\times0.00896\,/\,0.001^2\approx70{,}000$ per group.

Derivation: δ/SE = z~1−α/2~ + z~1−β~ with SE = √(V/n), solved for n.

- **Baseline 0.5% → 0.4% (δ = 0.001), 80% power, α = 0.05:** n = 7.84 × 0.00896 / 10⁻⁶ ≈ 70,000 per group (about 140,000 in total).
- **90% power:** (1.96 + 1.28)² = 10.5, so n ≈ 94,000.
- **n scales as 1/δ².** Half the effect (0.05 points) needs about 4× the data, about 300,000 per group.
- **If the true effect is smaller than planned:** sized for 0.1 points (n ≈ 70,000) but truth 0.05 gives δ/SE ≈ 1.4 and power ≈ 29%; the test misses it about 7 times in 10.
- **Stricter α costs power:** at α = 1% (cutoff 2.576) power at 2.80 SE drops from 80% to about 59%. Keeping 80% power needs about (2.576 + 0.84)² / (1.96 + 0.84)² ≈ 1.5× the data.
- **Choose δ from the business:** the smallest effect that matters under your cost model, not the effect you hope for.

### Worked case: only 20,000 clicks per group

SE ≈ 0.067 points. Smallest reliably detectable effect: 2.80 × 0.067 ≈ **0.19 points** (0.50% → about 0.31%, a 37% relative cut). Power for the 0.1-point effect is only about 32%. A one-sided test at α = 0.05 lowers the detectable effect to about 0.17 points (2.485 × 0.067), at the cost of not detecting harm.

**Options with a small budget:**

1.  Accept a larger MDE and say so: "not significant" then means "not a big win".
2.  Relax α, use a justified one-sided test, or accept 70% power.
3.  Reduce variance: stratify (randomize within traffic source or advertiser size) or use CUPED (Controlled-experiment Using Pre-Experiment Data: adjust each outcome with a correlated pre-experiment measurement).
4.  Test where events are denser. In a segment with a 5% invalid rate, detecting a 20% relative cut (5% → 4%) needs only about 6,700 clicks per group, but the result applies to that segment.
5.  Use a more sensitive metric that is validated against the business outcome.
6.  Screen with shadow-mode or offline evaluation first; keep the live test for confirmation.
7.  Run longer or roll out in stages; if you check results as you go, use a proper sequential method (see "Still to cover").
8.  If nothing works, call it a pilot: report the interval, do not claim success or failure.

### Calculator

<div class="ab" markdown="0">
<div class="card" id="calc">
<div class="ctl">
<label for="cA">Baseline rate p<sub>A</sub> (%)<input id="cA" max="50" min="0.001" step="0.01" type="number" value="0.5"/></label>
<label for="cB">New rate p<sub>B</sub> (%)<input id="cB" max="50" min="0.001" step="0.01" type="number" value="0.4"/></label>
<label for="cAl">α (two-sided)<select id="cAl"><option value="0.10">0.10</option><option selected="" value="0.05">0.05</option><option value="0.01">0.01</option></select></label>
<label for="cPw">Power<select id="cPw"><option value="0.70">70%</option><option selected="" value="0.80">80%</option><option value="0.90">90%</option></select></label>
<label for="cN">Clicks per group you can afford<input id="cN" min="100" step="1000" type="number" value="20000"/></label>
</div>
<div class="out">
<div><b id="oN">–</b><span>clicks per group needed</span></div>
<div><b id="oMDE">–</b><span>smallest detectable drop at your budget (points)</span></div>
<div><b id="oPW">–</b><span>power for your effect at your budget</span></div>
</div>
</div>
</div>

## 9. Five plots with question and answer sets

### Plot 1: two-sided test and where an observed gap lands

<div class="ab" markdown="0">
<figure><div id="p1"></div><figcaption>H₀ with cutoffs at ±1.96 SE and three observed gaps: a at −2.5, b at −1.2, c at +2.2.</figcaption></figure>
</div>

??? question "1. Which of a, b, c are significant at α = 5%, and what does each say?"
    a (−2.5 SE) is beyond −1.96: reject H₀, B has a lower invalid rate. b (−1.2) is inside: fail to reject, no evidence of a difference (not proof of equality). c (+2.2) is beyond +1.96: reject H₀, B is worse.

??? question "2. What are the p-values?"
    The area in both tails beyond \|δ̂\|: a ≈ 1.2%, b ≈ 23%, c ≈ 2.8%.

??? question "3. How do p-value and cutoff relate?"
    p \< α exactly when δ̂ lies beyond the cutoff. They are the same decision seen two ways.

??? question "4. If p = 1.2%, is there a 1.2% chance that H₀ is true?"
    No. If H₀ were true, a gap this large would appear about 1.2% of the time. It is not a probability about H₀.

??? question "5. What question does a two-sided test answer?"
    "Is there any systematic difference between A and B, in either direction?" Each tail carries half of α.

### Plot 2: one-sided test

<div class="ab" markdown="0">
<figure><div id="p2"></div><figcaption>Solid line: one-sided cutoff (−1.645). Dotted line: the two-sided cutoff (−1.96) for comparison. d at −1.8 and e at +3.0 are observed gaps.</figcaption></figure>
</div>

??? question "1. Two-sided versus one-sided?"
    Two-sided asks "is B different from A?" with 2.5% per tail and cutoffs ±1.96. One-sided asks "is B better than A?" with all 5% in the left tail and the cutoff at −1.645.

??? question "2. What happens to d (−1.8 SE) under each test?"
    One-sided: reject (beyond −1.645). Two-sided: fail to reject (inside −1.96). A one-sided test needs a smaller effect to reach significance in its direction.

??? question "3. What happens to e (+3.0 SE)?"
    One-sided: fail to reject, and it says nothing about harm because the right side has no cutoff. Two-sided: reject, flagging that B is worse.

??? question "4. When is a one-sided test legitimate?"
    When you decide before seeing the data that only improvement matters and harm is monitored separately. Never choose the side after seeing the sign of δ̂; that secretly doubles α.

### Plot 3: power for a strong effect versus a weak one

<div class="ab" markdown="0">
<figure><div id="p3"></div>
<div class="key"><span><i style="background:var(--c-help);opacity:.7"></i>Strong effect (−2.8 SE, dashed): power 80%</span><span><i style="background:var(--c-weak);opacity:.8"></i>Weak effect (−1.4 SE, dotted): power about 29%</span></div>
<figcaption>The same cutoff, two possible true effects.</figcaption></figure>
</div>

??? question "1. Which has more power, and why?"
    The strong one: its curve sits further from the cutoff, so a larger share (80%) lies beyond −1.96. The weak curve has only about 29% beyond it.

??? question "2. Type II error probability for the weak effect?"
    β ≈ 71%: the filter works but the test misses it about 7 times in 10.

??? question "3. Power if the true effect is exactly zero?"
    About 5%, equal to α. If H₁ coincides with H₀, "rejecting when H₁ is true" is just the false-alarm rate.

??? question "4. We cannot change the true effect. What raises power?"
    Narrower curves (more data, or lower variance via stratification or CUPED), or a looser α. The true effect is fixed by the world.

### Plot 4: same effect, more data

<div class="ab" markdown="0">
<figure><div id="p4a"></div><div id="p4b"></div>
<figcaption>True effect −0.10 points in both panels. Axis in percentage points; negative means the filter helps. Green is the share of H₁ beyond the cutoff.</figcaption></figure>
</div>

??? question "1. Why do the curves narrow with more data?"
    Their width is SE = √(V/n). With 4× the data the SE halves, because averages over more clicks wobble less.

??? question "2. Why do the cutoffs move toward 0 in percentage points?"
    The cutoff is 1.96 × SE. Halve the SE and the cutoff halves: ±0.131 points at 20,000 clicks, ±0.066 at 80,000. In SE units it is still 1.96.

??? question "3. Same true effect, what happens to power?"
    It rises from about 32% to about 85%: H₁'s center did not move, but it is now many more standard errors from 0.

??? question "4. How much data to halve the smallest detectable effect?"
    About 4×, because n scales as 1/δ².

??? question "5. Does more data change α?"
    No. α is set by the cutoff in SE units (1.96 for 5%). More data changes power and interval width.

### Plot 5: the cost of a stricter α

<div class="ab" markdown="0">
<figure><div id="p5"></div>
<div class="key"><span><i style="background:var(--c-help);opacity:.7"></i>Detected even at α = 1% (power 59%)</span><span><i style="background:var(--c-warn);opacity:.8"></i>Detected at α = 5% but lost at α = 1% (about 21 points)</span><span><i style="background:var(--c-h0);opacity:.5"></i>Missed either way</span></div>
<figcaption>Solid lines: α = 1% cutoffs (±2.576). Dashed lines: α = 5% cutoffs (±1.96). H₁ centered at −2.80.</figcaption></figure>
</div>

??? question "1. What happens when the cutoff moves from 1.96 to 2.576?"
    α falls from 5% to 1% (fewer false alarms), but power for the same effect falls from about 80% to about 59%, so β rises from about 20% to about 41%.

??? question "2. Why can't we reduce both errors by moving the cutoff?"
    With fixed curves, moving the cutoff trades one error for the other. Only narrower curves (more data, lower variance) or a bigger true effect reduce both.

??? question "3. In fraud, missing a good filter is costly. Which α fits?"
    A looser α (for example 0.10), or at least 0.05 with high power. Choose it from the relative costs of shipping a useless filter versus discarding a good one.

??? question "4. How much more data keeps 80% power at α = 1%?"
    (2.576 + 0.84)² / (1.96 + 0.84)² ≈ 11.7 / 7.84 ≈ 1.5, so about 50% more data.

## 10. Cheat sheet and common slips

```text
Bernoulli variance      p(1−p)
SE of a rate            √( p(1−p) / n )
SE of the gap           √( V / n ),  V = pA(1−pA) + pB(1−pB)
95% interval            δ̂ ± 1.96 × SE
Power                   Φ( |δ|/SE − 1.96 )
Detectable effect       (1.96 + 0.84) × SE = 2.80 × SE   (α = 0.05, power 80%)
Sample size per group   (z(1−α/2) + z(1−β))² · V / δ²
                        n = clicks per group, δ = smallest effect to detect, V = pA(1−pA) + pB(1−pB),
                        α = false-alarm rate, 1−β = power, z(·) = standard normal quantile
Break-even precision    flag if p·gain > (1−p)·cost, e.g. p > 1/3 for $2 vs $1
```

### One-liners for the interview

- "I randomize so any difference can be attributed to the filter, including from factors I never measured."
- "H₀ is the curve of gaps if nothing is going on; the cutoff comes from H₀ and α; power is how much of the H₁ curve lies beyond the cutoff."
- "A p-value is the probability of a gap at least this extreme if H₀ were true, not the probability that H₀ is true."
- "I would choose α from the cost of a false alarm, and size n from the smallest effect that matters: n = (z₁₋α/₂ + z₁₋β)² V / δ², so halving the detectable effect needs about 4× the data."
- "Not significant does not mean no effect; check the interval and the power."
- "For fraud data I would check independence and randomize at the account level."

### Slips to avoid

| Slip | Fix |
|----|----|
| Prevalence 0.5% read as 5% | Repeat the inputs back before computing. |
| Recall and precision swapped | Recall is caught / all invalid; precision is invalid / all flagged. |
| Raise precision by "lowering" the threshold | Raise the score threshold; flag fewer clicks. |
| Negative δ read as harm | δ = p~B~ − p~A~ \< 0 means fewer invalid clicks (good). |
| Type I and II swapped | Type I = false positive (false alarm); Type II = false negative (miss). |
| SE called a variance, or 2.80 multiplied by the variance | SE is a standard deviation; δ_min = 2.80 × SE. |
| Stopping at the formula | Give the number: do the arithmetic aloud with a round figure such as 100,000 clicks. |
| "There is a 95% chance δ is in the interval" | 95% of intervals built this way contain δ. |
| Wilcoxon "sign" test | The paired test is the Wilcoxon signed-rank test. |

## 11. Still to cover

Lesson 6 on pitfalls: multiple testing, peeking (stopping early or checking results as they arrive), and the unit of randomization. Later topics on the agreed list include Bayesian versus maximum-likelihood views. These notes will be extended after those discussions.

## 12. Extension: fraud precision and known distributions

Add-on to the A/B testing notes: a fraud example in z-scores, and when Bernoulli and other known distributions apply.

### 12.1 Precision of the flagged set (fraud)

The same machinery, applied to a fraud metric. Two models (A: old, B: new) each flag the same fixed budget of transactions, for example the top 1% by score. Investigators label every flagged item. **Precision** = flagged items that are truly fraud / flagged items.

#### Why Bernoulli applies

- For each flagged item, X = 1 if fraud and X = 0 if not: a two-outcome variable.
- Precision p̂ is the *average* of n such values (n = number of flagged items per arm, which is the sample size here, not the total traffic).
- With independent items, the count of frauds is Binomial(n, p), Var(X) = p(1−p), SE(p̂) = √(p(1−p)/n), and the CLT makes p̂ approximately normal.

#### The problem in z-scores

```text
δ    = p_B − p_A                (true difference in precision; positive = B better)
SE   = √( V / n ),  V = p_A(1−p_A) + p_B(1−p_B)
Z    = δ̂ / SE                  (observed gap, in standard errors)
Under H0: Z ~ Normal(0, 1)          reject if |Z| > 1.96
Under H1: Z ~ Normal(θ, 1),   θ = δ / SE = δ·√n / √V   (signal-to-noise ratio)
Power  ≈ Φ( θ − 1.96 )          80% power needs θ = 2.80,  90% needs 3.24
```

Every precision A/B test reduces to two unit-width bell curves: one at 0 and one at θ. Two experiments with the same θ have the same power.

#### Planning example: 30% → 36%

- V = 0.3 × 0.7 + 0.36 × 0.64 = 0.21 + 0.2304 = 0.4404; δ = 0.06.
- With n = 960 flagged items per arm: SE = √(0.4404 / 960) ≈ 0.0214 (2.1 points), so θ = 0.06 / 0.0214 ≈ **2.80** and power ≈ 80%.
- The cutoff on the observed gap is 1.96 × 0.0214 ≈ 4.2 points; the MDE (true effect with 80% power) is 2.80 × 0.0214 ≈ 6.0 points.
- Sample size by formula: n = 7.84 × 0.4404 / 0.06² ≈ 960 per arm. This is far smaller than the roughly 70,000 needed for a rare-event leakage rate, because the denominator is the flagged items, where fraud is dense.

| Flagged items per arm | SE (points) | θ = 6 / SE | Power |
|-----------------------|-------------|------------|-------|
| 480                   | 3.0         | 1.98       | ≈ 51% |
| 960                   | 2.1         | 2.80       | ≈ 80% |
| 1,290                 | 1.8         | 3.25       | ≈ 90% |
| 1,920                 | 1.5         | 3.96       | ≈ 98% |

Quadrupling n doubles θ. If the true gain were only 2 points, the same 960 per arm would give θ ≈ 0.93 and power of roughly 15%.

<div class="ab" markdown="0">
<figure>
<div id="figPrec"></div>
<div class="key"><span><i style="background:var(--c-help);opacity:.7"></i>Power: 80% of H₁ beyond +1.96</span><span><i style="background:var(--c-h0);opacity:.5"></i>Miss (β)</span><span><i style="background:var(--c-alpha);opacity:.8"></i>False alarm (α)</span></div>
<figcaption>Precision test in z-units. H₀ is centered at 0, H₁ at θ = 2.80 (30% → 36% with 960 flagged items per arm). The marker z shows an observed result of 3.32 from the example below, far beyond the cutoff.</figcaption>
</figure>
</div>

#### Observed-data example

Model A flags 3,000 items and 30% are fraud. Model B flags 3,000 and 34% are fraud.

- δ̂ = 0.34 − 0.30 = 0.04 (4 points).
- SE = √( 0.30·0.70/3000 + 0.34·0.66/3000 ) = √(7.0 × 10⁻⁵ + 7.48 × 10⁻⁵) ≈ 0.0120 (1.2 points).
- Z = 0.04 / 0.0120 ≈ **3.32**, beyond 1.96, so reject H₀. Two-sided p ≈ 0.0009.
- 95% interval: 4 ± 1.96 × 1.2 ≈ 4 ± 2.4, so about (1.6, 6.4) points. It excludes 0, matching the test.
- Report: "B's precision is higher by about 4 points (95% interval 1.6 to 6.4)", then check recall, cost and guardrails.

#### Design points for fraud

- **Fixed flag budget.** Precision rises when fewer items are flagged, so both models must flag the same volume (or be compared at equal recall).
- **Unit.** Randomize and analyze at the account or card level; several flagged transactions from one fraudster are correlated, which makes the true variance larger than p(1−p)/n.
- **Labels.** Flagged items get investigated, so precision has no selection problem; recall does, so keep a random audit of unflagged items. Wait for mature labels (chargebacks can take weeks).
- **Precision alone is not enough.** A model can raise precision by flagging only obvious cases. Also report recall (or fraud caught per unit of review capacity), net money saved, and false-decline rate as a guardrail.
- **Shadow mode.** If both models flag many of the same items, the arms overlap: use a paired method (the covariance term matters).

### 12.2 When a known distribution applies, and when not

A "known" distribution (Bernoulli, Binomial, Poisson, Normal) gives an exact formula for the variance, so no resampling is needed. It is only as good as its assumptions.

| Distribution | Use when | Variance of the estimate | Breaks when | Fallback |
|----|----|----|----|----|
| **Bernoulli / Binomial** | Each unit has a 0/1 outcome, units are independent, and each has (on average) the same probability p. Examples: click is invalid, flagged item is fraud, transaction declined. | p(1−p)/n for a rate; V/n for a difference | Dependent units (same account, bot bursts, rings); drifting p over time; very few events (n·p \< 10). | Cluster at the account level; exact (Clopper-Pearson) or Wilson interval; bootstrap over accounts. |
| **Normal, via the CLT** | The statistic is an average (or difference of averages) of many independent values with finite variance. Justifies SE, z-scores and ±1.96. | σ²/n, with σ² estimated from the data | Heavy tails (loss amounts, a few huge frauds dominate); small n; strong skew; dependence. | Bootstrap; log transform; trimmed or capped metric; permutation test. |
| **Poisson** | Counts of rare events in a fixed exposure (fraud cases per day, alerts per hour) with a constant rate and independent events. | Variance = mean = λ | Overdispersion (variance \> mean): clustered events, bursts, rate that changes by day. | Negative binomial; model at a coarser unit. |
| **No standard form** | The statistic is a nonlinear function of the whole dataset: AUCPR, F1, precision at fixed recall, medians, quantiles, ratio metrics. | No simple formula | – | Bootstrap (paired if the same examples), permutation test, or the delta method for ratios. |

#### Checks before trusting the formula

1.  **Binary outcome?** If yes, Bernoulli is exact for the variance *given independence*. The approximations are the normal shape of the average and plugging in p̂.
2.  **Independent units?** Ask whether one fraudster, merchant or account contributes many rows. If so, make the account the unit of analysis, or resample whole accounts.
3.  **Enough events?** Roughly n·p ≥ 10 and n·(1−p) ≥ 10 per arm for the normal approximation. Otherwise use exact or Wilson intervals.
4.  **Stable over time?** If the rate drifts (adversaries adapt), a pooled p is not one Bernoulli. Check week by week.
5.  **Is the metric an average?** If not (AUCPR, medians, quantiles), use the bootstrap or a permutation test.
6.  **Empirical check.** Run an A/A test (both arms the same system) many times: about 5% should come out significant at α = 0.05. More than 5% means the variance is understated, usually because of dependence. Or bootstrap at the account level and compare its SE with √(p(1−p)/n); a ratio above 1 is the design effect.
