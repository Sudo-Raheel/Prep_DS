# Gradient boosting for binary classification

Each tree is a regression tree fit to the gradients of the loss. It adds a correction to the logit, and the loss decides the targets, the splits and the leaf values.

For the interview-style walkthrough of XGBoost's split gain and tuning, see also [Gradient boosting (ML breadth)](../ml-breadth/gradient-boosting.md).

## Notation

| Symbol | Meaning |
|---|---|
| $y_i\in\{0,1\}$ | Label of sample $i$ (1 = fraud) |
| $F(x)$ | Model's logit (log-odds); $p=\sigma(F)=1/(1+e^{-F})$ |
| $F_0$ | Starting logit = log-odds of the base rate |
| $p_i$ | Current predicted probability of sample $i$ (from all trees so far) |
| $\ell_i$ | Log loss of sample $i$: $-[y_i\ln p_i+(1-y_i)\ln(1-p_i)]$ |
| $g_i=p_i-y_i$ | Gradient of the loss with respect to the logit |
| $h_i=p_i(1-p_i)$ | Second derivative (Hessian) with respect to the logit |
| $G,\,H$ | Sums of $g_i$ and $h_i$ over the samples in a node |
| $L,\,R$ | Left and right child of a split |
| $w$ | Leaf value: the logit correction a leaf adds |
| $\eta$ | Learning rate (shrinks each tree's correction) |
| $\lambda,\,\gamma$ | L2 penalty on leaf values; penalty per added leaf |
| $n,\,n_1,\,f=n_1/n$ | Samples in a node; frauds among them; the node's actual fraud fraction |

## The model: a sum of logit corrections

After $M$ rounds there are $M$ trees, and a prediction is the starting logit plus one leaf value from each tree:

$$
F(x)=F_0+\eta\,\big[w_1(x)+w_2(x)+\dots+w_M(x)\big],\qquad p(x)=\sigma\big(F(x)\big)
$$

- Each new tree is built from scratch (new splits, new leaf values). Earlier trees are frozen and never changed.
- The memory of the ensemble lives in the **targets**: each tree is fit to gradients computed from the current $p$, which comes from all earlier trees.
- Corrections are added to the **logit**, not to $p$. The logit ranges over all real numbers, so corrections can keep adding up while $\sigma$ keeps $p$ inside $(0,1)$.
- **Example.** A base rate of 10% gives $F_0=-2.2$. A leaf with $w=+1.5$ and $\eta=0.1$ moves a sample to $-2.05$, so $p$ goes from 0.100 to 0.114.
- In PLTE, each learner is itself a 10-round LightGBM; 30 learners give 300 trees, combined by EAP averaging rather than by adding logits.

## One round, step by step

1.  **Gradients.** From the current $p$, compute $g_i=p_i-y_i$ and $h_i=p_i(1-p_i)$ for every sample. They stay fixed while this tree is built. A missed fraud ($y=1$, $p=0.1$) has $g=-0.9$: "raise my logit". A legit sample ($y=0$, $p=0.1$) has $g=+0.1$: "lower it a little".
2.  **Tree.** Grow a regression tree whose splits are chosen by the gain (below). It groups samples whose gradients point the same way.
3.  **Leaf values.** Each leaf gets the Newton step $w=-G/(H+\lambda)$.
4.  **Update.** $F\leftarrow F+\eta\,w$ for every sample in the leaf; $p$ is recomputed and the next round starts from the new, smaller gradients.

## G and H in a node

$G$ is the node's total uncorrected error; $H$ sets how large a correction that error justifies.

- $G=\sum(p_i-y_i)$ = (sum of predicted probabilities) − (number of actual frauds). $G<0$: more frauds than predicted, so raise the logit. $G>0$: fraud over-predicted, so lower it. $G\approx0$: already calibrated, nothing to fix.
- $H=\sum p_i(1-p_i)$ acts as an **effective sample count**: each sample counts by how uncertain the model is about it. For squared error $h=1$, so $H$ is simply $n$.
- Gradients belong to **samples**, not nodes. Each node holds a different set of samples (different labels and different current predictions), so each node has its own $G$ and $H$.

## The gain

The gain is the extra loss removed by giving the two children separate corrections instead of one correction for the parent.

**Derivation.** Adding $w$ to the logit of every sample in a node changes the loss, to second order, by a parabola in $w$. Its minimum gives the leaf value and the loss it removes:

$$
\Delta L(w)=G\,w+\tfrac12(H+\lambda)\,w^2\;\Rightarrow\;w^{*}=-\frac{G}{H+\lambda},\qquad \Delta L(w^{*})=-\frac12\,\frac{G^2}{H+\lambda}
$$

$$
\text{Gain}=\frac12\left[\frac{G_L^2}{H_L+\lambda}+\frac{G_R^2}{H_R+\lambda}-\frac{(G_L+G_R)^2}{H_L+H_R+\lambda}\right]-\gamma
$$

The square makes direction irrelevant: a large error in either direction is worth fixing. Dividing by $H$ turns the gradient into the right step size (gradient over curvature, a Newton step), like the minimum $-b^2/4a$ of a parabola $ax^2+bx$.

**Why $H$ is needed.** $G$ is the slope of the parabola and $H$ its curvature; without $H$ there is no step size and no way to say how much loss a correction removes.

- **$H$ normalizes for node size.** $G$ grows with $n$, so $G^2$ grows like $n^2$ and would always favour big nodes. With squared error ($h=1$, $H=n$): 100 samples with error 0.1 give $G^2=100$, one sample with error 1 gives $G^2=1$, yet each correction removes the same loss, 0.5. $G^2/H$ gives 1 and 1, correctly.
- **$H$ measures sensitivity for log loss.** $h=p(1-p)$ is small for confidently wrong samples, where the loss is nearly linear in the logit and a large step keeps paying off. Same $G=-1$: an uncertain node ($H=2.0$) gets $w=+0.5$ and removes 0.25; a confidently wrong node ($H=0.2$) gets $w=+5.0$ and removes 2.5.
- **First-order boosting** (classic GBM) effectively sets $h=1$: splits by variance reduction of the gradients, leaf values by a separate line search. Second-order (XGBoost, LightGBM) uses the true curvature in both.

**Worked example.** Six samples, all at $p=0.2$: two frauds ($g=-0.8$ each) and four legit ($g=+0.2$ each); every $h=0.16$; $\lambda=0$. Sorted by amount: legit × 4, then fraud × 2.

| Node | Samples | $G$ | $H$ | Score $G^2/H$ |
|---|---|---|---|---|
| Parent | 4 legit + 2 frauds | −0.8 | 0.96 | 0.67 |
| Split A, left | 4 legit | +0.8 | 0.64 | 1.00 |
| Split A, right | 2 frauds | −1.6 | 0.32 | 8.00 |
| Split B, left | 2 legit | +0.4 | 0.32 | 0.50 |
| Split B, right | 2 legit + 2 frauds | −1.2 | 0.64 | 2.25 |

Split A gain $=\tfrac12(1.00+8.00-0.67)=4.17$; split B gain $=\tfrac12(0.50+2.25-0.67)=1.04$. A wins because it puts all the samples pulling the same way together, so their gradients add instead of cancelling. Leaf values for A: $w=-1.25$ (legit) and $+5.0$ (frauds). With $\lambda=1$, A's gain drops to about 1.0, because $\lambda$ shrinks small nodes ($H=0.32$) most.

### Relation to entropy

With every sample at the same $p$, the node score becomes the Pearson chi-square statistic for disagreement between the node's labels and the model:

$$
\frac{G^2}{H}=n\,\frac{(f-p)^2}{p(1-p)}
$$

- A pure node ($f=0$ or $1$) is far from a middling $p$, so it scores high: the same purity that entropy rewards.
- Entropy gain = impurity removed (parent minus children); boosting gain = fixable error gained (children minus parent). Same direction.
- The difference: entropy measures purity from scratch; boosting measures purity **relative to the current prediction**. A pure fraud node already predicted at $p=0.99$ scores almost nothing.

## How a tree is built

The tree grows greedily, top-down, one split at a time, scored by the gain.

1.  Start at the root with all samples (or a row subsample).
2.  For each feature (or a column subsample), sweep candidate thresholds in order, keeping running sums $G_L$ and $H_L$; the right side is the total minus the left. Compute the gain at each threshold and keep the best feature and threshold.
3.  Stop if the best gain $\le0$, the node is at `max_depth`, or a child's $H$ would fall below `min_child_weight`. Otherwise split and recurse on each child.
4.  Each final leaf gets $w=-G/(H+\lambda)$.

**Library details**

- **Histograms:** LightGBM and XGBoost's `hist` mode bucket each feature into about 255 bins and try only bin boundaries, which is much cheaper than sorting raw values at every node.
- **Growth order:** XGBoost grows level by level; LightGBM grows leaf-wise (always the highest-gain leaf next), limited by `num_leaves`.
- **Missing values:** each split tries sending missing values left and right and keeps the direction with the higher gain.

## Where the loss enters

The loss enters through $g$ and $h$ alone, in three places: the targets (the gradients), the split gain, and the leaf values. The tree code never sees the loss directly.

- Swapping log loss for focal loss, GCE or the Robust Focal Loss changes only how $g_i$ and $h_i$ are computed; splits and leaf formulas stay identical. A custom objective in XGBoost or LightGBM is just a function returning `grad` and `hess`.
- **Imbalance:** at 1:50,000, the many legit samples have small $g_i$ but huge counts, so they dominate $G$ unless class weights are added.
- Newton leaf values need $h>0$. Non-convex losses can give negative $h$ for confident mistakes, so clip $h$ or rely on $\lambda$ and `min_child_weight`.

## Traps and their resolution

| Trap | Resolution |
|---|---|
| Trees split by information gain or Gini | Boosting trees are regression trees fit to gradients; the split score is derived from the loss |
| The gain is a sum of gradients | It is built from $G^2/(H+\lambda)$, the loss a node's best correction removes; the gain is children minus parent |
| A pure child should have a small $G$, so a low score | $G$ uses the old prediction $p$ from before this tree. A pure fraud child at $p=0.2$ has $p-f=-0.8$ per sample, a large $G$. $G$ shrinks only after the tree is added and $p$ moves toward $f$ |
| Each tree is trained from nothing | Its structure is new, but its targets depend on all earlier trees through $p$ |
| $w$ is a probability | $w$ is a correction added to the logit; $p=\sigma(F)$ afterwards |
