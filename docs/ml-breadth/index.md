# ML breadth mock round

Questions, answers and discussions from the mock rounds for Interview 1 (Science Breadth) on 4 Dec 2026.

- **Checkpoint v1** (prepared 2 Dec): the categorical-features warm-up and Questions 1 to 10.
- **Checkpoint v2** (prepared 3 Dec): Questions 12 to 29, plus the open items.
- **Checkpoint v3** (3 Dec): DBSCAN and HDBSCAN in depth.
- **Checkpoint v4** (3 Dec): final definitions for DBSCAN/HDBSCAN, graph clustering, PCA, time series, self-supervised learning and GANs.

## Contents

**Checkpoint v1**

1.  [Categorical features](categorical-features.md) (warm-up tutorial)
2.  [Fundamentals](fundamentals.md): Q1 under/overfitting, Q2 L1 vs L2
3.  [Dropout and normalization](dropout-and-normalization.md): Q3 dropout, Q4 batch vs layer norm
4.  [Adam vs SGD](adam-vs-sgd.md): Q5, taught step by step, plus class weighting vs oversampling
5.  [Evaluation metrics](metrics.md): Q6 precision/recall/F1, Q7 ROC-AUC vs PR-AUC
6.  [Imbalanced data](imbalanced-data.md): Q8 undersampling, oversampling, SMOTE, calibration
7.  [Anomaly detection](anomaly-detection.md): Q9 isolation forest, Q10 autoencoders

**Checkpoint v2**

8.  [Bias-variance, cross-validation, leakage](bias-variance-cv-leakage.md): Q12, Q13, Q14
9.  [Loss functions](loss-functions.md): Q15 MSE, MAE, Huber, hinge
10. [Logistic regression](logistic-regression.md): Q16
11. [Decision trees and random forests](trees-and-forests.md): Q17, Q18
12. [Gradient boosted trees and ensembles](gradient-boosting.md): Q19 (six parts), Q20
13. [Optimization and training](training-dynamics.md): Q21 vanishing gradients, Q22 SGD and batch size
14. [Metrics for thresholds and retrieval](thresholds-and-retrieval.md): Q23 precision@k and cost threshold, Q24 retriever metrics
15. [Cost-sensitive learning and label noise](cost-sensitive-and-label-noise.md): Q25 focal loss, Q26 label noise
16. [Clustering](clustering.md): Q28 k-means, Q29 DBSCAN
17. [DBSCAN and HDBSCAN](dbscan-hdbscan.md): parameters, k-distance plot, HDBSCAN, bot networks (checkpoint v3, final definitions in v4)

**Checkpoint v4**

18. [Graph clustering for bot rings](graph-clustering.md): GCN embeddings, Louvain, spectral
19. [PCA](pca.md)
20. [Time series anomalies](time-series.md) (parked)
21. [Self-supervised learning](self-supervised-learning.md): masked and contrastive pretraining, linear probe
22. [GANs and oversampling](gans.md)

(There is no Q11 or Q27 page: Q11 is the transformer question that starts the next checkpoint, and Q27 was not part of these notes.)

## Conventions

- Every abbreviation and symbol is defined where it first appears on a page.
- Each answer is written the way you could say it aloud in about 2 minutes.
- "Assumptions and inductive bias" are given for the main algorithms.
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
| Q12 | Bias-variance trade-off | [Bias-variance, CV, leakage](bias-variance-cv-leakage.md#q12-bias-variance-trade-off) |
| Q13 | Cross-validation | [Bias-variance, CV, leakage](bias-variance-cv-leakage.md#q13-cross-validation) |
| Q14 | Data leakage | [Bias-variance, CV, leakage](bias-variance-cv-leakage.md#q14-data-leakage) |
| Q15 | MSE, MAE, Huber, hinge | [Loss functions](loss-functions.md) |
| Q16 | Logistic regression | [Logistic regression](logistic-regression.md) |
| Q17 | Decision trees | [Trees and forests](trees-and-forests.md#q17-decision-trees) |
| Q18 | Random forest | [Trees and forests](trees-and-forests.md#q18-random-forest) |
| Q19 | Gradient boosted trees | [Gradient boosting](gradient-boosting.md#q19-gradient-boosted-trees-taught-in-six-parts) |
| Q20 | Bagging vs boosting vs stacking | [Gradient boosting](gradient-boosting.md#q20-bagging-vs-boosting-vs-stacking) |
| Q21 | Vanishing and exploding gradients | [Optimization and training](training-dynamics.md#q21-vanishing-and-exploding-gradients) |
| Q22 | Gradient descent, batch size, learning rate | [Optimization and training](training-dynamics.md#q22-gradient-descent-sgd-mini-batch-batch-size-and-learning-rate) |
| Q23 | Precision@k, recall at fixed precision, cost threshold | [Thresholds and retrieval](thresholds-and-retrieval.md#q23-precisionk-recall-at-fixed-precision-threshold-from-cost) |
| Q24 | Evaluating a retriever | [Thresholds and retrieval](thresholds-and-retrieval.md#q24-evaluating-a-retriever) |
| Q25 | Cost-sensitive learning, focal loss | [Label noise](cost-sensitive-and-label-noise.md#q25-cost-sensitive-learning-and-focal-loss) |
| Q26 | Label noise | [Label noise](cost-sensitive-and-label-noise.md#q26-label-noise) |
| Q28 | k-means | [Clustering](clustering.md#q28-k-means) |
| Q29 | DBSCAN | [Clustering](clustering.md#q29-dbscan) |

## Still open (as of v4, 3 Dec)

**Next:** weak supervision, a quick-fire round, time series (revisit), backpropagation, overfitting controls in deep networks, stacking (only a one-liner), k-means++ (parked), AdamW (one-line version in [Adam vs SGD](adam-vs-sgd.md#adamw-one-sentence-is-enough)), Gaussian mixtures and EM.

**Deferred:** transformers and checklist sections 9 to 17.

**3s still open**

- MLE vs MAP vs full Bayesian; generative vs discriminative.
- Feature engineering beyond encoding (missing values, outliers); feature selection (filter, wrapper, embedded); curse of dimensionality (only touched).
- Linear regression (assumptions, normal equations, multicollinearity, residuals); SVM (kernel trick, support vectors, $C$, large-data cost).
- SHAP, permutation importance, partial dependence.
- Weight initialization and learning-rate schedules (only touched).
- Bootstrap confidence intervals (only touched); Cohen's kappa; MAP and other ranking metrics.
- Ensembles for imbalance; positive-unlabeled learning; semi-supervised learning; label selection bias and delayed labels (only touched).
- Local outlier factor, one-class SVM, KDE, Mahalanobis, robust statistics; evaluating clustering and anomaly detection without labels.
- SVD and low-rank factorization; t-SNE and UMAP; variational autoencoder basics.
- Activation functions and their gradients; RNN, LSTM, GRU; embeddings for categorical features (only touched).
