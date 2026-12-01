# 4. Dropout

## 4.1 Symbols

| Symbol | Name | Meaning |
|------------------------|------------------------|------------------------|
| $h\in\mathbb R^{N}$ | activation vector | the outputs of one layer, with $N$ units; $h_j$ is unit $j$ |
| $p$ | keep probability | the chance that a unit survives. The drop rate is $1-p$ |
| $r_j$ | mask entry | $r_j=1$ with probability $p$, otherwise $0$, redrawn for every example and every step: $r_j\sim\text{Bernoulli}(p)$ |
| $r$ | mask | the vector $(r_1,\dots,r_N)$ |
| $\tilde h$ | dropped-out activations | what the next layer actually receives during training |
| $\odot$ | elementwise product | multiply entry by entry |
| $W,\ z=W\tilde h$ | weights, pre-activation | as in backprop |
| $\mathbb E[\cdot]$, $\text{Var}(\cdot)$ | expectation, variance | taken over the random mask $r$ |

Frameworks differ: PyTorch’s `nn.Dropout(p)` takes the drop probability, so $p_{\text{torch}}=1-p$ here.

## 4.2 The rule (inverted dropout)

Training: $\tilde h=\dfrac{r\odot h}{p}$. Each unit is kept with probability $p$ and scaled up by $1/p$, or zeroed with probability $1-p$.

Inference: no mask and no scaling, $\tilde h=h$. The layer is the identity.

**Why divide by $p$.** The expectation of one unit over the mask is $\mathbb E[\tilde h_j]=\dfrac{\mathbb E[r_j]\,h_j}{p}=\dfrac{p\,h_j}p=h_j$. So on average the next layer sees the same input in training as at test time, and by linearity $\mathbb E[z]=W\,\mathbb E[\tilde h]=Wh$. Without the $1/p$, training would see $p\,Wh$ and testing $Wh$. The older formulation (no scaling in training, multiply by $p$ at test) is equivalent; inverted dropout moves the work to training so inference code needs no changes.

The noise it injects is $\text{Var}(\tilde h_j)=\dfrac{h_j^2\,\text{Var}(r_j)}{p^2}=h_j^2\,\dfrac{1-p}{p}$. At $p=0.5$ the variance equals $h_j^2$. The noise is multiplicative, so a bigger activation carries bigger noise.

**Backward pass.** The mask is a constant for that step, so the gradient flows only through the kept units: $\dfrac{\partial\mathcal L}{\partial h}=\dfrac rp\odot\dfrac{\partial\mathcal L}{\partial\tilde h}$. Dropped units get zero gradient, and kept units get the same $1/p$ scaling.

Interactive figure: the original activations, one random dropout draw, and the average over 1000 draws.

<div class="widget" id="w-dl-drop" markdown="0">
<div class="controls">
<label>Keep probability p <input class="p" max="1" min="0.1" step="0.1" style="width:150px" type="range" value="0.5"/><span class="po val">0.5</span></label>
<button class="rs">Resample mask</button>
<button class="av">Average 1000 masks</button>
</div>
<div class="legend">
<span><i style="background:#898781"></i>h (original)</span>
<span><i style="background:#2a78d6"></i>h-tilde (this draw)</span>
<span><i style="background:#eb6834"></i>mean over 1000 draws</span>
</div>
<canvas aria-label="Grouped bars for eight units: original activation, one dropout draw with dropped units at zero and kept units scaled by one over p, and the mean over 1000 draws which matches the original" class="cv" role="img"></canvas>
<p class="wnote out"></p>
</div>

## 4.3 What dropout does as regularization

**Derivation on a linear model.** Take $\hat y=\sum_jw_j\tilde x_j$ with dropout on the inputs, $\tilde x_j=r_jx_j/p$. The mean prediction is $\mathbb E[\hat y]=w^\top x$. With independent masks the variance is $\text{Var}(\hat y)=\sum_jw_j^2x_j^2\frac{1-p}p$. The expected squared error is squared bias plus variance:

$$
\mathbb E\big[(y-\hat y)^2\big]=(y-w^\top x)^2+\frac{1-p}{p}\sum_jw_j^2x_j^2.
$$

So dropout on a linear model is ordinary least squares plus an L2 penalty, scaled by $x_j^2$ so large-scale features are regularized more, with strength $(1-p)/p$ ($=1$ at $p=0.5$). In deep networks it is only approximately a penalty, but the intuition carries over: it discourages large weights that depend on a few units.

**Co-adaptation.** A unit that can rely on another being present can learn a fragile joint feature. Random removal forces each unit to be useful on its own and across many contexts.

**Ensemble view.** A layer of $N$ units has $2^N$ possible masks, each a thinned sub-network, all sharing weights. Training with dropout trains this huge family at once. The test-time identity network approximates the average of their predictions: exact for a linear layer, approximate once non-linearities are involved.

**Monte Carlo dropout.** Keep dropout on at inference and average $T$ stochastic passes. The spread is a rough uncertainty estimate.

## 4.4 Practice

- **Rates.** About $p=0.5$ (drop rate 0.5) for fully connected hidden layers and $p=0.8$ to $0.9$ on inputs. Transformers use drop rates around 0.1. Large pretraining runs often use none.
- **Not on every layer.** Convolutional layers share weights across positions and adjacent features are strongly correlated, so dropping single units helps little. Batch norm already adds noise. Dropout and batch norm together can clash, because dropout changes the activation variance between training and testing (Section 5).
- **Train versus eval.** Call `model.eval()` at inference or the network stays random. A classic bug.
- **Cost.** Training loss is noisier and convergence slower, so expect to train longer. Validation loss should improve, and the train-validation gap should shrink.

## 4.5 Assumptions and inductive bias

|  | Dropout |
|------------------------------------|------------------------------------|
| Assumes | the representation is redundant: useful information is spread over many units, so features should still work when some are missing |
| Bias it adds | a preference for distributed, robust features and smaller weights. It acts like multiplicative noise and an adaptive L2 penalty |
| Works best | large, over-parameterized fully connected networks with limited data |
| Fails or weak when | the network is small or already underfitting, with batch norm or in conv nets, or when features are tightly correlated so a dropped unit’s information still leaks through its neighbours |
| Cost | longer training, and care with train versus eval mode |

## 4.6 Check your understanding, with answers

**Q1.** With $p=0.8$, $h=(2,0,5,1,4)$, $r=(1,1,0,1,1)$: $\tilde h=\dfrac{(2,0,0,1,4)}{0.8}=(2.5,\ 0,\ 0,\ 1.25,\ 5)$. For unit 5 ($h_5=4$), $\tilde h_5$ is 5 with probability 0.8 and 0 with probability 0.2, so $\mathbb E[\tilde h_5]=0.8\cdot5=4=h_5$ and $\text{Var}(\tilde h_5)=h_5^2\frac{1-p}p=16\cdot0.25=4$. Check: $\mathbb E[\tilde h_5^2]=0.8\cdot25=20$ and $20-4^2=4$.

**Q2. Inverted versus non-inverted.** Inverted: the training expectation of the pre-activation is $\mathbb E[W\tilde h]=Wh$ and at test $z=Wh$. Non-inverted: training uses $W(r\odot h)$ with expectation $p\,Wh$, and at test $W(p\,h)=p\,Wh$. The expected pre-activation matches in both. Frameworks choose inverted because inference needs no change (the plain forward pass), the scaling is one cheap operation during training when you are already masking, and changing $p$ never touches deployment code.

**Q3. Implicit penalty** with $p=0.5$, $w=(2,1)$, $x=(1,3)$: $\frac{1-p}p\sum_jw_j^2x_j^2=1\cdot(2^2\cdot1^2+1^2\cdot3^2)=4+9=13$. Feature 2 contributes more (9 versus 4) although its weight is smaller, because the noise is multiplicative on $w_jx_j$: the variance contribution is $(w_jx_j)^2$, so a large input times its weight is a bigger noise source.

**Q4. Backward.** $\dfrac{\partial\mathcal L}{\partial h}=\dfrac rp\odot\dfrac{\partial\mathcal L}{\partial\tilde h}=\dfrac{(1,1,0,1,1)}{0.8}\odot(1,2,3,4,5)=(1.25,\ 2.5,\ 0,\ 5,\ 6.25)$. Unit 3 was dropped so its gradient is zero; kept units are scaled by $1/p=1.25$.

**Q5. Train loss up, validation loss down.** Expected, and good. The training loss is measured with the mask on, so it is a noisier, harder objective. The validation loss is computed in eval mode with dropout off, and a falling value means less overfitting, with a shrinking gap. (Evaluate the training loss in eval mode too, for a fair comparison.) If both go up: probably too much dropout and underfitting. Check the drop rate, that `model.eval()` is really called at validation, training length (dropout slows convergence), the interaction with batch norm, and model size.

**Q6. Interview.** *Why off at inference:* we want a deterministic prediction, and because of the $1/p$ scaling the expected activations already match, so the plain network approximates the average over all masks. *MC dropout:* leave dropout on, run $T$ stochastic forward passes, use the mean as the prediction and the spread as an uncertainty estimate. It has a Bayesian interpretation, though in practice the uncertainty is rough, sometimes poorly calibrated, and costs $T$ times the compute. *Conv nets with batch norm:* adjacent units are strongly correlated so a dropped unit’s information survives in its neighbours, convolutional weight sharing is already a strong regularizer, and batch norm adds its own noise. There is also a clash with batch norm: dropout changes the activation variance in training but not at test, so the running statistics saved by batch norm no longer match at inference (the “variance shift” problem).
