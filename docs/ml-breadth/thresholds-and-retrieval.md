# Metrics for thresholds and retrieval

Continues [Evaluation metrics](metrics.md) (precision, recall, F1, ROC-AUC, PR-AUC).

## Q23. Precision@k, recall at fixed precision, threshold from cost

### Precision@k

Rank by score, take the top $k$, compute (true positives in the top $k$) / $k$.

- Use it when capacity is fixed (analysts can review $k$ cases a day).
- It needs no probability threshold or calibration, and it compares models at the same load.
- It depends on the positive rate and is capped below 1 if $k$ exceeds the number of positives.

### Recall at a fixed precision

Fix a precision requirement (for example 95%, because false flags cost), find the threshold that just meets it, and report the recall there.

- One number at the constraint that matters; area under the PR curve averages over regions you would never deploy.
- The precision curve zig-zags, so use enough positives and bootstrap confidence intervals.

### Threshold from business cost

Flag an event when $P\cdot C_{FN}\ge(1-P)\cdot C_{FP}$, i.e.

$$t^*=\frac{C_{FP}}{C_{FP}+C_{FN}}.$$

With $C_{FN}=10\,C_{FP}$, $t^*=1/11\approx0.09$. It needs **calibrated** probabilities.

- A false negative (a missed bot) costs the advertiser wasted spend, disputes and refunds.
- A false positive (valid traffic filtered) costs the publisher revenue and the advertiser real reach.
- Pick the threshold minimizing $C_{FP}\cdot FP+C_{FN}\cdot FN$ on a validation set with realistic prevalence, and revisit it as attackers adapt.

## Q24. Evaluating a retriever

- **Recall@k.** (relevant items in the top $k$) / (all relevant items for the query), averaged over queries. The denominator counts relevant items outside the top $k$ too.
- **MRR (mean reciprocal rank).** For each query take $1/\text{rank}$ of the **first** relevant result, then average. Ranks $1,3,2$ give $(1+0.33+0.5)/3\approx0.61$; ranks $2,4,1$ give $\approx0.58$. The range is $[0,1]$ (0 if never found). It is steep at the top, flat lower down, and ignores other relevant items. "Good" depends on the task; compare to a baseline.
- **NDCG (normalized discounted cumulative gain).**

    $$\text{DCG@}k=\sum_{i=1}^{k}\frac{\text{rel}_i}{\log_2(i+1)},\qquad \text{NDCG}=\frac{\text{DCG}}{\text{DCG of the ideal ordering}}$$

    ($\text{rel}_i$ = graded relevance). Example grades $[3,2,0,1]$: DCG $\approx4.69$, ideal $\approx4.76$, NDCG $\approx0.985$. It supports graded relevance and rewards putting the best items first, unlike binary recall@k.
- A per-query ranking loss (for example CatBoost QueryRMSE, which centres targets within each query) is trained; NDCG@k is the usual evaluation metric.
