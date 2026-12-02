# Categorical features (warm-up tutorial)

## Q: How do you handle categorical features in machine learning?

Choose the encoding by **cardinality** (the number of distinct values a feature can take) and by model type.

| Situation | Encoding |
|---|---|
| Low cardinality, no order (colour) | One-hot encoding (one 0/1 column per value). Drop one level for linear models to avoid collinearity |
| Ordinal (low < medium < high) | Integer or ordinal encoding that keeps the order |
| High cardinality (merchant ID) | Target encoding, frequency encoding, hashing, or learned embeddings |
| Tree-based models | LightGBM and CatBoost handle categoricals natively; label encoding often works for trees but hurts linear models and neural nets |

Terms:

- **Cardinality:** number of distinct values. 3 genders is low; 500,000 merchants is high.
- **Collinearity:** one feature can be predicted from the others. One-hot columns always sum to 1, so keeping all of them destabilizes linear models.
- **Target leakage:** the encoding uses the label, so the model effectively sees the answer during training.
- **Hashing:** map categories to a fixed number of buckets with a hash function; different categories can collide in the same bucket. Nothing is learned.
- **Embedding:** each category gets a learned vector of numbers, trained together with the neural network. Hashing and embeddings are different things.

## Q: I have IDs from 1 to 1000. Can I feed them as integers?

Usually no. If the IDs are arbitrary labels, the number order is meaningless, but a numeric feature tells the model that ID 418 is bigger than 417, that 500 is between 200 and 800, and so on.

- **Linear models, neural nets, SVMs, kNN:** this learns nonsense. Do not do it.
- **Tree models:** it can work in practice because trees split on thresholds, but it needs many splits to isolate one ID, so it is inefficient and can overfit. Native categorical support is better.
- **Exception:** if the IDs were assigned in a meaningful order (by signup date), the number carries information.
- **For 1000 values:** one-hot (fine for trees or regularized linear models with enough data), target or frequency encoding, an embedding layer (8 to 16 dimensions) in a neural net, or native categorical handling in CatBoost or LightGBM.

## Q: How do you do frequency encoding and target encoding?

**Frequency encoding.** Replace each category with how often it appears (computed on the training set only; unseen categories get 0). It uses no labels, so it cannot leak. Downside: two categories with the same count get the same value.

**Target encoding.** Replace each category with the mean of the target for it (for example, fraud rate per merchant). The naive version leaks: a merchant with 2 rows, both fraud, gets 1.0, built from its own labels. Two fixes:

1. **Smoothing:** blend the category mean with the global mean. With $n$ the number of rows in the category and $m$ the smoothing strength,
    $$\text{encoded}=\frac{n\cdot\text{category mean}+m\cdot\text{global mean}}{n+m}.$$
    Rare categories lean toward the global mean.
2. **Out-of-fold encoding:** for each training row, compute the encoding from the other cross-validation folds only. For the test set, fit on the full training set.

scikit-learn 1.3+ has `TargetEncoder`, which does smoothing and internal cross-fitting in `fit_transform`.

!!! tip "Rule of thumb"
    One-hot for fewer than about 15 levels. For more levels, use native handling, or target or frequency encoding with proper cross-validation. You can use both frequency and target encoding as separate features.
