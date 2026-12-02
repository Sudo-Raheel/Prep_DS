# Evaluation metrics

## Mock Q6. Accuracy, precision, recall, F1

*Score 4/5.* Why is accuracy poor at 1% positives?

Symbol: $\pi$ (pi) is the positive rate (the fraction of bots).

- **All-negative baseline.** Flags nothing as a bot. Accuracy is $1-\pi=99\%$, recall is 0, precision is $0/0$, which is undefined (libraries report 0).
- **Precision** = of the items flagged as bots, the fraction that really are bots. **Recall** = of all real bots, the fraction caught.
- **F1 is the harmonic mean, not the geometric mean:**

    $$F_1=\frac{2\cdot\text{precision}\cdot\text{recall}}{\text{precision}+\text{recall}}.$$

    If either is near zero, F1 is near zero. Example: precision 1.0 and recall 0.01 give an arithmetic mean of 0.505 but F1 of about 0.02. F1 summarizes both at one threshold; it does not "maximize both". **F-beta** weights recall more ($\beta>1$) or precision more ($\beta<1$).
- **PR-AUC** (area under the precision-recall curve) is threshold-free, a good first metric; a random classifier has PR-AUC equal to $\pi$. Then choose the operating point from business cost. Caveat: its baseline depends on $\pi$, so PR-AUC is not comparable across datasets with different positive rates.
- Say "metrics for imbalanced classes" (not "class balanced metrics").

## Mock Q7. ROC-AUC vs PR-AUC

*Score 4/5.* The full treatment of ROC is on [AUC and ROC](../classification/auc.md).

Symbols: **ROC** = receiver operating characteristic curve; **TPR** (true positive rate) = recall = true positives / all positives; **FPR** (false positive rate) = false positives / all negatives; **AUC** = area under the curve.

- ROC plots TPR against FPR. Both are normalized inside their own class, and FPR is divided by the huge negative count, so under heavy imbalance a tiny FPR can still hide a lot of false alarms.
- **Worked example.** 1,000,000 events, 1% bots: 10,000 bots and 990,000 normal. A model catches 90% of bots (9,000) with FPR 5% (49,500 false alarms). The ROC point $(0.05,\,0.90)$ looks excellent, but

    $$\text{precision}=\frac{9{,}000}{9{,}000+49{,}500}\approx\mathbf{15\%}.$$

- PR-AUC shows that weakness visibly. A random classifier gets ROC-AUC 0.5 and PR-AUC $\pi$.
- **When ROC-AUC is good.** Balanced classes, or when the positive rate shifts over time (attack waves) and you want a prevalence-independent measure of ranking quality. Meaning: the probability that a random bot scores higher than a random normal event.

!!! tip "Short interview answer"
    "For rare positives where I care that the flags are correct, PR-AUC. ROC-AUC is good for pure ranking quality across different positive rates, but it can look great while precision is poor."
