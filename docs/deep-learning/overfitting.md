# 6. Overfitting

## 6.1 Symbols

| Symbol | Name | Meaning |
|------------------------|------------------------|------------------------|
| $f(x)$ | true function | the real relationship we want to learn |
| $\varepsilon$, $\sigma^2$ | noise, noise variance | $y=f(x)+\varepsilon$, with $\mathbb E[\varepsilon]=0$ and $\text{Var}(\varepsilon)=\sigma^2$ |
| $\hat f(x)$ | learned model | depends on the particular training set drawn, so it is itself random |
| $\mathbb E[\hat f(x)]$ | average model | the prediction averaged over many possible training sets |
| $L_{\text{train}},L_{\text{val}}$ | training / validation loss | loss on the examples used to fit, and on held-out examples |
| $\theta$ | parameters | weights and biases |
| $\lambda$ | regularization strength | how hard we pull toward simple solutions |
| $h$ | curvature | the loss’s second derivative along one direction |
| $\eta$, $t$ | learning rate, step count | as before |

## 6.2 What overfitting is

The model has learned the noise and quirks of the training set, not just the signal. The symptom is a gap: $L_{\text{train}}$ keeps going down while $L_{\text{val}}$ stops improving and then rises. Underfitting is the opposite: both are high.

## 6.3 Bias-variance decomposition

At a fixed input $x$, the expected squared test error, averaged over training sets and noise, is

$$
\mathbb E\big[(y-\hat f)^2\big]=\underbrace{\sigma^2}_{\text{irreducible noise}}+\underbrace{\big(\mathbb E[\hat f]-f\big)^2}_{\text{bias}^2}+\underbrace{\mathbb E\big[(\hat f-\mathbb E[\hat f])^2\big]}_{\text{variance}}.
$$

**Derivation.** Write $y-\hat f=\varepsilon+(f-\mathbb E\hat f)+(\mathbb E\hat f-\hat f)$. Square and take expectations. The cross terms vanish: $\varepsilon$ is independent of $\hat f$ with mean 0, $f-\mathbb E\hat f$ is a constant, and $\mathbb E[\mathbb E\hat f-\hat f]=0$. What remains is the three squares.

Too simple a model: high bias, low variance (underfits). Too flexible: low bias, high variance (overfits; the model changes a lot when the training set changes). Regularization trades a little extra bias for a larger drop in variance.

Interactive figure: polynomial fits to 12 noisy points from $\sin(2\pi x)$, with sliders for degree and ridge strength.

<div class="widget" id="w-dl-over" markdown="0">
<div class="controls">
<label>Polynomial degree <input class="a" max="11" min="1" step="1" style="width:150px" type="range" value="9"/><span class="ao val">9</span></label>
<label>Ridge lambda <input class="b" max="7" min="0" step="1" style="width:150px" type="range" value="0"/><span class="bo val">0</span></label>
</div>
<div class="legend">
<span><i style="background:#2a78d6"></i>Fit</span>
<span><i style="background:#898781"></i>True curve</span>
<span><i class="dot" style="background:#2a78d6"></i>Training points (12)</span>
<span><i class="dot" style="border:2px solid #eb6834;width:6px;height:6px"></i>Validation points (40)</span>
</div>
<canvas aria-label="Scatter of twelve training points around a sine curve with a fitted polynomial. High degree without regularization wiggles through the points." class="cv" role="img"></canvas>
<div class="metrics">
<div><span>training MSE</span><b class="tr">-</b></div>
<div><span>validation MSE</span><b class="va">-</b></div>
<div><span>gap</span><b class="gp">-</b></div>
</div>
</div>

Things to try: degree 3 usually has the lowest validation error. Degree 11 with $\lambda=0$ passes close to all 12 points, with training error near zero, but wiggles wildly between them and validation error explodes. Keep degree 11 and raise $\lambda$: the wiggles flatten, training error rises, validation error falls.

## 6.4 Remedies and how they work

**More data and augmentation.** Variance shrinks as the training set grows. Augmentation (flips, crops, noise, time shifts, synonym swaps) manufactures extra examples by transformations you assert leave the label unchanged. It is an inductive bias: the label is invariant to those changes.

**Weight decay (L2).** Add a penalty $L_\lambda(\theta)=L(\theta)+\frac\lambda2\lVert\theta\rVert^2$. The gradient is $\nabla L+\lambda\theta$, so one SGD step is $\theta\leftarrow(1-\eta\lambda)\,\theta-\eta\nabla L$: the weights shrink by $(1-\eta\lambda)$ on every step, hence “weight decay”. *What it does:* take $L=\tfrac12h(\theta-\theta_0)^2$ with minimum $\theta_0$ and curvature $h$. Setting the derivative of $L_\lambda$ to 0 gives

$$
h(\theta-\theta_0)+\lambda\theta=0\ \Longrightarrow\ \theta^*=\frac h{h+\lambda}\,\theta_0.
$$

The factor $h/(h+\lambda)$ is near 1 for high-curvature directions (the data pins them down) and near 0 for low-curvature directions (the data barely cares), which is where noise-fitting lives. This is the ridge regression view; from a Bayesian view it is the MAP estimate under a Gaussian prior on $\theta$ with variance $1/\lambda$. With Adam use the decoupled AdamW form (3.6).

**Early stopping.** Track $L_{\text{val}}$ each epoch, stop when it hasn’t improved for a number of epochs (patience), and restore the weights from the best epoch. *Why it regularizes:* in gradient descent on the quadratic, direction $i$ with curvature $h_i$ is learned by a fraction $1-(1-\eta h_i)^t$ after $t$ steps. High-curvature directions (signal) are fitted first, low-curvature directions (mostly noise) last, so stopping at $t$ behaves roughly like ridge with $\lambda\sim1/(\eta t)$. It is free, but relies on a validation set.

**Other tools.** Dropout and batch norm (Sections 4, 5), a smaller or simpler model, fewer features, label smoothing (2.3), ensembling (averaging reduces variance directly), cleaning labels and removing leakage.

**Detecting it correctly.**

- Use three splits: train to fit, validation to tune and stop, a test set touched once at the end. Tuning on the test set leaks information.
- For time-ordered data, split by time. A random split lets the model see the future.
- Check for duplicates and leakage between splits (the same user, the same patient, near-identical rows).
- Plot learning curves (loss against epochs and against training-set size). A persistent gap says variance (more data or regularization). Both curves high and close together says bias (a bigger model or better features).

## 6.5 Two results that complicate the story

**Random labels (Zhang et al., 2017).** Large neural networks can fit CIFAR-10 even when the labels are replaced with random ones, reaching zero training error. So raw capacity alone can’t explain why the same networks generalize on real labels. Explicit regularizers help but are neither necessary nor sufficient. Part of the explanation lies in the implicit bias of the optimizer and architecture: SGD finds simple, structured solutions first on real data.

**Double descent (Belkin et al., 2019; Nakkiran et al.).** Plot test error against model size: it can follow the classic U shape, peak near the point where the model can just barely interpolate the training data, then fall again for even larger models. So “bigger always overfits” is not a law. The classical bias-variance picture is still the right intuition for moderate sizes and small data, and the rule in practice is to measure the gap, not assume it.

## 6.6 Assumptions and inductive bias

| Regularizer | Assumes / prefers | Weak or harmful when |
|------------------------|------------------------|------------------------|
| Weight decay | small weights give smoother, simpler functions (Gaussian prior around 0) | the true signal needs large weights, or $\lambda$ is too high (underfitting) |
| Early stopping | signal is learned before noise (high-curvature directions first) | noise is learnable quickly, or the validation set is small or unrepresentative |
| Data augmentation | the label is invariant to the chosen transformations | a transformation changes the label (e.g. flipping a digit 6 into a 9) |
| Dropout | redundant, robust features | small networks, already underfit |
| More data | the new data comes from the same distribution | distribution shift: more of the wrong data doesn’t help |

## 6.7 Check your understanding, with answers

**Q1. Bias-variance numbers.** At $x_0$: $f=2$, $\sigma^2=0.5$.

|  | mean prediction | bias$^2$ | variance | expected test error |
|-----------|--------------:|--------------:|--------------:|--------------:|
| Model A: $(1,3,1,3)$ | 2 | 0 | 1 | $0.5+0+1=1.5$ |
| Model B: $(2.4,2.6,2.4,2.6)$ | 2.5 | $0.5^2=0.25$ | 0.01 | $0.5+0.25+0.01=0.76$ |

Model B is better: A is unbiased on average but swings with the training set (high variance); B is slightly off target but stable. It trades a small bias for a large variance reduction, the same trade ridge makes in the widget.

**Q2. Weight decay step.** $\theta=1$, $\eta=0.1$, $\lambda=0.01$, data gradient $0.3$. Explicit decay form: $(1-0.001)\cdot1-0.1\cdot0.3=0.999-0.03=\mathbf{0.969}$. Gradient of $L+\frac\lambda2\theta^2$: total gradient $0.3+0.01=0.31$, so $\theta=1-0.031=\mathbf{0.969}$. They agree, as the algebra says: $-\eta\lambda\theta$ is the decay.

**Q3. Ridge on a quadratic.** $\theta^*=\frac h{h+\lambda}\theta_0$ with $\theta_0=2$, $\lambda=5$: for $h=10$, $\theta^*=\frac{10}{15}\cdot2=1.333$ (factor 0.667); for $h=0.1$, $\theta^*=\frac{0.1}{5.1}\cdot2=0.0392$ (factor 0.0196). Weight decay barely touches directions the data constrains strongly and almost removes directions the data barely constrains, which is where noise-fitting happens.

**Q4. Early stopping.** Validation losses by epoch: $(0.90,0.60,0.45,\mathbf{0.40},0.42,0.41,0.47,0.55)$, patience 2. The best is 0.40 at epoch 4. Epoch 5 (0.42) doesn’t improve (counter 1); epoch 6 (0.41) doesn’t beat 0.40 (counter 2). Training stops after epoch 6 and you restore the weights from epoch 4. You still need a separate test set because the validation set was used to choose the stopping epoch (and probably hyperparameters), so its score is optimistically biased by that selection.

**Q5. Random labels.** The experiment shows large networks can memorize completely random labels and reach zero training error, yet the same networks generalize on real labels. So parameter count or the ability to fit the training set doesn’t by itself tell you whether a model generalizes, and “more parameters than data points must overfit” is false as a rule. What matters is the implicit bias of the whole setup: architecture, optimizer, initialization and structure in the real data. Double descent supports this. The practical conclusion is to measure the train-validation gap each time, not infer it from model size.

**Q6. Interview.**

- *Train 99%, validation 80% (high variance).* Rule out a bug or leakage first (correct splits, duplicates across splits, `model.eval()` at validation, same distribution). Plot learning curves to confirm the gap. Reduce variance: more data or augmentation, weight decay, dropout, early stopping, a smaller model or fewer features, ensembling. Re-measure on validation, and touch the test set once at the end.
- *Train 70%, validation 69% (high bias, underfitting).* Regularization isn’t the issue. Make the model more expressive, train longer, improve the features, reduce regularization, tune the learning rate and optimizer. Also check for a pipeline bug and for label noise or an inherent ceiling (Bayes error).
- *Time-ordered transaction data.* Split by time: train on the earlier period, validate on a later one (and test on a still later one), ideally walk-forward. A random split lets the model see the future and inflates the score; records from the same card or user are correlated and leak across a random split; labels such as fraud confirmations arrive late, so leave a gap between the training and validation windows to avoid training on labels that wouldn’t have been known yet; and it exposes drift, since performance on later periods is what you will actually get (Part 6).
