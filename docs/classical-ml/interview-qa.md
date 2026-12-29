# Classical ML: interview Q&A

Short questions and answers on linear regression, logistic regression, SVMs, naive Bayes, k-NN, decision trees, ensembles and how to choose between them.

Click a question to reveal the answer. Try answering aloud first.


## Linear regression

??? question "Q1. State the assumptions of linear regression and which ones matter for what."

    Linearity in the parameters, independent errors, constant error variance (homoscedasticity), no perfect multicollinearity, and for exact small-sample inference, normally distributed errors. Unbiased coefficients need linearity and errors uncorrelated with the features; correct standard errors and p-values additionally need independent, constant-variance errors.

??? question "Q2. Derive the OLS solution."

    Minimise $\lVert y-Xw\rVert^2$. Setting the gradient $-2X^\top(y-Xw)$ to zero gives the normal equations $X^\top X\,w=X^\top y$, so $\hat w=(X^\top X)^{-1}X^\top y$ when $X^\top X$ is invertible.

??? question "Q3. What is the geometric view of OLS?"

    $X\hat w$ is the orthogonal projection of $y$ onto the column space of $X$, so the residual is perpendicular to every feature column. This is why residuals sum to zero when there is an intercept.

??? question "Q4. Why is OLS equal to maximum likelihood?"

    If $y=Xw+\varepsilon$ with Gaussian noise of constant variance, the log-likelihood is a constant minus $\frac{1}{2\sigma^2}\sum(y_i-x_i^\top w)^2$, so maximising it means minimising the squared error.

??? question "Q5. What goes wrong with highly correlated features?"

    $X^\top X$ is nearly singular, so the coefficients become unstable with huge variances: small data changes flip signs, although predictions stay fine. Detect it with the variance inflation factor or the condition number; fix it with ridge, dropping or combining features.

??? question "Q6. Ridge versus lasso: what does each do and why does lasso give zeros?"

    Ridge adds $\lambda\lVert w\rVert_2^2$: it shrinks all weights smoothly and has a closed form. Lasso adds $\lambda\lVert w\rVert_1$: the L1 ball has corners on the axes, so the optimum often lands where some weights are exactly zero (feature selection). Elastic net mixes both and handles correlated groups better than lasso.

??? question "Q7. What is the Bayesian reading of ridge and lasso?"

    MAP estimation with a prior on the weights: a Gaussian prior gives ridge (L2) and a Laplace prior gives lasso (L1). The penalty strength is the ratio of noise variance to prior variance.

??? question "Q8. Should the intercept be regularised, and should features be scaled?"

    The intercept is not penalised, otherwise predictions would depend on where the target is centred. Features must be standardised before ridge or lasso, since the penalty depends on the scale of each coefficient.

??? question "Q9. How do you read $R^2$, and what are its limits?"

    $R^2=1-\mathrm{SS}_{res}/\mathrm{SS}_{tot}$: the share of variance explained relative to predicting the mean. It never decreases when you add features, so use adjusted $R^2$ or held-out error. It says nothing about causality or whether the model form is right.

??? question "Q10. How do you check a linear model is appropriate?"

    Plot residuals against fitted values (look for curves or funnels), a Q-Q plot of residuals, and residuals against each feature. Curvature suggests non-linear terms, a funnel suggests heteroscedasticity (transform the target or use weighted least squares).


## Logistic regression and SVM

??? question "Q11. Why is logistic regression a linear classifier?"

    The decision rule $p>0.5$ is $w^\top x+b>0$, a hyperplane. The sigmoid only turns the score into a probability.

??? question "Q12. What does the margin mean in an SVM, and why maximise it?"

    The margin is the gap between the boundary and the closest points; with $y\,f(x)\ge1$ on the margin it has width $2/\lVert w\rVert$. A wider margin means lower effective capacity and, by the learning-theory argument, better generalisation. Maximising it means minimising $\lVert w\rVert$.

??? question "Q13. What is the hinge loss?"

    $\max(0,\,1-y\,f(x))$. It is zero for points correctly classified beyond the margin, grows linearly inside the margin and for mistakes. Only points on or inside the margin (support vectors) contribute.

??? question "Q14. What does the parameter $C$ do in a soft-margin SVM?"

    It is the inverse of the regularisation strength. Small $C$ allows many margin violations (wide margin, high bias, low variance); large $C$ penalises violations hard (narrow margin, low bias, high variance).

??? question "Q15. Why are only support vectors important?"

    In the dual, $w=\sum_i\alpha_i y_i x_i$ and $\alpha_i=0$ for points strictly outside the margin. Deleting those points and retraining gives the same solution; the model is sparse in the data.

??? question "Q16. What is the kernel trick?"

    The dual and the predictions only use inner products $x_i^\top x_j$. Replace them with a kernel $k(x_i,x_j)=\phi(x_i)^\top\phi(x_j)$ and you get a linear model in a huge (even infinite) feature space without computing $\phi$. A valid kernel has a positive semi-definite Gram matrix.

??? question "Q17. How do $\gamma$ and $C$ interact in an RBF-kernel SVM?"

    Large $\gamma$ makes each point's influence very local, so the boundary can wrap around individual points; with large $C$ as well it memorises the training set (overfits). Small $\gamma$ gives a near-linear, smooth boundary. Tune both on a log grid with cross-validation.

??? question "Q18. SVM versus logistic regression: when would you pick each?"

    Logistic regression gives calibrated probabilities, is faster on large data and is easy to interpret. An SVM with a kernel handles non-linear boundaries on small or medium data and does well in high dimensions, but outputs are not probabilities (calibrate if needed) and training scales poorly with sample count.


## Naive Bayes and k-NN

??? question "Q19. When does naive Bayes fail?"

    When features are strongly dependent and the dependence matters, because correlated evidence is counted repeatedly and probabilities become extreme. It also fails when the training prior differs from production and you forget to adjust it.

??? question "Q20. How do you handle continuous features in naive Bayes?"

    Model $P(x_j\mid y)$ with a Gaussian, or bin the feature (histograms), or use kernel density estimates. For skewed features, a log transform or binning is usually more robust than a Gaussian.

??? question "Q21. Explain how k-NN works and what $k$ controls."

    Predict by the majority (or mean) of the $k$ nearest training points. Small $k$ gives a jagged boundary (low bias, high variance); large $k$ smooths it (high bias, low variance). $k=1$ has zero training error.

??? question "Q22. Why does k-NN need feature scaling?"

    Distances are dominated by features with large numeric range. Standardise features, and think about whether Euclidean distance is meaningful for your data.

??? question "Q23. Why does k-NN degrade in high dimensions?"

    Distances concentrate: the nearest and farthest neighbours become nearly equally far, so 'nearest' loses meaning, and the data needed to fill the space grows exponentially. Reduce dimensions (PCA, embeddings) or use learned similarity.

??? question "Q24. What are the costs of k-NN at prediction time?"

    There is no training, but each prediction scans the data: $O(nd)$ naively. Use KD-trees or ball trees in low dimensions, or approximate nearest neighbour indexes (HNSW, IVF) in high dimensions.


## Trees and ensembles

??? question "Q25. How does a decision tree choose a split?"

    It greedily picks the feature and threshold that most reduce impurity (Gini or entropy for classification, variance for regression), checking every candidate threshold. Growth stops at a depth limit, a minimum leaf size or when no split helps.

??? question "Q26. Gini versus entropy: does it matter?"

    Rarely. Gini $=1-\sum p_k^2$ and entropy $=-\sum p_k\ln p_k$ are both maximal at a 50/50 mix and give nearly the same trees. Gini is slightly cheaper (no logarithm).

??? question "Q27. Why do single trees overfit, and how do you control it?"

    A fully grown tree memorises the data with tiny leaves. Limit depth, require a minimum leaf size, prune (cost-complexity), or use an ensemble.

??? question "Q28. Why does a random forest work?"

    Averaging many high-variance, low-bias trees trained on bootstrap samples with random feature subsets reduces variance. Random feature choice de-correlates the trees, which is what makes the averaging effective. Bias stays about the same as a single deep tree.

??? question "Q29. What is out-of-bag error?"

    Each bootstrap sample leaves out about 37% of the rows. Predicting each row using only the trees that did not see it gives a built-in, nearly unbiased validation estimate without a separate hold-out set.

??? question "Q30. Bagging versus boosting?"

    Bagging trains models independently in parallel on resampled data to cut variance. Boosting trains models sequentially, each correcting the errors of the current ensemble, mainly to cut bias; it can overfit with too many rounds and is more sensitive to noisy labels.

??? question "Q31. What does each tree in gradient boosting fit?"

    The negative gradient of the loss with respect to the current prediction (for log loss, $y-p$ on the logit scale). It is a regression tree whose leaf values are Newton steps $-G/(H+\lambda)$, and its output is added to the logit scaled by the learning rate.

??? question "Q32. What are the key gradient boosting hyperparameters?"

    Learning rate and number of trees (trade off; use early stopping), tree depth or number of leaves (interaction order), row and column subsampling (variance), minimum child weight or leaf size, and L2 regularisation $\lambda$ and split penalty $\gamma$.

??? question "Q33. Why do trees not need feature scaling?"

    Splits depend only on the order of values within a feature, so monotone transformations change nothing. Trees also handle mixed types and are somewhat robust to outliers in the features.

??? question "Q34. What is the weakness of trees on extrapolation?"

    Predictions are piecewise constant, so outside the training range a tree repeats its last leaf value. A linear trend is approximated by steps and not extended.


## Comparing models

??? question "Q35. How would you choose between these models for a tabular fraud problem?"

    Start with a regularised logistic regression as a baseline (fast, interpretable, calibrated), then gradient boosted trees, which usually win on tabular data with mixed types and interactions. Use naive Bayes when data is tiny or you need an extremely cheap, explainable scorer; SVM and k-NN rarely win at scale.

??? question "Q36. Which of these models give probabilities that can be trusted as is?"

    Logistic regression is typically well calibrated. Naive Bayes, SVMs, random forests and boosted trees are not reliably calibrated; calibrate them with Platt scaling or isotonic regression on held-out data.

??? question "Q37. Which models are sensitive to feature scaling?"

    Linear models with regularisation, SVMs, k-NN and anything using distances or penalties on weights. Trees and tree ensembles are not.

??? question "Q38. How does each model's bias and variance behave?"

    Linear and logistic regression and naive Bayes: higher bias, low variance. k-NN with small $k$, deep trees and RBF-SVM with large $\gamma$: low bias, high variance. Random forests lower the variance of trees; boosting lowers bias step by step.
