# Cost-sensitive learning and label noise

## Q25. Cost-sensitive learning and focal loss

- **Cost-sensitive learning** puts misclassification costs into training (class or sample weights, a cost matrix).
- **Resampling** changes the data distribution (see [Imbalanced data](imbalanced-data.md)).
- **Threshold moving** keeps the model and shifts the threshold afterward ($t^*$ in [Q23](thresholds-and-retrieval.md#threshold-from-business-cost), needs calibration).

Weighting and resampling change what is learned and bias probabilities; threshold moving leaves the ranking alone and is often enough.

### Focal loss

$$\text{FL}=-\alpha_t\,(1-p_t)^{\gamma}\log p_t$$

with $p_t$ the predicted probability of the true class, $\gamma$ (gamma $\ge0$) the focusing parameter ($\gamma=0$ gives cross-entropy), and $\alpha_t$ a class weight. With $\gamma=2$, an easy example at $p_t=0.9$ is multiplied by 0.01 and a hard one at $p_t=0.5$ by 0.25. It was introduced for object detection with overwhelming background. There is an [interactive figure](../deep-learning/loss-functions.md) for it.

**When it hurts:**

- Noisy labels (mislabeled points look hard and keep full weight).
- Very large $\gamma$ (a few hard examples dominate, noisy gradients).
- It distorts calibration.

## Q26. Label noise

### Types of noise

- **Symmetric (class-independent)** noise flips every label with the same probability.
- **Asymmetric (class-dependent)** noise has different rates by class and is generally more harmful (a systematic boundary shift). In bot detection the realistic case is asymmetric: undetected bots are labeled genuine.
- **Imbalance amplifies even symmetric noise.** With 1% bots and a 5% flip rate, about 4.95% of labels are false "bot" labels against 0.99% true ones.

### Estimating the noise rate

Cross-tabulate the production (noisy) label with the clean audit label to get the **transition matrix** $P(\text{noisy label}\mid\text{true label})$: $P(\text{labeled genuine}\mid\text{true bot})$ and $P(\text{labeled bot}\mid\text{true genuine})$.

- The audit sample must be representative (stratify and reweight; with 1% bots you need enough true bots in the audit). Report bootstrap confidence intervals.
- Label maturity (early labels vs matured labels after review) gives the same table.
- If there is no temporal separation, a kNN check against the clean set can flag suspect labels, but the disagreement mixes noise with kNN error and class overlap. Measure kNN's own error by leave-one-out on the audit set; coverage and sparsity of the bot class matter.

### Confident learning (no clean set needed)

1. Get out-of-fold predicted probabilities for every example.
2. Per-class threshold $t_j$ = the average predicted probability of class $j$ among examples labeled $j$.
3. For each example, find the class it is confidently predicted to belong to (probability at least that class's threshold) and count it in a table of (given label, apparent true label).
4. Rescale rows so they match the actual label counts and the total matches $N$, giving the joint distribution and noise matrix.
5. Prune or relabel the off-diagonal examples and retrain, or send them to analysts.

**Worked example** (10 examples): thresholds 0.60 (bot) and 0.74 (genuine); counts [genuine, genuine] 5, [genuine, bot] 1, [bot, genuine] 1, [bot, bot] 2. After row-scaling, the estimated missed-bot rate is about 37% and the false-bot-label rate about 15%.

It assumes class-conditional noise and a reasonably good, informative model.

### Training with noisy labels

- **Noise-robust losses:** MAE, and **generalized cross-entropy**

    $$L_q=\frac{1-p_t^{\,q}}{q},$$

    with $p_t$ the probability of the labeled class and $q\in(0,1]$. As $q\to0$ it recovers cross-entropy, because $p_t^q\approx1+q\ln p_t$; $q=1$ gives MAE. Its gradient is the cross-entropy gradient times $p_t^q$, which down-weights likely-mislabeled examples.
- **Loss correction** with the transition matrix.
- **Sample selection** (the small-loss trick, co-teaching).
- **Cleaning** (confident learning, kNN checks, analyst review).
- Early stopping, label smoothing, ensembling.

### Weak supervision (parked)

Write labeling functions (rules) that vote or abstain, then fit a model of each rule's accuracy and the correlations between them (a Snorkel-style label model) to produce probabilistic labels, rather than a plain majority vote.
