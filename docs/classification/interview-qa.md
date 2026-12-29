# Classification: interview Q&A

Short questions and answers across classification metrics, logistic regression, multi-class models, calibration, imbalance and naive Bayes. Longer worked treatments are on the other pages of this section.

Click a question to reveal the answer. Try answering aloud first.


## Metrics at one threshold

??? question "Q1. What are the four cells of a confusion matrix?"

    True positives (TP: fraud flagged), false positives (FP: legit flagged), false negatives (FN: fraud missed) and true negatives (TN: legit passed). Every threshold metric is a ratio of these four counts.

??? question "Q2. Define precision and recall, and say when each matters more."

    Precision $=\mathrm{TP}/(\mathrm{TP}+\mathrm{FP})$: of everything flagged, how much is really positive. Recall $=\mathrm{TP}/(\mathrm{TP}+\mathrm{FN})$: of all real positives, how many were caught. Precision matters when a false alarm is expensive (blocking good customers); recall matters when a miss is expensive (undetected fraud, missed disease).

??? question "Q3. Why is accuracy misleading on imbalanced data?"

    With 1 fraud in 1,000, predicting 'normal' for everyone gives 99.9% accuracy and catches nothing. Accuracy is dominated by the majority class, so use precision, recall, PR curves or cost-based metrics.

??? question "Q4. What is the F1 score, and why the harmonic mean?"

    $F_1=2PR/(P+R)$. The harmonic mean is pulled towards the smaller of the two, so you cannot score well by maximising one and ignoring the other. $F_\beta$ weights recall $\beta$ times as much as precision ($\beta>1$ favours recall).

??? question "Q5. How are recall, TPR, sensitivity, specificity and FPR related?"

    Recall, TPR and sensitivity are the same number, $\mathrm{TP}/(\mathrm{TP}+\mathrm{FN})$. Specificity is $\mathrm{TN}/(\mathrm{TN}+\mathrm{FP})$, and $\mathrm{FPR}=1-\text{specificity}$. Precision is the odd one out because it conditions on the prediction, not the true class.

??? question "Q6. Why do TPR and FPR not depend on prevalence but precision does?"

    TPR and FPR each condition on the true class, so they are computed inside one class only. Precision mixes both classes, so it depends on how many of each there are. The bridge identity is $\text{precision}=\dfrac{\mathrm{TPR}\,\pi}{\mathrm{TPR}\,\pi+\mathrm{FPR}\,(1-\pi)}$, with $\pi$ the prevalence.

??? question "Q7. A model has TPR 90% and FPR 1%. What is its precision at 0.1% prevalence?"

    Using the bridge identity: $\dfrac{0.9\times0.001}{0.9\times0.001+0.01\times0.999}=\dfrac{0.0009}{0.0009+0.00999}\approx 8\%$. A very good-looking classifier still produces mostly false alarms when the positive class is rare.

??? question "Q8. How do you pick a decision threshold?"

    From the cost of errors, not from 0.5. With calibrated probabilities, flag when $p>\dfrac{C_{FP}}{C_{FP}+C_{FN}}$. Equivalently, flag when the expected loss from missing exceeds the expected loss from a false alarm. Without costs, pick the point on the PR curve that meets a precision or recall target.

??? question "Q9. What do macro, micro and weighted averaging mean for multi-class metrics?"

    Macro averages the per-class metric with equal weight (rare classes count as much as common ones). Micro pools all TP, FP and FN first (dominated by large classes). Weighted averages per-class metrics by class size. Report macro when rare classes matter.


## Threshold-free metrics

??? question "Q10. What does the ROC curve plot, and how is it built?"

    TPR against FPR as the threshold sweeps from high to low. Sort samples by score; each time the threshold passes a positive the curve steps up, each time it passes a negative it steps right.

??? question "Q11. What is the probabilistic meaning of ROC-AUC?"

    The probability that a randomly chosen positive gets a higher score than a randomly chosen negative. 0.5 is random ranking, 1 is perfect ranking. It uses only the order of scores, not their values.

??? question "Q12. What if AUC is below 0.5?"

    The model ranks backwards on average. Flipping the sign of the score gives AUC $=1-\text{AUC}$. Persistent AUC under 0.5 usually means a label or sign bug.

??? question "Q13. Why is PR-AUC preferred to ROC-AUC under heavy imbalance?"

    FPR divides false positives by the huge negative count, so thousands of false alarms barely move it and ROC-AUC stays high. Precision divides by the number flagged, so false alarms hit it directly. The PR baseline is the prevalence, not 0.5, so a drop from 0.9 to 0.2 is visible.

??? question "Q14. Can two models with equal ROC-AUC differ a lot in practice?"

    Yes. ROC-AUC averages over the whole FPR range, but an operational system uses only a small low-FPR region. One model may be much better in that region. Compare partial AUC, precision at a fixed recall, or recall at a fixed false-alarm budget.

??? question "Q15. What is precision at k, and when is it used?"

    Among the top $k$ highest-scoring items, the fraction that are positive. It fits settings with a fixed review capacity, such as 200 investigator cases per day.


## Logistic regression and odds

??? question "Q16. Write the logistic regression model."

    $P(y=1\mid x)=\sigma(w^\top x+b)=\dfrac{1}{1+e^{-(w^\top x+b)}}$. The log-odds (logit) $\ln\dfrac{p}{1-p}$ is linear in the features.

??? question "Q17. How do you interpret a coefficient?"

    Increasing feature $j$ by one unit, others fixed, adds $w_j$ to the log-odds, so it multiplies the odds by $e^{w_j}$ (the odds ratio). It is not a change in probability: the probability change depends on where you are on the sigmoid.

??? question "Q18. Why not use linear regression for a 0/1 target?"

    Predictions are not confined to $[0,1]$, the errors are not Gaussian, and squared error is a poor fit for a Bernoulli outcome. Logistic regression is the maximum-likelihood model for a Bernoulli label.

??? question "Q19. Derive the logistic loss."

    For one sample the likelihood is $p^y(1-p)^{1-y}$. Taking the negative log gives $-[y\ln p+(1-y)\ln(1-p)]$, the binary cross-entropy. Minimising it over the data is maximum likelihood.

??? question "Q20. What is the gradient of the log loss with respect to the logit?"

    $p-y$: prediction minus label. For weights it is $(p-y)\,x$. It is large when the model is confidently wrong and vanishes when it is right, which is why cross-entropy trains better than squared error with a sigmoid.

??? question "Q21. Does logistic regression have a closed-form solution?"

    No, the likelihood equations are nonlinear in $w$. The loss is convex, so gradient descent or Newton's method (IRLS) reaches the global optimum.

??? question "Q22. What happens with perfectly separable data?"

    The likelihood keeps increasing as $\lVert w\rVert\to\infty$, so the unregularised MLE does not exist. L2 regularisation keeps the weights finite, and predicted probabilities do not saturate at exactly 0 or 1.

??? question "Q23. Is the decision boundary of logistic regression linear?"

    Yes, in feature space: $w^\top x+b=0$. It becomes non-linear in the original inputs if you add polynomial or interaction features.


## Multi-class

??? question "Q24. How does softmax relate to the sigmoid?"

    Softmax $p_k=e^{z_k}/\sum_j e^{z_j}$ generalises the sigmoid. With two classes it reduces to a sigmoid of the difference of the two logits.

??? question "Q25. What is categorical cross-entropy?"

    $-\sum_k y_k\ln p_k$ with one-hot $y$, which reduces to $-\ln p_c$ for the true class $c$. It is the negative log-likelihood of a categorical model.

??? question "Q26. One-vs-rest, one-vs-one and multinomial: how do they differ?"

    One-vs-rest trains $K$ binary models (class vs everything else). One-vs-one trains $K(K-1)/2$ models on pairs and votes. Multinomial (softmax) trains one model with a joint probability over classes. Softmax gives coherent probabilities; one-vs-rest scores do not sum to 1.

??? question "Q27. Multi-class versus multi-label: which output layer?"

    Multi-class (exactly one label): softmax with categorical cross-entropy. Multi-label (several can be true): an independent sigmoid per label with binary cross-entropy.


## Calibration and imbalance

??? question "Q28. What is calibration, and how do you check it?"

    Among samples predicted at 0.3, about 30% should be positive. Check with a reliability diagram or expected calibration error. Fix with Platt scaling (a logistic fit on the scores) or isotonic regression, fitted on held-out data.

??? question "Q29. Does undersampling change AUC? Does it change calibration?"

    AUC and the ranking are essentially unchanged. Calibration changes: the model sees a higher positive rate than reality, so probabilities are inflated. If you keep a fraction $\beta$ of negatives, the corrected probability is $p=\dfrac{\beta\,p_s}{1-p_s+\beta\,p_s}$.

??? question "Q30. Class weights or oversampling: which and why?"

    Both change the effective prior, and both shift the logit by a constant, so the same correction fixes calibration. They have the same average gradient but different noise: weighting by $\alpha$ gives mostly normal steps with rare huge spikes (about $\alpha$ times the gradient variance), while oversampling puts a few minority points in every batch for smooth steps, but repeats points and invites memorisation. SMOTE adds synthetic points but is unreliable in high dimensions and on categorical IDs.

??? question "Q31. Which metric would you report for a 1:50,000 fraud problem?"

    PR-AUC or precision and recall at the operating threshold, ideally with a business cost. Also report recall at a fixed false-alarm budget. Accuracy and ROC-AUC alone hide the problem.

??? question "Q32. What does focal loss do?"

    It multiplies cross-entropy by $(1-p_t)^\gamma$, down-weighting easy, well-classified examples so training focuses on hard ones. It helps when easy negatives swamp the gradient. It does not help with noisy labels, because noisy points look 'hard' and get more weight.


## Naive Bayes

??? question "Q33. What is the naive Bayes assumption and what does it give you?"

    Features are conditionally independent given the class: $P(x\mid y)=\prod_j P(x_j\mid y)$. The posterior is then the prior times a product of per-feature likelihoods, which is fast to train and needs little data.

??? question "Q34. How do you turn per-feature likelihood ratios into a decision?"

    Take logs and add: $\ln\frac{P(1\mid x)}{P(0\mid x)}=\ln\frac{\pi}{1-\pi}+\sum_j\ln\mathrm{LR}_j$, with $\mathrm{LR}_j=P(x_j\mid1)/P(x_j\mid0)$. Each feature adds evidence for or against fraud.

??? question "Q35. Why does naive Bayes often rank well even though independence is false?"

    Ranking only needs the order of scores, and correlated features inflate the evidence on both sides in a similar way. But the probabilities are over-confident, so they need calibration before using thresholds based on cost.

??? question "Q36. Which prior should you use in production?"

    The production prior, not the training prior. Training data is often rebalanced, so its prior is wrong for deployment. Swap the log prior-odds term for the real prevalence.

??? question "Q37. How do you handle a feature value never seen with one class?"

    Laplace (additive) smoothing: add a small count to every value so no probability is exactly zero. Otherwise one unseen value zeroes the whole product.

??? question "Q38. How does naive Bayes relate to logistic regression?"

    Both have a linear log-odds in the features. Naive Bayes is generative (models $P(x\mid y)$) and fits the weights from class-conditional counts; logistic regression is discriminative and fits them to maximise conditional likelihood. With enough data and correlated features, logistic regression is usually more accurate.

??? question "Q39. What happens if you duplicate a feature $k$ times in naive Bayes?"

    Its log-likelihood ratio is counted $k$ times, so the model becomes over-confident. Logistic regression would split the weight across copies instead.


## Practice

??? question "Q40. How do you evaluate a classifier when fraud labels arrive weeks late?"

    Use a time-based split and only evaluate cohorts old enough to be labelled (matured labels). Monitor proxy signals meanwhile (score distribution, flag rate, PSI). Beware that recent data looks cleaner than it is because late frauds are not yet labelled.

??? question "Q41. Can you treat an SVM score or a random forest vote fraction as a probability?"

    Not directly. They rank well but are not calibrated. Calibrate on held-out data with Platt scaling or isotonic regression before using them in cost-based thresholds.

??? question "Q42. How do noisy labels affect classification, and what helps?"

    Cross-entropy punishes confident disagreement with a label without limit, so mislabelled points pull hard on the fit. Robust losses (MAE, generalised cross-entropy) bound that pull, at the cost of slower learning. Cleaning, label smoothing and early stopping also help.
