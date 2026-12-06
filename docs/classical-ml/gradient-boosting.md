# Gradient boosting for binary classification

A boosting tree routes a point to a leaf like any decision tree, but its leaf holds a correction to the log-odds, not a probability.

For the interview-style walkthrough of XGBoost's split gain and tuning, see also [Gradient boosting (ML breadth)](../ml-breadth/gradient-boosting.md).

## A decision tree, in short

- A point starts at the root. Each inner node asks one threshold question ("amount > ₹50,000?") and sends it left or right, until it lands in exactly one leaf.
- Inner nodes only route. The leaf is where the answer is stored, and the tree's output is that stored value.
- In a plain classification tree the leaf stores the fraud fraction of the training samples that landed there, computed once during training. A leaf with 6 frauds and 2 legit outputs $P(\text{fraud})=0.75$ for every new point that lands in it.

## Gradient boosting, round 1: what one tree outputs

- The point goes down the tree exactly as above and lands in a leaf.
- The leaf gives a number $w$, a correction to the log-odds, **not a probability**. It can be negative or larger than 1.
- Everyone starts from the same $F_0$ = log-odds of the base rate. The output is $p=\sigma(F_0+\eta\,w)$, with $\eta$ the learning rate and $\sigma$ the sigmoid.
- **Example.** A base rate of 20% gives $F_0=-1.39$. A fraud-heavy leaf with $w=+3.4$ and $\eta=0.1$ gives $F=-1.05$, so $p\approx0.26$.
- Each leaf has its own $w$, because each holds different training samples: a fraud-heavy leaf gets a positive $w$, a legit-heavy leaf a negative $w$, a leaf matching the base rate $w\approx0$.
- One boosting tree only nudges the base rate per leaf. Sharp probabilities come from adding many such nudges over the rounds.

## Role of g: put same-direction gradients together

- Before building the tree, every training sample gets $g=p-y$: how wrong the current model is, and in which direction. The tree only ever sees $g$ and $h$, never the loss itself.
- Round 1: $p$ is the base rate for everyone, but $y$ is 0 or 1, so $g$ takes two values. At $p=0.2$, every fraud has $g=-0.8$ ("raise my logit") and every legit sample has $g=+0.2$ ("lower it a little").
- A node sums them: $G=\sum g$. Mixed nodes cancel (the $-0.8$s and $+0.2$s add to something small), so one correction fixes little.
- A good split puts the $-0.8$s on one side and the $+0.2$s on the other. Their gradients no longer cancel, $|G|$ grows on each side, and $G^2$ grows faster still. That is what the split search rewards.

!!! tip "Key idea: gradients cancel in impure nodes and add up in pure ones"

    - **Impure node** (frauds and legit mixed): the $-0.8$s and $+0.2$s pull the logit in opposite directions, so $G=\sum g$ is small. One correction for the whole node fixes little; $G^2/H$ is low.
    - **Pure node** (only frauds, or only legit): every $g$ points the same way, so they add up and $|G|$ is large. One correction fixes all of them; $G^2/H$ is high.
    - A split is good when it turns one impure node into two purer children, so the gradients stop cancelling. Example: the parent (4 legit + 2 frauds) has $G=-0.8$ and score 0.67; the pure fraud child alone has $G=-1.6$ and score 8.0.

## Role of h: how easy each point is to move

- $h=p(1-p)$ is how much the probability moves when you nudge the logit. The sigmoid is steepest at $p=0.5$ and flat near 0 or 1.
- Same nudge of $+0.5$ to the logit: from $p=0.50$ it moves $p$ by 0.12; from $p=0.02$ it moves $p$ by only 0.013, ten times less.
- Round 1: everyone has the same $p$, so the same $h$ (0.16 at $p=0.2$). $H=\sum h$ is then just $0.16\times$ the number of samples, a count. Dividing $G^2$ by $H$ stops big nodes winning just for being big, since $G$ grows with the number of samples.
- Later rounds: $h$ differs per sample. A leaf of confidently wrong points has small $H$, so it gets a big step: their probabilities barely move per unit of logit, so they need a bigger push. A leaf of uncertain points ($p\approx0.5$) needs only a small push.
- In one line: **$G$ is how much error there is; $H$ is how many points there are, weighted by how easy each is to move.**

## Leaf value w and the loss it removes

Adding $w$ to the logit of every sample in a leaf changes the loss, to second order, by a parabola: $G$ is its slope and $H$ its curvature.

$$
\Delta L(w)=G\,w+\tfrac12 H\,w^2
$$

- Minimize it: $d\,\Delta L/dw=G+H\,w=0$, so $\boxed{w^{*}=-G/H}$. This is what each tree optimizes per leaf, in closed form. (The paper calls $w$ the leaf "weight"; it is really the leaf's logit correction.)
- Plug $w^{*}$ back in: $\Delta L=G(-G/H)+\tfrac12H(G/H)^2=-G^2/H+\tfrac12G^2/H=\boxed{-G^2/(2H)}$. So the leaf removes $G^2/(2H)$ of loss: the linear term gains $G^2/H$ and the curvature takes back half. Same as the minimum $-b^2/4a$ of any parabola $ax^2+bx$.
- **Check:** $G=-1.6$, $H=0.32$ gives $w^{*}=5.0$ and $\Delta L=-8.0+4.0=-4.0=-\tfrac12(2.56/0.32)$.
- With regularization, $H$ becomes $H+\lambda$ everywhere: $w^{*}=-G/(H+\lambda)$.

## The gain

The gain is the extra loss removed by giving the two children separate corrections instead of one correction for the parent.

$$
\text{Gain}=\frac12\left[\frac{G_L^2}{H_L+\lambda}+\frac{G_R^2}{H_R+\lambda}-\frac{(G_L+G_R)^2}{H_L+H_R+\lambda}\right]-\gamma
$$

While scoring a split, each child is treated as if it were a leaf: its best $w^{*}$ and the loss it would remove are computed hypothetically. Nothing is applied until the tree is finished.

**Worked example.** Six samples, all at $p=0.2$: two frauds ($g=-0.8$) and four legit ($g=+0.2$); every $h=0.16$; $\lambda=0$. Sorted by amount: legit × 4, then fraud × 2.

| Node | Samples | $G$ | $H$ | Score $G^2/H$ |
|---|---|---|---|---|
| Parent | 4 legit + 2 frauds | −0.8 | 0.96 | 0.67 |
| Split A, left | 4 legit | +0.8 | 0.64 | 1.00 |
| Split A, right | 2 frauds | −1.6 | 0.32 | 8.00 |
| Split B, left | 2 legit | +0.4 | 0.32 | 0.50 |
| Split B, right | 2 legit + 2 frauds | −1.2 | 0.64 | 2.25 |

Split A gain $=\tfrac12(1.00+8.00-0.67)=\mathbf{4.17}$; split B gain $=\mathbf{1.04}$. A wins because its right child holds only frauds, so their gradients add instead of cancelling. With $\lambda=1$, A's gain drops to about 1.0: $\lambda$ shrinks small nodes most.

**Link to entropy.** With every sample at the same $p$, a node's score is a chi-square statistic for how much its labels disagree with the model ($f$ = the node's actual fraud fraction):

$$
\frac{G^2}{H}=n\,\frac{(f-p)^2}{p(1-p)}
$$

- A pure node ($f=0$ or $1$) is far from $p$, so it scores high: the same purity entropy rewards.
- Entropy measures purity from scratch; boosting measures purity **relative to the current prediction**. A pure fraud node already predicted at $p=0.99$ scores almost nothing.

## How a tree is built

1.  Compute $g$ and $h$ for every training sample from the current model. They stay fixed while this tree is built.
2.  Put every sample in the root. At this moment the whole tree is one leaf.
3.  For each feature, sort the samples and try every cut: sum $g$ and $h$ on the left ($G_L$, $H_L$), the rest go right, compute the gain. Keep the best cut over all features.
4.  Stop if the best gain $\le0$, `max_depth` is reached, or a child's $H$ would fall below `min_child_weight`. Otherwise split: the node becomes an inner node and its two children become the new leaves. Recurse.
5.  Nodes never split stay leaves; each gets $w=-G/(H+\lambda)$ from its own training samples.
6.  Add the tree: every training sample's logit changes by $\eta\,w$ of its leaf; recompute $g$ and $h$ for the next round.

**Library details:** LightGBM and XGBoost's `hist` mode try only about 255 bin boundaries per feature instead of every value; XGBoost grows level by level, LightGBM leaf-wise (highest-gain leaf next); missing values go to whichever side gives the higher gain.

## Many rounds: corrections and spikes

After $M$ rounds the model is the base logit plus one leaf value per tree:

$$
F(x)=F_0+\eta\,\big[w_1(x)+w_2(x)+\dots+w_M(x)\big],\qquad p=\sigma(F)
$$

- Each new tree is built from scratch; earlier trees are frozen. The memory of the ensemble lives in the targets: $g$ and $h$ come from $p$, which comes from all earlier trees. After 10 rounds there are 10 trees.
- Corrections usually shrink as the model gets close and gradients get small, but not always. One correction can even exceed the logit it corrects and flip its sign; $F$ is just a running sum.
- Spikes come from tiny-$H$ leaves (a few confident points give a huge $-G/H$), from noisy labels that later trees start memorizing, and from a newly found subgroup.
- Noise and imbalance together are the worst case: few frauds make small leaves (small $H$), and mislabelled points have large $g$ but tiny $h$. A few mislabels in a small leaf give a big spike that memorizes noise.
- **Guards:** $\eta$ shrinks every step; $\lambda$ adds to $H$; `min_child_weight` forbids low-$H$ leaves; `max_delta_step` caps $|w|$ (recommended for imbalanced logistic problems); early stopping; noise-robust losses such as GCE shrink the push from those points.

## Where the loss enters

- Only through $g$ and $h$, in three places: the targets, the split gain and the leaf values.
- Swapping log loss for focal, GCE or the Robust Focal Loss changes only how $g$ and $h$ are computed; the tree code stays the same. A custom XGBoost or LightGBM objective is just a function returning `grad` and `hess`.
- At 1:50,000 imbalance the many legit samples have small $g$ but huge counts, so they dominate $G$ unless class weights are added.
- Newton leaf values need $h>0$. Non-convex losses can give negative $h$ for confident mistakes: clip $h$, or rely on $\lambda$ and `min_child_weight`.

## Traps and how they resolved

| Trap | Resolution |
|---|---|
| Trees split by information gain or Gini | Boosting trees are regression trees fit to gradients; the split score comes from the loss |
| The gain is a sum of gradients | It is built from $G^2/(H+\lambda)$, the loss a node's best correction removes; gain = children minus parent |
| A pure child should have a small $G$, so a low score | $G$ uses the old $p$ from before this tree. A pure fraud child at $p=0.2$ has $p-f=-0.8$ per sample, a large $G$. $G$ shrinks only after the tree is added |
| The split itself changes the logits | Only final leaves apply a correction; during building, children's $w^{*}$ are computed hypothetically to score the split |
| At $p$ near 0 a nudge moves $p$ a lot | The sigmoid is steepest at $p=0.5$ and flat near 0 and 1, so $h=p(1-p)$ is small there |
| One boosting tree outputs a probability like a plain tree | It outputs a log-odds correction; $p=\sigma(F_0+\eta\,w)$ |

## Notation

| Symbol | Meaning |
|---|---|
| $y\in\{0,1\}$ | Label (1 = fraud) |
| $F,\ F_0$ | Logit (log-odds); starting logit = log-odds of the base rate |
| $p=\sigma(F)$ | Predicted probability, $\sigma$ the sigmoid |
| $g=p-y$ | Gradient of log loss with respect to the logit |
| $h=p(1-p)$ | Second derivative (Hessian) with respect to the logit |
| $G,\ H$ | Sums of $g$ and $h$ over the samples in a node |
| $L,\ R$ | Left and right child of a split |
| $w$ | Leaf value: the logit correction a leaf adds |
| $\eta$ | Learning rate |
| $\lambda,\ \gamma$ | L2 penalty on leaf values; penalty per leaf |
| $n,\ f$ | Samples in a node; its actual fraud fraction |
