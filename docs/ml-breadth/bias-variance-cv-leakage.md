# Bias-variance, cross-validation, leakage

## Q12. Bias-variance trade-off

Symbols: $x$ is an input; $f(x)$ the true function; $\varepsilon$ (epsilon) random label noise with mean 0 and variance $\sigma^2$ (sigma squared), so $y=f(x)+\varepsilon$; $\hat f(x)$ the model's prediction (it changes with the training set); $\bar f(x)=\mathbb E[\hat f(x)]$ the prediction averaged over many possible training sets.

$$\mathbb E\big[(y-\hat f(x))^2\big]=\underbrace{(\bar f(x)-f(x))^2}_{\text{bias}^2}+\underbrace{\mathbb E\big[(\hat f(x)-\bar f(x))^2\big]}_{\text{variance}}+\sigma^2.$$

- **Bias$^2$:** how far the average prediction is from the truth. Comes from restrictive assumptions (a linear model on a curve). More data does not fix it.
- **Variance:** how much the prediction changes between training sets. High when the model is flexible and fits noise.
- **$\sigma^2$:** irreducible noise.
- **Derivation.** Write $y-\hat f=(f-\bar f)+(\bar f-\hat f)+\varepsilon$ and square it. Cross terms vanish because $\mathbb E[\bar f-\hat f]=0$ and $\varepsilon$ has mean 0 and is independent of the model.
- **Trade-off.** A more flexible model has lower bias and higher variance. Regularization accepts a little more bias to buy a larger drop in variance. The decomposition is clean for squared error; less so for classification losses.
- **Learning curves.** High bias: both curves sit high and close together (more data does not help). High variance: a large gap that shrinks as you add data.
- **Doubling the training data:** bias unchanged, noise unchanged, variance falls (for many estimators roughly like $1/n$).

See also [Fundamentals](fundamentals.md#mock-q1-underfitting-vs-overfitting) for under/overfitting and the [Overfitting](../deep-learning/overfitting.md) chapter.

## Q13. Cross-validation

- **k-fold.** Split the training data into $k$ parts; train on $k-1$ and validate on the held-out part; rotate so every point is validated once; average the $k$ scores. It estimates generalization and compares hyperparameters with less variance than one split. $k=5$ or $10$ is typical (a small $k$ trains on less data and is a bit pessimistic; a large $k$ costs more).
- **Stratified.** Each fold keeps the class prevalence.
- **Grouped.** All rows of one group (device, user, advertiser) stay in the same fold, otherwise correlated rows leak across folds.
- **Time-based (forward chaining).** Train on earlier periods and validate on a later one (expanding or sliding window). Add a **gap** because labels arrive late. A random split on time-ordered data puts the future in training and hides drift, so the score is too optimistic for production.
- After choosing hyperparameters, retrain on all training data and report the final number on a separate untouched test set.

## Q14. Data leakage

Leakage is information in training or evaluation that you will not have at prediction time. Test every feature with: "Would I know this value at the moment I must score the event?"

1. **Target leakage:** a feature that contains or is derived from the label or the outcome (for example "advertiser later disputed this click", or a daily total that includes events after the click).
2. **Train-test contamination:** preprocessing fitted on all data (scaler, imputer, PCA, feature selection), target encoding without cross-fitting, tuning on the test set.
3. **Duplicates and correlated rows across folds:** the same device or campaign in both sets; oversampling before the split.
4. **Label-derived features (circularity):** features built from the same signals used to create the labels (the model re-learns the rules).
5. **Temporal leakage:** future information, such as rolling features that include later events.

- **Detect:** a suspiciously high metric, one dominant feature, a large offline-online gap, a big drop under a time-based split.
- **Prevent:** define prediction time and build features point-in-time; split first; use pipelines; grouped and time splits; dedupe; allow for label delay.
- **Example:** "number of clicks from this device in the NEXT 24 hours" leaks (bots click in bursts). Use the 24 hours BEFORE the event.
