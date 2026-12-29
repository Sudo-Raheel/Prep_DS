# Model evaluation: interview Q&A

Short questions and answers on validation, metrics, leakage and data drift. Drift is covered in depth on the Data drift page.

Click a question to reveal the answer. Try answering aloud first.


## Splitting and validation

??? question "Q1. Why split data into train, validation and test sets?"

    Training fits the parameters; validation is used to choose hyperparameters and models; the test set is touched once at the end to estimate performance on unseen data. If you tune on the test set, its estimate becomes optimistic.

??? question "Q2. What is k-fold cross-validation and when do you use it?"

    Split the data into $k$ folds; train on $k-1$ and validate on the held-out one, rotating $k$ times, then average. It gives a more stable estimate on small datasets at $k$ times the training cost. Stratify folds for imbalanced classes.

??? question "Q3. When is a random split wrong?"

    For time-ordered data (a random split lets the model train on the future), grouped data (several rows per user or device leak across folds), and anything with duplicates. Use time-based or group-based splits that mirror how the model will be used.

??? question "Q4. What is data leakage? Give examples."

    Information in training that would not be available at prediction time, making validation scores unrealistically good. Examples: a feature computed with future data, scaling or imputation fitted on the full dataset before splitting, target encoding without out-of-fold computation, rows from the same entity on both sides of a split, a label-derived field.

??? question "Q5. Your validation score is great but production is poor. What do you check?"

    Leakage first (features available only after the event, preprocessing fitted on all data, group overlap). Then train-serving skew (different feature code online), distribution shift between validation and production, label differences, and a validation set that is not representative of the live traffic.

??? question "Q6. How do you choose a validation scheme for fraud?"

    Split by time, with a gap for label maturity (labels arrive late), and keep users or devices on one side only. Evaluate on a recent window and on the metrics the business uses, such as precision at a fixed review volume.

??? question "Q7. Why must preprocessing be fitted inside each training fold?"

    Fitting a scaler, imputer, encoder or PCA on all data lets validation information shape the transform, which leaks. Fit on the training part only and apply to the rest, ideally in a pipeline.

??? question "Q8. What is the bias-variance picture for model selection?"

    As complexity grows, training error keeps falling while validation error is U-shaped. Choose the complexity at the validation minimum; high bias means both errors are high, high variance means a large gap between them.


## Metrics

??? question "Q9. How do you choose a metric?"

    Start from the decision and its costs. Rank-based metrics (AUC) judge scores independent of thresholds; threshold metrics (precision, recall) judge the operating point; probability metrics (log loss, Brier) judge calibration; business metrics (cost saved, fraud caught per review) judge value. Report more than one.

??? question "Q10. MAE, RMSE or $R^2$ for regression?"

    MAE is in the target's units and robust to outliers; RMSE penalises large errors more; $R^2$ is the fraction of variance explained relative to predicting the mean, useful for comparing models on the same data. MAPE is scale-free but breaks near zero actuals.

??? question "Q11. What do log loss and the Brier score measure?"

    The quality of predicted probabilities: log loss is the average negative log-probability of the true label (punishes confident errors heavily), and Brier is the mean squared difference between probability and outcome. Both reward calibration and sharpness, not just ranking.

??? question "Q12. What does a reliability (calibration) curve show?"

    Binned predicted probability against the observed positive rate. A well-calibrated model lies on the diagonal. Above the diagonal means under-confident, below means over-confident.

??? question "Q13. How do you evaluate a ranking or retrieval model?"

    Precision@k and recall@k for a fixed review capacity, mean average precision, and NDCG@k when relevance is graded and position matters (it discounts gains by rank). Evaluate per query and average.

??? question "Q14. Why report a confidence interval around a metric?"

    A single number from one test set has sampling error, especially for rare events. Bootstrap the test set (resampling users or groups if rows are not independent) to see whether two models really differ.

??? question "Q15. Offline metrics improved but the online A/B test is flat. Why?"

    The offline metric may not track the business outcome, the test set may not match live traffic, offline data may suffer from selection bias (only reviewed cases are labelled), there may be feedback loops, or the effect is smaller than the test can detect. Trust the randomised test.


## Drift: concepts

??? question "Q16. What is data drift and what are its types?"

    A change between training and serving conditions. Covariate drift: $P(x)$ changes. Label (prior) drift: $P(y)$ changes. Concept drift: $P(y\mid x)$ changes, so the same inputs now mean something different. They need different detection and responses.

??? question "Q17. Why is fraud especially prone to drift?"

    Adversaries adapt to the model, attack patterns change quickly and seasonally, new products and geographies appear, and the training set is shaped by past decisions (blocked transactions never get a label). Drift is expected, so monitoring and retraining are part of the design.

??? question "Q18. Which drift can you detect without labels?"

    Input drift (feature distributions) and output drift (score distribution, flag rate). Concept drift only shows in performance once labels arrive, though a stable input and score distribution with falling precision points at it.

??? question "Q19. Features look stable but precision dropped. What happened?"

    Likely concept drift: the relationship between features and fraud changed (attackers mimic normal values), or labels or the review process changed. Check score distribution, per-segment precision, label delay and whether the ground truth definition moved.

??? question "Q20. How do you monitor a model when labels arrive weeks late?"

    Track input and score distributions and the flag rate in real time, and compute performance on matured cohorts as labels land. Use proxy signals (chargeback rate trends, analyst override rates) and compare against a held-out audit sample if you have one.


## Drift: tools

??? question "Q21. What is the Population Stability Index and how is it read?"

    $\mathrm{PSI}=\sum_i(a_i-e_i)\ln\dfrac{a_i}{e_i}$ over bins, with expected (training) share $e_i$ and actual share $a_i$. Common rules of thumb: below 0.1 stable, 0.1 to 0.25 investigate, above 0.25 significant shift. It is symmetric and depends on the binning.

??? question "Q22. KL divergence versus Jensen-Shannon divergence?"

    KL is asymmetric and infinite if one distribution has zero mass where the other does not. JS averages the KL of each distribution to their midpoint, so it is symmetric, always finite and bounded (by $\ln2$ in nats).

??? question "Q23. When use the Kolmogorov-Smirnov test, and what is its weakness?"

    For continuous features: it compares two empirical CDFs and reports the largest vertical gap. With very large samples it flags tiny, irrelevant shifts, so look at the statistic's size, not only the p-value. It is for one-dimensional data.

??? question "Q24. How do you test for drift in a categorical feature?"

    A chi-square test comparing category counts between reference and current data, or PSI over categories. Merge rare categories first and watch for new unseen categories.

??? question "Q25. What is adversarial validation?"

    Train a classifier to tell training rows from current rows. If it reaches an AUC well above 0.5, the distributions differ, and the feature importances show which features moved. It captures multivariate shifts that per-feature tests miss.

??? question "Q26. You monitor 500 features and a few flag every day. What do you do?"

    Expect false alarms: with 500 tests at 5%, about 25 fire by chance. Use effect-size thresholds (PSI), correct for multiple testing, prioritise by feature importance, and prefer a model-level signal (score drift, adversarial AUC) as the main alarm.

??? question "Q27. How do you decide whether drift is real or an artefact?"

    Check pipeline changes (schema, upstream bug, logging change), missing-value rates, seasonality (compare the same period last year), a single segment or source driving it, and whether it moves the model's output. Only drift that hurts the score distribution or performance needs action.

??? question "Q28. How often should you retrain?"

    Based on measured drift and decay, not a fixed calendar: set a schedule (for example weekly) as a baseline and trigger earlier on drift or performance alarms. Use recent, matured data, and keep a champion-challenger comparison before promoting a new model.

??? question "Q29. How do fraudsters contaminate your training data?"

    Blocked transactions never get a true label (selection bias), attackers probe the model and adapt, and attacks may be seeded to look benign. Keep a small random audit sample, use delayed labels carefully, and treat feedback loops as a design issue.

??? question "Q30. What can you build in to make a model more robust to drift?"

    Features that are stable and hard to game, recent-window training with decay weights, periodic retraining, an ensemble or a fallback rule layer, monitoring with alerts and rollback, and a way to collect unbiased labels (audit sample).
