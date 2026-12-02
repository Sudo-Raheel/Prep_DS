# Mock Q8. Undersampling, oversampling, SMOTE

*Score 4/5.* Failure modes and calibration. SMOTE = Synthetic Minority Over-sampling Technique.

## Random undersampling

Drop negatives at random.

- **Benefit:** faster training.
- **Failure modes:** seed variance (check with the coefficient of variation, the standard deviation divided by the mean of the metric across seeds), and random dropping can remove the rare hard negatives near the decision boundary.
- Easy negatives do **not** confuse the classifier; they are redundant, so dropping them is fine.

## Random oversampling

Replicate minority examples.

- **Overfitting:** the model can memorize the copies.
- **Leakage:** if you oversample *before* the train/validation split, copies of the same example land in both sets and metrics look inflated. Always split first, then resample the training part only.

## SMOTE

For a minority point, find its nearest minority neighbours and place synthetic points on lines between them.

- If the minority is noisy or in separate clusters, interpolation can create points in majority territory.
- Nearest neighbours are unreliable in high dimensions.
- Categorical IDs cannot be interpolated.
- It amplifies label noise (relevant to noisy bot labels).
- Leakage if done before the split.

## Calibration

Resampling changes the prevalence, so predicted probabilities shift. Rankings (and AUC) are unchanged, but thresholds and billing probabilities need correcting.

If you keep a fraction $\beta$ (beta) of the negatives, with $p_s$ the model output and $p$ the true probability:

$$p=\frac{\beta\,p_s}{1-p_s+\beta\,p_s}.$$

This comes from the odds: undersampling multiplies the odds of "positive" by $1/\beta$, so true odds $=\beta\times$ sampled odds.

**Example.** Keep 10% of negatives ($\beta=0.1$), the model says $p_s=0.5$. The true probability is

$$p=\frac{0.1\times0.5}{1-0.5+0.05}\approx9\%.$$

Class weighting shifts calibration similarly. For how weighting and oversampling differ in gradient noise, see [Adam vs SGD](adam-vs-sgd.md#class-weighting-vs-oversampling-the-gradient-question).
