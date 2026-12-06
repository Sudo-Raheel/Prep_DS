# Classic ML Models: Interview Tutorial Notes

Covers six model families (plus a chapter on gradient boosting), each with a tutorial, derivations, interview points, and worked practice questions.

## Contents

1.  [Linear regression](linear-regression.md)
2.  [Logistic regression](logistic-regression.md)
3.  [Support vector machines (SVM)](svm.md)
4.  [Naive Bayes](naive-bayes.md)
5.  [k-Nearest Neighbors (k-NN)](knn.md)
6.  [Decision trees (Gini vs entropy)](decision-trees.md)
7.  [Gradient boosting for binary classification](gradient-boosting.md)
8.  [Cross-model comparison](comparison.md)

> **Interactive notes.** The widgets in these chapters are live, so drag the sliders and click the buttons. Each one is followed by a short written summary of what it shows.

## Assumptions vs inductive bias

Each chapter ends with a section called “Assumptions and inductive bias”. The two terms mean different things:

- **Assumptions** are the conditions under which the model’s math and guarantees hold, such as independence or a specific functional form.
- **Inductive bias** is the preference the model has built in. It decides which function the model favours when the data alone cannot decide, for example “prefers linear boundaries” or “prefers a large margin”. Having a bias is not a flaw: a model with no bias cannot generalize.

Jump straight to them:

| Chapter | Assumptions and inductive bias |
|---|---|
| Linear regression | [§1.11](linear-regression.md#111-assumptions-and-inductive-bias) |
| Logistic regression | [§2.10](logistic-regression.md#210-assumptions-and-inductive-bias) |
| Support vector machines | [§3.8](svm.md#38-assumptions-and-inductive-bias) |
| Naive Bayes | [§4.9](naive-bayes.md#49-assumptions-and-inductive-bias) |
| k-Nearest Neighbors | [§5.9](knn.md#59-assumptions-and-inductive-bias) |
| Decision trees | [§6.9](decision-trees.md#69-assumptions-and-inductive-bias) |
| All six side by side | [Comparison](comparison.md#assumptions-and-inductive-bias-at-a-glance) |

All six models share two assumptions: the samples are **i.i.d.**, and the test data comes from the **same distribution** as the training data. When data is grouped (several rows per user) or ordered in time, use group-based or time-based cross-validation, otherwise validation scores will be optimistic.
