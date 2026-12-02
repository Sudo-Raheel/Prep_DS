# ML breadth mock round

**Checkpoint v1: questions, answers and discussions.** Prepared 2 Dec 2026 for Interview 1 (Science Breadth) on 4 Dec.

Covered so far: a warm-up tutorial on categorical features, then Mock Questions 1 to 10 from the checklist. Next up: transformers (Question 11, self-attention), then attention complexity, the full transformer, and positional information.

## Contents

1.  [Categorical features](categorical-features.md) (warm-up tutorial)
2.  [Fundamentals](fundamentals.md): Q1 under/overfitting, Q2 L1 vs L2
3.  [Dropout and normalization](dropout-and-normalization.md): Q3 dropout, Q4 batch vs layer norm
4.  [Adam vs SGD](adam-vs-sgd.md): Q5, taught step by step, plus class weighting vs oversampling
5.  [Evaluation metrics](metrics.md): Q6 precision/recall/F1, Q7 ROC-AUC vs PR-AUC
6.  [Imbalanced data](imbalanced-data.md): Q8 undersampling, oversampling, SMOTE, calibration
7.  [Anomaly detection](anomaly-detection.md): Q9 isolation forest, Q10 autoencoders
8.  [Common slips and scorecard](slips-and-scores.md)

## Conventions

- Every abbreviation and symbol is spelled out where it first appears in each page.
- Each answer is written the way you could say it aloud in about 2 minutes.
- "Common slips" are the mistakes made during the mock, so you can avoid repeating them. They are collected on [one page](slips-and-scores.md).
- Where a topic already has a full derivation elsewhere on this site, the page links to it: [Deep learning basics](../deep-learning/index.md), [AUC and ROC](../classification/auc.md), [Classical ML algorithms](../classical-ml/index.md).

## Questions at a glance

| # | Question | Page |
|---|---|---|
| Warm-up | Categorical features, ID encoding, frequency and target encoding | [Categorical features](categorical-features.md) |
| Q1 | Underfitting vs overfitting: detect and fix | [Fundamentals](fundamentals.md#mock-q1-underfitting-vs-overfitting) |
| Q2 | L1 vs L2, and why L1 is sparse | [Fundamentals](fundamentals.md#mock-q2-l1-vs-l2-regularization) |
| Q3 | Dropout and inference | [Dropout and normalization](dropout-and-normalization.md#mock-q3-dropout) |
| Q4 | Batch norm vs layer norm | [Dropout and normalization](dropout-and-normalization.md#mock-q4-batch-normalization-vs-layer-normalization) |
| Q5 | How Adam works, why it often beats SGD | [Adam vs SGD](adam-vs-sgd.md) |
| Q6 | Why accuracy fails at 1% positives; precision, recall, F1 | [Metrics](metrics.md#mock-q6-accuracy-precision-recall-f1) |
| Q7 | ROC-AUC vs PR-AUC | [Metrics](metrics.md#mock-q7-roc-auc-vs-pr-auc) |
| Q8 | Undersampling, oversampling, SMOTE, calibration | [Imbalanced data](imbalanced-data.md) |
| Q9 | Isolation forest | [Anomaly detection](anomaly-detection.md#mock-q9-isolation-forest) |
| Q10 | Autoencoder anomaly detection | [Anomaly detection](anomaly-detection.md#mock-q10-autoencoder-anomaly-detection) |

## Next in the checklist

Transformers (Section 9 of the checklist): self-attention mathematics (queries, keys, values, scaled dot product, why divide by the square root of the key dimension, multi-head attention); attention complexity $O(n^2)$; the transformer end to end (encoder vs decoder, masked vs next-token pre-training, causal masking); parameters in an attention layer; positional encodings.

Still open from the 5s: nothing outside Section 9, except a quick pass at PCA, k-means, DBSCAN and Gaussian mixtures (sample questions 24 and 25), calibration, and Cohen's kappa.
