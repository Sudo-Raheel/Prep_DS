# Decision trees and random forests

## Q17. Decision trees

**Split criteria.** Entropy $H=-\sum p_i\log_2p_i$; Gini $=1-\sum p_i^2$. With 3 of class 0 and 7 of class 1: Gini $=1-(0.09+0.49)=0.42$; entropy $\approx0.88$. A 50/50 node: Gini 0.5, entropy 1; a pure node: 0. **Information gain** is the parent entropy minus the weighted average of the children's entropies (weights = share of the parent's points). Regression trees use variance (squared error) reduction. More in [Decision trees](../classical-ml/decision-trees.md).

- **Greedy.** At each node try every feature and every candidate threshold (midpoints of sorted values), take the best, never backtrack.
- **Categorical values.** Encode, or split the categories into two subsets (for binary targets, sort categories by target mean). High-cardinality features can look good by chance.
- **Missing values.** Impute, add an indicator, send to the side with the better gain (a learned default direction), or use surrogate splits.
- **Pruning.** Pre-pruning (maximum depth, minimum samples per leaf, minimum gain). Post-pruning by cost-complexity: minimize $R(T)+\alpha|T|$ ($R$ = training error, $|T|$ = number of leaves, $\alpha$ chosen by cross-validation).
- **Instability.** A small data change can change the top split and then everything below, so a single tree has high variance (fixed by bagging and boosting). The boundaries are axis-aligned and step-shaped, and trees cannot extrapolate.
- **Information-gain bias toward many distinct values.** An ID-like feature isolates every row into a pure leaf, giving maximum gain but no generalization. Fixes: gain ratio (gain divided by the entropy of the partition sizes), binary splits only, minimum samples per leaf, grouping rare categories, dropping ID-like features, pruning.

**Assumptions and inductive bias.** A piecewise-constant function on axis-aligned regions; a bias toward interactions of a few features at a time.

## Q18. Random forest

- **Bagging (bootstrap aggregating).** Each tree trains on a bootstrap sample ($n$ rows drawn with replacement from $n$). About **63.2%** of distinct rows appear in each sample (the chance a row is missed is $(1-1/n)^n\to e^{-1}\approx0.368$), so about 37% are out-of-bag for that tree. That is per tree; across the forest nearly every row appears in some trees. The default sample size is $n$.
- **Feature subsampling at every split** (for example $\sqrt d$ of $d$ features) is what makes it a random forest and decorrelates the trees.
- **Out-of-bag error.** Predict each row using only the trees that did not see it and average; a nearly free validation estimate.

### Variance of the average

With $M$ trees each of variance $\sigma^2$ and average pairwise correlation $\rho$ (rho),

$$\text{Var}(\text{average})=\rho\,\sigma^2+\frac{1-\rho}{M}\,\sigma^2.$$

Derivation: $\dfrac1{M^2}\big[M\sigma^2+M(M-1)\rho\sigma^2\big]$. More trees cannot go below $\rho\sigma^2$, so correlation is the floor; bootstrap and feature subsampling lower $\rho$. Averaging does not reduce bias, which is why the trees are deep.

### Feature importance

- **Mean decrease in impurity:** the weighted impurity decrease summed over a feature's splits, averaged over trees, normalized. Biases: it favours high-cardinality and continuous features, it is computed on training data, correlated features split the credit, and it has no direction.
- **Permutation importance** (shuffle a feature on held-out or out-of-bag data and measure the score drop) is better but still affected by correlated features.

**Assumptions and inductive bias.** Same as trees, with averaging for smoothness. It reduces variance, not bias.
