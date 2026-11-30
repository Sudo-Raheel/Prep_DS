# 4. Naive Bayes

## 4.1 The model

Naive Bayes (NB) is a **generative** classifier. It models $P(x,y)$ and applies Bayes’ rule:

$$
P(y\mid x)=\frac{P(y)\,P(x\mid y)}{P(x)}\ \propto\ P(y)\,P(x\mid y)
$$

Modeling $P(x\mid y)$ over all $d$ features jointly needs exponentially many parameters. The “naive” assumption is that features are **conditionally independent given the class**:

$$
P(x\mid y)=\prod_{j=1}^dP(x_j\mid y)
$$

The decision rule, in log space to avoid underflow, is:

$$
\hat y=\arg\max_c\Big[\log P(y=c)+\sum_{j=1}^d\log P(x_j\mid y=c)\Big]
$$

## 4.2 Training is counting (MLE)

The priors are $\hat P(y=c)=n_c/n$. The likelihood depends on the feature type:

| Variant | $P(x_j\mid y=c)$ | MLE |
|------------------------|------------------------|------------------------|
| Gaussian | $\mathcal N(\mu_{cj},\sigma_{cj}^2)$ | per-class sample mean and variance |
| Bernoulli | $\theta_{cj}^{x_j}(1-\theta_{cj})^{1-x_j}$ | fraction of class-$c$ docs containing word $j$ (absence counts too) |
| Multinomial | word-count model | $\hat\theta_{cj}=\dfrac{N_{cj}}{N_c}$ |

Here $N_{cj}$ is the total count of word $j$ in class $c$, and $N_c=\sum_jN_{cj}$.

Training is a single pass over the data with no optimization, which is why NB is so fast and scalable.

## 4.3 Laplace (additive) smoothing

If a word never appears in class $c$ in training, then $\hat\theta_{cj}=0$. Any test document containing it gets $P(x\mid c)=0$, and the whole product is killed by one unseen word. The fix is **additive smoothing**, with $V$ the vocabulary size:

$$
\hat\theta_{cj}=\frac{N_{cj}+\alpha}{N_c+\alpha V}
$$

With $\alpha=1$ this is Laplace smoothing. It is the **posterior mean** under a symmetric Dirichlet($\alpha$) prior. (An earlier draft of these notes called it “MAP-style”, which was loose. See Q2 in §4.8 for the precise statement.) A larger $\alpha$ pulls all words toward uniform and trades variance for bias.

## 4.4 Worked smoothing demo

<div class="widget" id="w-nb" markdown="0">
<div class="wnote" style="margin-top:0">Training counts (spam total 60, ham total 53, prior spam 0.4). Pick the words in your message (counts shown as spam/ham):</div>
<div class="words controls"></div>
<div class="controls"><label>smoothing α <input class="a" max="3" min="0" step="0.1" style="width:200px" type="range" value="0"/><span class="av val">0</span></label></div>
<div class="res"></div>
<table class="tb"></table>
</div>

A toy multinomial spam filter. Vocabulary $V=7$, class totals $N_{\text{spam}}=60$ and $N_{\text{ham}}=53$, priors $P(\text{spam})=0.4$ and $P(\text{ham})=0.6$.

| word    | spam count | ham count |
|---------|-----------:|----------:|
| free    |         20 |         1 |
| win     |         15 |         0 |
| money   |         15 |         2 |
| now     |         10 |         5 |
| meeting |          0 |        20 |
| project |          0 |        15 |
| lunch   |          0 |        10 |

**Message “free win meeting” at $\alpha=0$.** “win” has count 0 in ham, so $P(\text{win}\mid\text{ham})=0$ and the ham score is 0. “meeting” has count 0 in spam, so the spam score is also 0. Both classes get probability 0, so the posterior is $0/0$ and undefined. This is the zero-frequency problem.

**Same message at $\alpha=1$** (worked by hand):

| word    |     $P(w\mid\text{spam})=\frac{N+1}{60+7}$ |     $P(w\mid\text{ham})=\frac{N+1}{53+7}$ |
|---------|---------------:|---------------:|
| free    | 21/67 = 0.3134 |  2/60 = 0.0333 |
| win     | 16/67 = 0.2388 |  1/60 = 0.0167 |
| meeting |  1/67 = 0.0149 | 21/60 = 0.3500 |

- Spam score: $0.4\times0.3134\times0.2388\times0.0149\approx4.47\times10^{-4}$
- Ham score: $0.6\times0.0333\times0.0167\times0.3500\approx1.17\times10^{-4}$
- $P(\text{spam}\mid\text{msg})\approx\dfrac{4.47}{4.47+1.17}\approx\mathbf{79\%}$

**Message “win” only.** At $\alpha=0$, $P(\text{win}\mid\text{ham})=0$ gives a hard 100% spam, which is overconfident from a single word. At $\alpha=1$ the spam score is $0.4\times\frac{16}{67}\approx0.0955$ and the ham score is $0.6\times\frac1{60}=0.01$, so $P(\text{spam})\approx90.5\%$. Smoothing softens the claim.

**Things the widget showed:**

- Small $\alpha$ (about 0.1 to 1) makes the posterior finite, and the per-word log ratios show which words push toward spam or ham.
- Large $\alpha$ (about 3) shrinks all the log ratios toward 0, pulling the model toward the priors. This is the bias side.

## 4.5 Why it works despite being “wrong”

The independence assumption is almost never true, yet NB often classifies well:

- **Classification needs only the correct argmax, not the correct probabilities.** Dependence errors can inflate or deflate scores without flipping which class is largest.
- **Low variance.** It estimates $O(dK)$ parameters, so it behaves well with little data and in high dimensions. This is the bias-variance trade in action.
- **The cost:** posteriors are **poorly calibrated** and usually pushed toward 0 or 1. Correlated features get “double counted”, so if features A and B carry the same signal, the evidence is added twice.

## 4.6 Link to logistic regression (generative vs discriminative)

For Gaussian NB with a **shared** per-feature variance $\sigma_j^2$ across classes, the log-odds are linear in $x$:

$$
\log\frac{P(y=1\mid x)}{P(y=0\mid x)}=\log\frac{\pi_1}{\pi_0}+\sum_j\Big[\frac{\mu_{1j}-\mu_{0j}}{\sigma_j^2}x_j-\frac{\mu_{1j}^2-\mu_{0j}^2}{2\sigma_j^2}\Big]=w^\top x+b
$$

So it has exactly the logistic-regression form, but the parameters come from counting and Bayes’ rule rather than from maximizing the conditional likelihood. If the variances differ by class, the log-odds become quadratic in $x$.

|  | Naive Bayes (generative) | Logistic regression (discriminative) |
|------------------------|------------------------|------------------------|
| Models | $P(x,y)$ | $P(y\mid x)$ |
| Fit | closed-form counting | iterative optimization |
| Small data | usually better, converging faster | worse |
| Large data | asymptotically worse if independence fails | better asymptotic error |
| Correlated features | double-counts | handles them (weights adjust) |

This is the Ng and Jordan (2002) comparison: NB reaches its (higher) asymptotic error with far fewer samples, while LR eventually wins as $n$ grows.

## 4.7 Interview points

- Work in log space, since a product of hundreds of small probabilities underflows.
- Pick the variant by feature type: Gaussian for continuous, multinomial for counts and TF-IDF, Bernoulli for binary presence.
- Non-Gaussian continuous features can be discretized (binning) or modeled with KDE.
- NB handles sparse, high-dimensional text well and trains in one pass, so it is a strong baseline and supports online and incremental updates.
- Don’t trust the probabilities. Calibrate them (Platt or isotonic) if you need them.
- Smoothing $\alpha$ is a hyperparameter tuned by cross-validation, and the unseen-word problem is the classic follow-up question.

## 4.8 Practice questions and worked answers

### Q1. Duplicating a feature $k$ times

**Naive Bayes:** each copy contributes the same log-likelihood-ratio term, so the feature’s evidence is multiplied by $k$:

$$
\log\frac{P(y=1\mid x)}{P(y=0\mid x)}=\log\frac{\pi_1}{\pi_0}+\underbrace{k}_{\text{copies}}\cdot\log\frac{P(x_j\mid1)}{P(x_j\mid0)}+\dots
$$

NB treats the copies as independent evidence and cannot notice the redundancy. The posterior becomes more extreme, and that one feature can dominate the others, so even the argmax can flip. This is the same “double counting” that makes NB overconfident with correlated features.

**Logistic regression:** the loss only sees the sum $w_{j_1}+\dots+w_{j_k}$ multiplying the same value, so predictions are essentially unchanged. Without regularization the split is not identifiable (any weights with the same sum give the same fit). With L2, the penalty $\sum w_i^2$ is minimized by splitting the weight evenly, so each copy gets about $w/k$. LR *learns* to account for the redundancy, and NB cannot.

### Q2. Smoothing as a prior

$\hat\theta_{cj}=\frac{N_{cj}+\alpha}{N_c+\alpha V}$ is the **posterior mean** under a symmetric Dirichlet($\alpha,\dots,\alpha$) prior on the word distribution of class $c$, with multinomial counts as the likelihood.

A correction to the earlier “MAP-style” wording: the MAP estimate under Dirichlet($\alpha$) would be $\frac{N_{cj}+\alpha-1}{N_c+V(\alpha-1)}$, which equals the MLE at $\alpha=1$. Laplace smoothing ($\alpha=1$) is the posterior mean under a uniform prior (equivalently, MAP under Dirichlet($\alpha+1$)). The practical effect is the same: $\alpha$ acts as **pseudo-counts**, as if you had seen every word $\alpha$ extra times in every class.

- **$\alpha\to0$:** recovers the MLE. It has low bias, but unseen words get probability 0 and the model has high variance, so it overfits sparse counts.
- **$\alpha\to\infty$:** $\hat\theta_{cj}\to1/V$ for every class. The likelihood is identical across classes, so the posterior collapses to the prior $P(y)$ and ignores the data (high bias).

In practice, choose $\alpha$ by cross-validation. Values between about 0.01 and 1 are typical.

### Q3. Bernoulli NB is linear in $x$

With binary $x_j$ and $\theta_{cj}=P(x_j=1\mid y=c)$:

$$
\log\frac{P(y=1\mid x)}{P(y=0\mid x)}=\log\frac{\pi_1}{\pi_0}+\sum_j\Big[x_j\log\frac{\theta_{1j}}{\theta_{0j}}+(1-x_j)\log\frac{1-\theta_{1j}}{1-\theta_{0j}}\Big]
$$

Collect the terms in $x_j$:

$$
\boxed{\,w_j=\log\frac{\theta_{1j}\,(1-\theta_{0j})}{\theta_{0j}\,(1-\theta_{1j})},\qquad b=\log\frac{\pi_1}{\pi_0}+\sum_j\log\frac{1-\theta_{1j}}{1-\theta_{0j}}\,}
$$

So the log-odds equal $w^\top x+b$, with $w_j$ the **log odds ratio** of feature $j$ between the classes. This again has the logistic-regression form, which is why NB and LR are a generative-discriminative pair.

### Q4. Why NB probabilities are overconfident, and the fix

**Why:** the log-odds are a *sum* of $d$ per-feature terms. If features are positively correlated, many of those terms carry the same information, so the sum overcounts the evidence, roughly by the redundancy factor (Q1 is the extreme case). The score is inflated in magnitude, and after the sigmoid the posteriors cluster near 0 and 1. The sign is usually still right, so the argmax and AUC are fine, and only the probabilities are miscalibrated.

**Fixes:**

- **Post-hoc calibration** on held-out data (or cross-validated predictions). **Platt scaling** fits $\sigma(s\cdot\text{logodds}+t)$, which learns the shrinkage factor $s<1$ that undoes the double counting. **Isotonic regression** is more flexible but needs more data. Check with a reliability diagram, Brier score, or log loss.
- **Reduce redundancy:** feature selection, removing highly correlated features, or decorrelating with PCA.
- **Relax independence:** semi-naive models such as TAN (tree-augmented NB) or averaged one-dependence estimators (AODE).
- **Switch to a discriminative model** such as logistic regression if calibrated probabilities matter most, since it learns weights that account for correlated features.

## 4.9 Assumptions and inductive bias

**Assumptions**

- Features are **conditionally independent given the class**: $P(x\mid y)=\prod_jP(x_j\mid y)$.
- Each $P(x_j\mid y)$ has an assumed form: Gaussian for continuous, multinomial for counts, Bernoulli for binary.
- For text, word order and position do not matter (bag of words).
- Class priors can be estimated from the training sample.

**Inductive bias**

- A **high-bias, low-variance** model. Evidence from each feature is added in log space, so features never interact and each contributes additively (§4.1, §4.6).
- It works well when data is scarce, because it estimates only $O(dK)$ parameters.

**What breaks when violated**

| Violation | Symptom | How to check | Usual fix |
|------------------|------------------|------------------|------------------|
| Correlated features | Overconfident probabilities, double-counted evidence (§4.8 Q1, Q4) | Pairwise correlations or mutual information between features within a class | Remove redundant features, calibrate (Platt or isotonic), or use a semi-naive model such as TAN |
| Wrong distribution form | Poor likelihoods, for example for skewed continuous features | Histogram per class against the fitted Gaussian | Transform (e.g. $\log$), bin the feature, or use KDE |
| Unseen feature values | Zero probabilities that wipe out a class | Count zeros per class | Additive smoothing $\alpha$ (§4.3) |
| Need for good probabilities | High accuracy but a poor Brier score or log loss | Reliability diagram | Calibration, or switch to logistic regression |
