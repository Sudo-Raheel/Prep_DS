# Anomaly detection

## Mock Q9. Isolation forest

*Score 3/5, then re-explained.*

- **Unsupervised.** Each isolation tree picks a **random feature and a random cut point** between that feature's minimum and maximum, and keeps cutting until every point is alone in its leaf. No labels, no Gini, no information gain.
- **Idea.** Anomalies are **few and different**, so random cuts isolate them in few splits. Points in the crowd need many cuts. Like 20 questions with random questions: the odd one out is guessed quickly.
- **Tiny example.** Points 1 to 10 and one odd point, 50. A random first cut lands between 10 and 50 with probability $(50-10)/49\approx82\%$, which isolates 50 immediately. A normal point like 5 typically needs about 4 to 5 cuts.
- Each tree is built on a small random **subsample** (typically 256 points), which is fast and reduces masking (anomalies hiding each other). Averaging the depth over many trees removes the luck of any one tree.
- **Anomaly score:**

    $$s(x)=2^{-\bar h(x)/c(n)}$$

    where $h(x)$ is the number of cuts to isolate $x$ (averaged over trees as $\bar h$), $n$ is the subsample size, and $c(n)$ is the average path length for $n$ points (grows roughly like $\ln n$), a normalizer so scores are comparable. $s$ near 1 means anomaly; around 0.5 means no clear distinction; well below 0.5 means normal.

**Weaknesses**

- High dimensions: random cuts on irrelevant features waste splits; anomalies may differ in only a few features.
- Axis-parallel cuts miss anomalies hidden in feature combinations (extended isolation forest uses random slanted cuts).
- **Coordinated bots form dense clusters, so they are not "few" and are not isolated quickly.**
- Weak at local anomalies next to dense clusters.
- The score is not a calibrated probability.

**Assumptions and inductive bias.** Assumes anomalies are rare and differ in feature values. Biases toward detecting global, easily separable outliers.

## Mock Q10. Autoencoder anomaly detection

*Score 4/5.*

- An **autoencoder** is one network with two parts trained together: an encoder (squeezes the input to a narrow latent layer, the bottleneck) and a decoder (reconstructs the input). It is trained to minimize the **reconstruction error**: the squared difference between input and reconstruction, summed over features (mean squared error).
- It learns the dominant (normal) patterns, so normal points reconstruct well and anomalies reconstruct poorly. The reconstruction error is the anomaly score. (Be careful with wording: the anomalies, your positives, are the poorly reconstructed ones.)
- Tune the threshold on an audited labeled sample using the precision-recall curve (for example recall at a fixed precision), not only F1. Scale features first, since high-variance features dominate the squared error.

### Contamination

If training data contains bots, the autoencoder can learn to reconstruct them too, especially when they are frequent or form dense clusters, so the error gap shrinks. Fixes: remove likely bots first (rules, known labels, repeated rounds of dropping the highest-error points), robust loss, limited capacity, early stopping.

### Bottleneck size

- Too wide, and the network nearly copies its input, reconstructing anomalies too (the signal disappears).
- Too narrow, and normal points also have high error (many false alarms).
- Right size: large enough for normal patterns, too small for rare ones.
- A linear autoencoder with squared error learns the same subspace as PCA (principal component analysis).

**How to choose the latent size (it is a hyperparameter):**

1. Do not pick by reconstruction error on held-out normal data alone, since it always improves as the bottleneck widens.
2. Start from PCA on the normal data: find the number of components that capture about 90 to 95% of the variance (cumulative eigenvalue sum divided by total), and try sizes from half to double that.
3. For each size, train on presumed normal data, score the audited labeled sample, and compare PR-AUC or recall at a fixed precision.
4. Plot the metric against size and take the smallest size near the top of the curve.
5. Check stability across random seeds.

!!! tip "Interview answer"
    "It's a hyperparameter. I'd start from where PCA's explained variance levels off, then tune on a labeled audit sample using PR-AUC or recall at fixed precision, not reconstruction error alone."

**Assumptions and inductive bias.** Assumes normal data lies near a low-dimensional structure the bottleneck can capture and anomalies do not. Biases toward smooth, compressible patterns.
