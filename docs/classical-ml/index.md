# Classic ML Models: Interview Tutorial Notes

Prepared for the Amazon Applied Scientist interview. Covers five model families, each with a tutorial, derivations, interview points, and worked practice questions.

## Contents

1.  [Logistic regression](logistic-regression.md)
2.  [Support vector machines (SVM)](svm.md)
3.  [Naive Bayes](naive-bayes.md)
4.  [k-Nearest Neighbors (k-NN)](knn.md)
5.  [Decision trees (Gini vs entropy)](decision-trees.md)
6.  [Cross-model comparison](comparison.md)

> **Interactive notes.** The widgets on this page are live, so drag the sliders and click the buttons. Each one is followed by a short written summary of what it shows.

## Assumptions vs inductive bias

Each topic ends with a section called “Assumptions and inductive bias”. The two terms mean different things:

- **Assumptions** are the conditions under which the model’s math and guarantees hold, such as independence or a specific functional form.
- **Inductive bias** is the preference the model has built in. It decides which function the model favours when the data alone cannot decide, for example “prefers linear boundaries” or “prefers a large margin”. Having a bias is not a flaw: a model with no bias cannot generalize.

All five models share two assumptions: the samples are **i.i.d.**, and the test data comes from the **same distribution** as the training data. When data is grouped (several rows per user) or ordered in time, use group-based or time-based cross-validation, otherwise validation scores will be optimistic.
