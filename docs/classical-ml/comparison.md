# 7. Cross-model comparison

A summary table assembled from the points above.

|  | Linear regression | Logistic regression | SVM | Naive Bayes | k-NN | Decision tree |
|------------|------------|------------|------------|------------|------------|------------|
| Type | Discriminative, parametric (regression) | Discriminative, parametric | Discriminative, margin-based | Generative | Non-parametric, lazy | Non-parametric, greedy partitioning |
| Training | Closed form (QR or normal equations) or gradient descent | Iterative (convex), gradient or IRLS | QP / SMO (dual) or SGD (primal) | One pass of counting | None (store data) | Greedy recursive splitting |
| Loss or criterion | Squared error | Cross-entropy | Hinge + $\frac12\lVert w\rVert^2$ | Likelihood $\times$ prior | None (vote or average) | Gini, entropy, or variance reduction |
| Decision boundary | Not a classifier: fits a linear function (a hyperplane) | Linear (kernelizable in principle) | Linear, or nonlinear via kernels | Linear for Gaussian shared variance and Bernoulli; quadratic otherwise | Arbitrary, local | Axis-aligned, piecewise constant |
| Needs feature scaling | Not for plain OLS; yes for regularization and gradient descent | Yes for regularization and optimization | Yes | No (each feature is modeled separately) | Yes, essential | No |
| Probability quality | Not applicable (regression); Gaussian prediction intervals under the assumptions | Well calibrated | Not probabilities (use Platt or isotonic) | Poor (overconfident) | Coarse (neighbor fraction) | Coarse, needs calibration |
| Main risk | Nonlinear structure missed; outliers; multicollinearity inflates coefficient variance | Underfits nonlinear data; separable data blows up $\lVert w\rVert$ without regularization | Wrong $C$ or $\gamma$; slow for huge $n$ | Correlated features double-counted | Curse of dimensionality; slow predictions | High variance (overfits) |
| Key hyperparameters | $\lambda$ (ridge or lasso), choice of features | $\lambda$ (or $C$), penalty type | $C$, kernel, $\gamma$ | Smoothing $\alpha$, variant | $k$, metric, weighting | Depth, leaf size, $\alpha$ for pruning, criterion |
| Interpretability | High (coefficients) | High (weights, odds ratios) | Moderate (support vectors) | High (per-feature log ratios) | Low-moderate (example based) | High (rules) |
| Scales to large $n$ | Very well | Very well | Poorly with kernels; well with linear SVM | Very well | Poorly at prediction time | Well |

## Assumptions and inductive bias at a glance

|  | Key assumption | Boundary it prefers | Bias-variance tendency | Typical failure |
|---------------|---------------|---------------|---------------|---------------|
| Linear regression | Conditional mean linear in the features, errors uncorrelated with constant variance | Linear (a hyperplane fit) | Higher bias, lower variance | Nonlinear structure, outliers, collinear features |
| Logistic regression | Log-odds linear in the features | Linear | Higher bias, lower variance | Nonlinear structure is missed |
| SVM (linear) | Separable by a hyperplane, up to the margin slack | Linear, maximum margin | Higher bias, lower variance | Overlap with a poorly set $C$ |
| SVM (RBF) | Nearby points share labels, scale set by $\gamma$ | Smooth, local | Tunable through $C$ and $\gamma$ | Large $\gamma$ and $C$ overfit |
| Naive Bayes | Features independent given the class | Linear or quadratic, from additive evidence | Highest bias, lowest variance | Correlated features, overconfident probabilities |
| k-NN | Close points have similar labels under the metric | Arbitrary, local | Low bias and high variance at small $k$ | Wrong scaling, high dimension |
| Decision tree | Label piecewise constant on axis-aligned boxes | Axis-aligned boxes | Low bias and high variance when deep | Diagonal boundaries, XOR, overfitting |

*End of notes. Each topic ends with an “Assumptions and inductive bias” section (1.11, 2.10, 3.8, 4.9, 5.9, 6.9). Question sets covered: linear regression (Q1 to Q4), logistic regression (Q1 softmax gradient, Q4 L2 gradient and weight decay), SVM (Q1 to Q4), Naive Bayes (Q1 to Q4), k-NN (Q1 to Q4), decision trees (Q1 to Q4).*
