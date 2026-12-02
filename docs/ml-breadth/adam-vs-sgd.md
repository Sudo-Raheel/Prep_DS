# Mock Q5. How does Adam work, and why is it often better than SGD?

*Taught step by step.* For the interactive version see [SGD vs Adam](../deep-learning/sgd-vs-adam.md).

Symbols: $\theta$ (theta) the weights; $L$ the loss; $g_t$ the gradient at step $t$ (for each weight separately), computed on a mini-batch; $\eta$ (eta) the learning rate; $t$ the step number. **SGD** is stochastic gradient descent.

## Step 1: plain SGD

$$\theta_t=\theta_{t-1}-\eta\,g_t.$$

Three weak spots:

1. *Noise:* a mini-batch gradient is only an estimate, so it jumps around.
2. *Ravines:* if the loss is steep in one direction and shallow in another, SGD bounces across the steep direction and crawls along the shallow one.
3. *One learning rate for everything:* every weight gets the same $\eta$.

### Why SGD bounces (two separate causes)

**Cause 1: geometry (no noise needed).** Toy loss $L=10a^2+0.1b^2$, with two weights $a$ and $b$. Slopes: $20a$ and $0.2b$. The steepness of the slope is the **curvature**: 20 for $a$ and 0.2 for $b$ (ratio 100 to 1). With $\eta=0.09$ starting at $a=1,\ b=1$:

- new $a=a(1-0.09\cdot20)=-0.8a$, so $a$ goes $1,-0.8,0.64,-0.51,\dots$ It jumps across the valley floor each step.
- new $b=b(1-0.09\cdot0.2)=0.982b$, so after 4 steps $b$ is still about 0.93.

Shrinking $\eta$ stops the bouncing but makes $b$ crawl even slower. The steepest direction caps $\eta$ (roughly $\eta<2/\text{largest curvature}$), while progress in the flattest direction scales with $\eta\times$ its small curvature.

**Cause 2: mini-batch noise.** The loss landscape over the full dataset is smooth; the gradient we use is a noisy estimate from a small batch (say 32 examples), so its direction wobbles. Smaller batches mean more wobble.

**Full-batch gradient descent** has no mini-batch noise but still bounces in ravines (cause 1 is purely geometric). SGD has both. SGD is used mainly because a full gradient needs a pass over all the data per step, which is too slow and memory-hungry at billions of events. Its noise can also help escape sharp minima.

## Step 2: momentum (first moment)

$$m_t=\beta_1 m_{t-1}+(1-\beta_1)g_t,\qquad \theta_t=\theta_{t-1}-\eta\,m_t.$$

- $m_t$ is an exponential moving average of the gradients (the "first moment", the mean gradient). $\beta_1$ (beta one) is about 0.9 and sets how slowly it forgets; with 0.9 it roughly averages the last 10 gradients ($1/(1-\beta_1)$).
- **Why it helps.** In the steep direction the gradients alternate $+,-,+,-$, so averaging cancels the bounce. Random batch noise has random signs, so it cancels too. The consistent pull in the shallow direction adds up. Picture a heavy ball rolling downhill. We still compute a fresh gradient each step; the average just mixes it with the past.

## Step 3: RMSprop (root mean square propagation)

The second idea: use a different step size per weight, based on how large its gradients have been.

$$v_t=\beta_2 v_{t-1}+(1-\beta_2)g_t^2,\qquad \theta_t=\theta_{t-1}-\eta\,\frac{g_t}{\sqrt{v_t}+\varepsilon}.$$

- $g_t^2$ is the squared gradient (per weight). $v_t$ is its moving average (the "second moment"). $\beta_2$ (beta two) is about 0.999. $\varepsilon$ is about $10^{-8}$.
- **Why square.** A plain average of $+20,-18,+19,-21$ is 0, which hides that these gradients are huge. Squares are all positive and cannot cancel: the average of squares is about 381, and the square root, about 19.5, gives the typical size (root mean square) in the gradient's own units. The absolute value would work too, but squaring is smooth and easy to differentiate.
- **What the division does.** It shrinks the step for steep, big-gradient weights (calms the bouncing) and enlarges it for shallow, small-gradient weights (stops the crawling), so one $\eta$ can serve all of them. It tracks each weight separately (the axes), and gradient size is only a cheap proxy for curvature.
- Why not use curvature directly (the Hessian)? See [below](#why-second-order-methods-the-hessian-are-not-used).

## Step 4: Adam (adaptive moment estimation)

Adam is momentum, plus RMSprop, plus bias correction.

$$m_t=\beta_1m_{t-1}+(1-\beta_1)g_t,\qquad v_t=\beta_2v_{t-1}+(1-\beta_2)g_t^2$$

$$\hat m_t=\frac{m_t}{1-\beta_1^t},\qquad \hat v_t=\frac{v_t}{1-\beta_2^t}$$

$$\theta_t=\theta_{t-1}-\eta\,\frac{\hat m_t}{\sqrt{\hat v_t}+\varepsilon}$$

Defaults: $\eta=0.001$, $\beta_1=0.9$, $\beta_2=0.999$, $\varepsilon=10^{-8}$.

- **Direction** comes from the smoothed gradient (momentum). **Per-weight step size** comes from dividing by the root mean square gradient.
- **The ratio $\hat m/\sqrt{\hat v}$ is a consistency (signal-to-noise) score.** Steady gradients give about $\pm1$, sign-flipping gradients give about 0, so each weight moves roughly at most $\eta$ per step (a rough bound, not strict). Check: gradients $+1,+1,+1,+1$: average 1, typical size 1, ratio 1. Gradients $+1,-1,+1,-1$: average 0, typical size 1, ratio 0.
- **Relation to variance:** average of $g^2$ = variance + (average of $g$)$^2$. When the average gradient is near zero, $\sqrt v$ behaves like the standard deviation, so $m/\sqrt v$ is like mean over standard deviation.

### Why the bias correction

Both averages start at zero, which is a made-up value. At step 1 with $\beta_1=0.9$, 90% of the weight sits on the fake zero and only 10% on the real gradient, so $m_1=0.1g$ instead of $g$. The fix is to divide by the total weight actually placed on real data: at $t=1$ it is $0.1=1-0.9^1$; at $t=2$ the real weights are 0.09 and 0.1, adding up to $0.19=1-0.9^2$. That is where $1-\beta_1^t$ comes from; the same logic applies to $v$ with $\beta_2$.

For $m$ the uncorrected value is too small. For $v$ it goes the other way: $v_1=0.001g^2$, so $\sqrt{v_1}\approx0.032|g|$ and dividing by it inflates the step. Uncorrected at step 1 the step would be about $3\eta$; corrected it is exactly $\eta\,g/|g|=\pm\eta$. (It is a sign step, not plain SGD.) The correction fades as $t$ grows.

### Why Adam often beats SGD early

1. Different layers have gradients of very different sizes; Adam gives each weight a step of about $\eta$.
2. Rare features (an embedding for a device seen in 1 of 10,000 events) have a small $v$, so when their gradient arrives the step is relatively larger. A single spike gives a ratio of $(1-\beta_1)/\sqrt{1-\beta_2}=0.1/0.0316\approx3.2$, so about $3.2\eta$, a bounded jump. (Correction: plain SGD does move a rare weight by $\eta\times$ gradient on each appearance, but it appears rarely; Adam amplifies each appearance relative to frequent weights.)
3. Flat regions: the gradient and the RMS are both tiny, so the step stays near $\eta$.
4. Less tuning: $\eta=0.001$ works for many problems.

**Cost:** two extra numbers per weight ($m$ and $v$), so extra memory. The large steps on rare weights can cause some jumpiness, which is one reason for **learning-rate warm-up** (small $\eta$ at first, raised over the first steps) while the $v$ estimates are still unreliable.

**Adam is robust to gradient spikes.** With SGD a spike of 20 gives a step of $20\eta$, which can overshoot and bounce with growing size; Adam caps it at about $3\eta$. In SGD training this is handled by **gradient clipping** (rescale the gradient if its overall size exceeds a threshold), the standard fix for exploding gradients.

## Why second-order methods (the Hessian) are not used

The **Hessian** is the matrix of second derivatives: entry $(i,j)$ says how the slope of weight $i$ changes when weight $j$ moves. With $n$ weights, the gradient has $n$ numbers and the Hessian has $n\times n$ (symmetric, so about half unique, still of order $n^2$). Here $n$ counts weights, not input features.

- **Storage.** $n=10^6$ weights: gradient about 4 MB; Hessian $10^{12}$ numbers, about 4 terabytes.
- **Computing.** Backpropagation gives the full gradient for a few forward passes, independent of $n$. A full Hessian needs about $n$ gradient-like computations (a finite-difference column: nudge weight $j$ by a tiny $h$, recompute the gradient, subtract, divide by $h$).
- **Using it (Newton's method).** Solving $Hd=g$ costs about $n^3$ operations. For $n=10^6$ that is $10^{18}$ operations, about 12 days per step at $10^{12}$ operations per second.

Hence deep learning uses first-order methods (SGD, Adam). Approximations such as L-BFGS exist but are rarely used for large networks (low on your checklist).

## Class weighting vs oversampling: the gradient question

Symbols: $\alpha$ (alpha) the class weight on the minority class (for example 1000); $\ell$ the per-example loss; $g$ its gradient; $p$ the minority fraction (for example 1%).

- **Class weighting.** Each minority example's gradient is multiplied by $\alpha$. Most batches have no minority example; a batch with one gets a gradient about 1000 times larger from it, which dominates the step. That is mostly normal steps with occasional huge spikes. With plain SGD this means overshoot and bouncing, so you need a much lower learning rate.
- **Oversampling.** Repeat the minority examples $\alpha$ times. Each copy has a normal gradient $g$, but there are many more copies, spread across batches, so every batch has a few minority examples and steps are smooth.
- **Same average, different noise.** Both give an average minority gradient of about $\alpha p\,g$. The variance of weighting is about $\alpha^2g^2p$; of oversampling about $\alpha p\,g^2$. The ratio is about $\alpha$, so with $\alpha=1000$ weighting has roughly 1000 times the gradient noise.
- **Trade-off.** Oversampling repeats the same minority points, which invites memorization (SMOTE-type variants exist). Weighting has no duplicates but a noisy gradient. Heavy re-weighting also distorts calibration.
- **Under Adam.** $v$ is built from squared gradients, so a weight of 1000 scales $g^2$ by $10^6$ and Adam divides it back down. Spikes are capped at about $3\eta$. Caveat: for a weight shared by both classes with $p=1\%$ and $\alpha=1000$, $v\approx p\alpha^2g^2=10^4g^2$, so $\sqrt v\approx100g$ and a normal majority gradient gives a step of about $0.01\eta$, i.e. learning from the majority slows about 100 times. Adam stabilizes training, but through a side effect that shrinks the majority class's influence, so moderate weights, oversampling, or a combination are safer.

See [Imbalanced data](imbalanced-data.md) for the resampling methods themselves.

## SGD vs Adam on generalization

- **Observation.** In many image tasks with convolutional networks, well-tuned SGD with momentum often ends with slightly better test performance than Adam, though Adam trains faster and needs less tuning.
- **A leading (not settled) explanation: flat vs sharp minima.** A sharp minimum is a narrow, deep dip where a small weight change raises the loss a lot; test data acts like a small shift of the loss surface, so sharp minima do worse on new data. SGD's noise tends to bounce it out of sharp dips into flat ones, while Adam's per-weight rescaling changes which solutions it reaches.
- **Do not say** "SGD doesn't overfit, Adam does." Both can overfit; the difference is modest and depends on the task and tuning. For transformers, Adam-type optimizers (AdamW) are standard.

!!! tip "Interview answer"
    "Adam trains faster and needs less tuning. SGD with momentum sometimes generalizes slightly better, possibly because of flatter minima, but neither prevents overfitting; regularization, data and early stopping do."

## AdamW (one sentence is enough)

"It applies weight decay directly to the weights instead of through the adaptive step, so every weight is decayed equally." The reason: adding an L2 penalty to the loss puts $\lambda\theta$ into the gradient, which then gets divided by $\sqrt{\hat v}$, so weights with large gradient histories are regularized less. AdamW's update is

$$\theta_t=\theta_{t-1}-\eta\,\frac{\hat m_t}{\sqrt{\hat v_t}+\varepsilon}-\eta\lambda\,\theta_{t-1}.$$

**Assumptions and inductive bias (Adam).** Assumes per-weight gradient scale is a useful proxy for how big each weight's step should be, and that recent gradient history is informative. Biases training toward similar movement speed in every weight, which can reach different (sometimes sharper) solutions than SGD.
