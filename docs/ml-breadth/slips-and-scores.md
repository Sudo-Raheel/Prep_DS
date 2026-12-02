# Common slips and scorecard

## Common slips to avoid

Collected from this session.

1. Overfitting is memorizing the training data (not "generalizing too well to it").
2. The L1/L2 geometry needs the constrained form (budget) to be justified; add the subgradient argument and the Laplace/Gaussian priors.
3. Dropout's multiply-by-keep-probability happens at **inference** in the older method (nothing in training), or division in training in the inverted method.
4. Batch norm at inference uses stored **running averages**, not the current batch.
5. F1 is the **harmonic** mean, not geometric.
6. "SGD doesn't overfit, Adam does" is wrong; the claim is modest and unsettled.
7. Easy negatives do not confuse the classifier; they are redundant.
8. Split before resampling (leakage).
9. Isolation forest splits are random, not chosen by Gini; anomalies must be few and different, and dense bot clusters are hard for it.
10. In autoencoders, anomalies (positives) have the high reconstruction error.
11. Always define abbreviations and symbols before using them.

## Scores so far

| Question | Topic | Score |
|---|---|---|
| 1 | [Underfitting vs overfitting](fundamentals.md#mock-q1-underfitting-vs-overfitting) | 3/5 (follow-up 4/5) |
| 2 | [L1 vs L2, sparsity](fundamentals.md#mock-q2-l1-vs-l2-regularization) | 4/5 (follow-up 3/5) |
| 3 | [Dropout](dropout-and-normalization.md#mock-q3-dropout) | taught, then 4/5 |
| 4 | [Batch vs layer norm](dropout-and-normalization.md#mock-q4-batch-normalization-vs-layer-normalization) | taught, 3/5 |
| 5 | [Adam vs SGD](adam-vs-sgd.md) | taught step by step |
| 6 | [Accuracy, precision, recall, F1](metrics.md#mock-q6-accuracy-precision-recall-f1) | 4/5 |
| 7 | [ROC-AUC vs PR-AUC](metrics.md#mock-q7-roc-auc-vs-pr-auc) | 4/5 |
| 8 | [Resampling, SMOTE, calibration](imbalanced-data.md) | 4/5 |
| 9 | [Isolation forest](anomaly-detection.md#mock-q9-isolation-forest) | 3/5, then re-explained |
| 10 | [Autoencoder anomaly detection](anomaly-detection.md#mock-q10-autoencoder-anomaly-detection) | 4/5 |
