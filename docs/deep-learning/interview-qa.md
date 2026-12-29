# Deep learning basics: interview Q&A

Short questions and answers on backpropagation, activations, losses, optimisers, regularisation and normalisation.

Click a question to reveal the answer. Try answering aloud first.


## Backpropagation and gradients

??? question "Q1. What is backpropagation?"

    An efficient application of the chain rule that computes the gradient of the loss with respect to every weight in one backward pass. It reuses the intermediate values stored in the forward pass, so the cost is about the same as one forward pass.

??? question "Q2. Write the four backpropagation equations in words."

    (1) The error at the output layer is the loss gradient times the activation derivative. (2) The error at a hidden layer is the next layer's error pushed back through the transposed weights, times the local activation derivative. (3) The gradient for a bias equals the layer's error. (4) The gradient for a weight is the layer's error times the previous layer's activation.

??? question "Q3. What is the gradient of cross-entropy loss with respect to the logits of a softmax or sigmoid output?"

    $p-y$ (prediction minus label). The activation derivative cancels against the loss derivative, so the gradient does not vanish when the output saturates, unlike squared error with a sigmoid.

??? question "Q4. What causes vanishing gradients, and how do you fix them?"

    Backpropagated errors are products of many per-layer factors; if they are below 1 (sigmoid and tanh derivatives are at most 0.25 and 1, small weights) the product shrinks exponentially with depth. Fixes: ReLU-type activations, sensible initialisation, normalisation layers, residual connections, gated architectures.

??? question "Q5. What causes exploding gradients, and how do you fix them?"

    Factors above 1 multiply to huge values, giving NaNs or wild updates. Fix with gradient clipping (by norm), careful initialisation, normalisation, lower learning rates and residual connections.

??? question "Q6. Why must weights not all start at zero?"

    Every neuron in a layer would compute the same output and receive the same gradient, so they would stay identical forever. Random initialisation breaks the symmetry.

??? question "Q7. What do Xavier (Glorot) and He initialisation do?"

    They set the weight variance from the layer sizes so that activations and gradients keep roughly the same scale across layers. Xavier uses $2/(n_{in}+n_{out})$ and suits tanh or sigmoid; He uses $2/n_{in}$ and suits ReLU, which zeroes half the signal.


## Activations and losses

??? question "Q8. Why do we need non-linear activations?"

    Without them, stacked linear layers collapse into a single linear map, so depth adds no expressive power. The non-linearity lets the network represent non-linear functions.

??? question "Q9. Compare sigmoid, tanh and ReLU."

    Sigmoid outputs $(0,1)$ and saturates (vanishing gradients, not zero-centred). Tanh is zero-centred but still saturates. ReLU is cheap and does not saturate for positive inputs, but neurons can 'die' if they sit in the negative region; Leaky ReLU and GELU soften this.

??? question "Q10. Why is loss the negative log-likelihood?"

    Choosing an output distribution and maximising the likelihood of the labels gives the loss. Gaussian noise gives mean squared error, Laplace noise gives mean absolute error, Bernoulli gives binary cross-entropy, categorical gives categorical cross-entropy.

??? question "Q11. When do you use MSE, MAE and Huber?"

    MSE for Gaussian-like noise and when large errors should be punished heavily; MAE when outliers are present (it targets the median); Huber behaves like MSE for small errors and MAE for large ones, giving smooth gradients with robustness.

??? question "Q12. Why cross-entropy rather than MSE for classification?"

    Cross-entropy matches the Bernoulli or categorical likelihood and gives gradient $p-y$ that stays large when the model is confidently wrong. MSE with a sigmoid has a gradient that vanishes at saturation, so learning stalls exactly when it should be fastest.

??? question "Q13. What does label smoothing do?"

    It replaces the hard target 1 with, say, 0.9 and spreads the rest over other classes. It stops the logits from growing without bound, reduces over-confidence, and often improves calibration and generalisation.


## Optimisation

??? question "Q14. Batch, stochastic and mini-batch gradient descent?"

    Batch uses all data per step (accurate, slow); stochastic uses one sample (noisy, fast updates); mini-batch uses a small batch (the practical compromise that also uses hardware efficiently). The noise acts as a regulariser and helps escape poor regions.

??? question "Q15. What happens when the learning rate is too high or too low?"

    Too high: the loss oscillates or diverges. Too low: training is slow and may stall in flat regions. It is usually the most important hyperparameter; use a schedule (warm-up then decay) and learning-rate finder runs.

??? question "Q16. What does momentum do?"

    It keeps an exponentially decaying average of past gradients and steps along it. This damps oscillations across steep directions and accelerates along consistent ones.

??? question "Q17. Explain Adam."

    Adam keeps a running mean of gradients (first moment) and of squared gradients (second moment), bias-corrects both, and updates each parameter by $m/(\sqrt v+\epsilon)$. Each parameter thus gets its own effective step size, larger where gradients are small or rare.

??? question "Q18. Why is bias correction needed in Adam?"

    The moving averages start at zero, so early estimates are biased towards zero. Dividing by $1-\beta^t$ rescales them so the first steps are not too small.

??? question "Q19. What is the difference between L2 regularisation and weight decay, and why AdamW?"

    With plain SGD they are equivalent. With Adam, an L2 term added to the gradient gets rescaled by the adaptive denominator, so large-gradient weights are decayed less. AdamW applies the decay directly to the weights, separate from the adaptive step.

??? question "Q20. SGD or Adam?"

    Adam converges fast with little tuning and is the default for transformers and noisy problems. SGD with momentum often generalises slightly better in vision once tuned. Both work with a good schedule.

??? question "Q21. What is gradient clipping and when do you use it?"

    Rescaling the gradient when its norm exceeds a threshold. It prevents exploding-gradient steps, and is standard for recurrent networks and transformers.


## Regularisation and normalisation

??? question "Q22. What is overfitting, and how do you spot it?"

    The model fits training noise: training loss keeps falling while validation loss rises. Compare learning curves; a large train-validation gap points to variance.

??? question "Q23. List the main remedies for overfitting in neural networks."

    More data and augmentation, a smaller model, weight decay, dropout, early stopping, normalisation, label smoothing, and ensembling. Pick based on whether the gap is large (regularise) or both errors are high (the model is underfitting).

??? question "Q24. How does dropout work, and what is 'inverted' dropout?"

    During training each unit is zeroed with probability $p$. Inverted dropout divides the kept activations by $1-p$ at training time, so the expected activation is unchanged and inference needs no scaling.

??? question "Q25. Why does dropout regularise?"

    It stops units from co-adapting, since any unit may vanish, forcing redundant features. It behaves like averaging a large ensemble of thinned networks, and adds noise that acts as a penalty.

??? question "Q26. Is dropout used at inference?"

    No. At inference all units are on. (Monte Carlo dropout keeps it on to estimate uncertainty.)

??? question "Q27. What does batch normalisation do?"

    It standardises each feature across the batch to zero mean and unit variance, then applies a learned scale $\gamma$ and shift $\beta$. It stabilises activation scales, allows larger learning rates, and gives mild regularisation from batch noise.

??? question "Q28. How does batch norm behave at inference?"

    It uses running averages of the mean and variance accumulated during training, not the current batch statistics. Forgetting to switch to evaluation mode is a classic bug.

??? question "Q29. BatchNorm or LayerNorm?"

    BatchNorm depends on batch statistics, so it struggles with tiny batches and sequences. LayerNorm normalises across the features of each sample, independent of batch size, so transformers and recurrent models use it.


## Generalisation

??? question "Q30. Explain the bias-variance trade-off."

    Expected error $=$ bias$^2$ $+$ variance $+$ irreducible noise. Simple models have high bias and low variance; complex models the reverse. Regularisation and more data reduce variance; richer models reduce bias.

??? question "Q31. What is double descent?"

    Test error can fall, rise near the point where the model just fits the training data (the interpolation threshold), and then fall again as the model grows further. It complicates the classical U-shaped view, and is one reason very large networks can generalise.

??? question "Q32. What is early stopping, and why does it work?"

    Stop training when validation loss stops improving. Weights start small and grow during training, so stopping early limits effective capacity, similar to an L2 penalty.

??? question "Q33. Why use a learning-rate warm-up?"

    Early in training, gradients and Adam's second-moment estimates are unreliable, and big steps can destabilise the network. A short ramp-up from a small rate avoids that.
