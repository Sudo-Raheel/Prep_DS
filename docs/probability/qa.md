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
