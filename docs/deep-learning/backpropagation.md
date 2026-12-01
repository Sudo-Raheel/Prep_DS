# 1. Backpropagation

## 1.1 Symbols

| Symbol | Name | Meaning |
|------------------------|------------------------|------------------------|
| $L$ | number of layers | layers are numbered $1,\dots,L$; layer 0 is the input |
| $l$ | layer index | $l=1,\dots,L$ |
| $n_l$ | width of layer $l$ | the number of units in layer $l$ ($n_0$ is the input size) |
| $x$ | input | a vector in $\mathbb R^{n_0}$ |
| $W^l$ | weight matrix | shape $n_l\times n_{l-1}$ (same as PyTorch `nn.Linear`: out, in) |
| $b^l$ | bias vector | shape $n_l$ |
| $z^l$ | pre-activation | $z^l=W^la^{l-1}+b^l$, the weighted sum before the non-linearity |
| $\varphi$ | activation function | the non-linearity (sigmoid, tanh, ReLU), applied elementwise |
| $a^l$ | activation | $a^l=\varphi(z^l)$; $a^0=x$ and the output is $a^L$ |
| $y$ | target | the label |
| $\mathcal L$ | loss | a single number measuring the error of $a^L$ against $y$. (Sections 2 onward use $L$ for the loss; here $L$ is the layer count, so the loss is $\mathcal L$.) |
| $\delta^l$ | error signal of layer $l$ | $\delta^l=\partial\mathcal L/\partial z^l$, the sensitivity of the loss to the pre-activation. This is the quantity backprop propagates |
| $\varphi'$ | derivative of the activation | slope of $\varphi$, applied elementwise |
| $\odot$ | elementwise (Hadamard) product | multiply entry by entry |
| $(\cdot)^\top$ | transpose | rows become columns |

If you use the row-vector convention ($a^l=a^{l-1}W^l$), every weight matrix below is transposed. The ideas are identical.

## 1.2 The forward pass

For $l=1,\dots,L$:

$$
z^l=W^la^{l-1}+b^l,\qquad a^l=\varphi(z^l).
$$

Then compute the loss $\mathcal L(a^L,y)$. All the $z^l$ and $a^l$ are stored, because the backward pass needs them.

## 1.3 What we want

The gradients $\partial\mathcal L/\partial W^l$ and $\partial\mathcal L/\partial b^l$ for every layer, so that an optimizer can update the parameters. The tool is the chain rule. The one idea is to define the error signal $\delta^l=\partial\mathcal L/\partial z^l$ and find a recursion for it that goes from the last layer to the first. That recursion is backpropagation.

## 1.4 The four equations, derived

**(BP1) The output layer.** Since $a^L=\varphi(z^L)$ acts elementwise, $z^L_j$ only affects $a^L_j$:

$$
\delta^L_j=\frac{\partial\mathcal L}{\partial a^L_j}\,\varphi'(z^L_j)\qquad\Longleftrightarrow\qquad\delta^L=\nabla_{a^L}\mathcal L\odot\varphi'(z^L).
$$

**(BP2) Moving back one layer.** The unit $z^l_j$ influences the loss only through the next layer’s pre-activations $z^{l+1}_k$, for every $k$. By the chain rule,

$$
\delta^l_j=\sum_k\frac{\partial\mathcal L}{\partial z^{l+1}_k}\frac{\partial z^{l+1}_k}{\partial z^l_j}=\sum_k\delta^{l+1}_k\,W^{l+1}_{kj}\,\varphi'(z^l_j),
$$

because $z^{l+1}_k=\sum_jW^{l+1}_{kj}\varphi(z^l_j)+b^{l+1}_k$. In vector form:

$$
\boxed{\delta^l=\big((W^{l+1})^\top\delta^{l+1}\big)\odot\varphi'(z^l).}
$$

**(BP3) The bias gradient.** Since $\partial z^l_j/\partial b^l_j=1$:

$$
\boxed{\frac{\partial\mathcal L}{\partial b^l}=\delta^l.}
$$

**(BP4) The weight gradient.** Since $z^l_j=\sum_kW^l_{jk}a^{l-1}_k+b^l_j$, we have $\partial z^l_j/\partial W^l_{jk}=a^{l-1}_k$, so

$$
\frac{\partial\mathcal L}{\partial W^l_{jk}}=\delta^l_j\,a^{l-1}_k\qquad\Longleftrightarrow\qquad\boxed{\frac{\partial\mathcal L}{\partial W^l}=\delta^l\,(a^{l-1})^\top.}
$$

This is an outer product: an $n_l$-vector times an $n_{l-1}$-vector gives an $n_l\times n_{l-1}$ matrix, the same shape as $W^l$.

**Why the transpose in BP2.** In the forward pass $W^{l+1}$ sends the $n_l$ values of layer $l$ to the $n_{l+1}$ values of layer $l+1$. Backward, each unit $j$ of layer $l$ collects the errors of every unit $k$ it fed, weighted by $W^{l+1}_{kj}$. That sum runs over $k$ with $j$ fixed, i.e. down a column of $W^{l+1}$, which is a row of $(W^{l+1})^\top$. More generally, backprop multiplies the incoming error by the transpose of each layer’s Jacobian. The shapes force it too: $(n_l\times n_{l+1})\cdot(n_{l+1})\to n_l$.

## 1.5 The output layer for common loss and activation pairs

The loss and the output activation often combine so that $\delta^L$ is very simple.

**Sigmoid output with binary cross-entropy.** $\mathcal L=-[y\ln a+(1-y)\ln(1-a)]$ with $a=\sigma(z)$ and $\sigma'(z)=a(1-a)$:

$$
\delta^L=\Big(-\frac ya+\frac{1-y}{1-a}\Big)a(1-a)=-y(1-a)+(1-y)a=a-y.
$$

**Softmax output with cross-entropy.** With $p_k=e^{z_k}/\sum_je^{z_j}$ and $\mathcal L=-\sum_jy_j\ln p_j$, use $\partial p_j/\partial z_k=p_j(\mathbb 1[j=k]-p_k)$:

$$
\frac{\partial\mathcal L}{\partial z_k}=-\sum_jy_j\big(\mathbb 1[j=k]-p_k\big)=-y_k+p_k\sum_jy_j=p_k-y_k.
$$

In both cases the error signal is **prediction minus target**. This also explains why cross-entropy trains well when the model is confidently wrong (Q2 below).

## 1.6 The algorithm

1.  **Forward:** compute and store $z^l,a^l$ for $l=1..L$, then $\mathcal L$.
2.  **Output error:** $\delta^L$ from BP1 (or $a^L-y$ for the pairs above).
3.  **Backward:** for $l=L-1,\dots,1$, compute $\delta^l$ from BP2.
4.  **Gradients:** $\partial\mathcal L/\partial W^l=\delta^l(a^{l-1})^\top$ and $\partial\mathcal L/\partial b^l=\delta^l$ for every layer.

Facts worth knowing:

- Backprop is **reverse-mode automatic differentiation**. It gets the gradient with respect to all parameters in a cost of about 2 to 3 times one forward pass (not once per parameter).
- It needs the stored activations, so memory grows with depth and batch size. **Gradient checkpointing** trades compute for memory by recomputing some activations.
- **Gradient check:** compare against finite differences, $\dfrac{\mathcal L(\theta+h)-\mathcal L(\theta-h)}{2h}$, to debug an implementation.
- With a minibatch, the gradient is the average over examples. $\delta^l$ becomes a matrix with one column per example.

## 1.7 Vanishing and exploding gradients

Unroll BP2 across many layers:

$$
\delta^l=D^l\,(W^{l+1})^\top D^{l+1}\,(W^{l+2})^\top\cdots D^{L-1}\,(W^{L})^\top\ \delta^L,\qquad D^k=\operatorname{diag}\big(\varphi'(z^k)\big).
$$

It is a product of Jacobians. If each factor has norm below 1 the product shrinks exponentially with depth (**vanishing**). If above 1, it grows exponentially (**exploding**). The sigmoid has $\varphi'\le0.25$, so each layer multiplies the signal by at most $0.25\,\lVert W\rVert$. This is why deep sigmoid networks were hard to train, and why ReLU, careful initialization, normalization, residual connections and gradient clipping matter. The same product appears across time steps in a recurrent network (Part 2).

Interactive figure: how the gradient reaching the first layer scales with depth for each activation.

<div class="widget" id="w-dl-vanish" markdown="0">
<div class="controls">
<label>Weight size |w| <input class="w" max="4" min="0.5" step="0.1" style="width:150px" type="range" value="1.5"/><span class="wv val">1.5</span></label>
<label>Depth <input class="d" max="30" min="1" step="1" style="width:150px" type="range" value="10"/><span class="dv val">10</span></label>
</div>
<div class="legend">
<span><i style="background:#2a78d6"></i>sigmoid: factor 0.25 |w| per layer</span>
<span><i style="background:#eb6834"></i>tanh or active ReLU (best case): factor |w| per layer</span>
</div>
<canvas aria-label="Log10 of the gradient scale versus layer depth for sigmoid and for tanh or ReLU, with a flat line where the gradient neither shrinks nor grows" class="cv" role="img"></canvas>
<div class="metrics">
<div><span>sigmoid, gradient scale at this depth</span><b class="m1">-</b></div>
<div><span>tanh / ReLU best case</span><b class="m2">-</b></div>
</div>
<p class="wnote">Idealized: every layer is treated as one scalar weight |w| with the activation slope at its maximum (0.25 for sigmoid, 1 for tanh and active ReLU). Real networks have matrices, so the product is governed by singular values, but the exponential behaviour is the same.</p>
</div>

## 1.8 Assumptions and inductive bias

|  | Backpropagation with a feed-forward network |
|------------------------------------|------------------------------------|
| Assumes | the model is a composition of differentiable (or sub-differentiable) functions, so the chain rule applies. The loss is a smooth enough function of the parameters for gradients to be informative |
| Bias it adds | none by itself, since backprop only computes gradients exactly. The inductive bias comes from the architecture (depth, width, activation) and the optimizer. Depth biases towards compositional, hierarchical features |
| Fails when | gradients vanish or explode, activations saturate (sigmoid and tanh tails), ReLU units die (always negative input, zero gradient), or non-differentiable steps (argmax, hard thresholds) block the signal |
| Gives only | a local descent direction. It says nothing about reaching a global minimum |

## 1.9 Check your understanding, with answers

**Q1. Shapes.** An MNIST-style network 784 → 128 → 10. Give the shapes of $W^1,b^1,a^1,W^2,\delta^2,\delta^1,\partial\mathcal L/\partial W^1$.

With $W^l$ of shape $n_l\times n_{l-1}$: $W^1$ is $128\times784$, $b^1$ and $a^1$ have 128 entries, $W^2$ is $10\times128$, $\delta^2$ has 10 entries, $\delta^1$ has 128, and $\partial\mathcal L/\partial W^1=\delta^1(a^0)^\top$ is $128\times784$, the same as $W^1$. (In the row-vector convention these are all transposed, e.g. $784\times128$.) The rule: a gradient always has the shape of the thing it is the gradient of.

**Q2. Sigmoid output with squared error.** With $\mathcal L=\tfrac12(a-y)^2$ we get $\partial\mathcal L/\partial a=a-y$, and $\varphi'(z)=a(1-a)$ for the sigmoid, so by BP1

$$
\delta^L=(a-y)\,a(1-a).
$$

Cross-entropy gives $\delta^L=a-y$, so squared error carries an **extra factor $a(1-a)\le\tfrac14$**, which goes to 0 when the output saturates near 0 or 1. Example with $y=1$ and a badly wrong $a=0.01$: cross-entropy gives $\delta=-0.99$; squared error gives $-0.99\times0.0099=-0.0098$, about 100 times smaller. A confidently wrong sigmoid output barely learns under squared error.

**Q3. Why the transpose?** See the paragraph after BP4: each unit collects errors from the units it fed, which is a column of $W^{l+1}$, and the Jacobian-transpose view makes the shapes work.

**Q4. Flipping the sign of $W^2_2$.** In a worked 2-hidden-unit example with sigmoid units (hidden-unit derivatives $\varphi'(z^1)=(0.2286,\ 0.25)$, hidden activation of unit 2 equal to 0.5), changing the output weights from $W^2=(0.5,-0.4)$ to $(0.5,+0.4)$ also changes the forward pass, so everything was recomputed. The target is $y=1$ and the loss is cross-entropy, so $\delta^2=a^2-y$.

|                       | $W^2=(0.5,-0.4)$ | $W^2=(0.5,+0.4)$ |
|-----------------------|-----------:|-----------:|
| $z^2$            |     0.3228 |     0.7228 |
| prediction $a^2$ |     0.5800 |     0.6732 |
| $\delta^2$            | $-0.4200$ | $-0.3268$ |
| $\delta^1=(W^2)^\top\delta^2\odot\varphi'(z^1)$            | $(-0.0480,\ 0.0420)$ | $(-0.0374,\ -0.0327)$ |

The second entry of $\delta^1$ flips sign. The error reaching hidden unit 2 is $W^2_2\,\delta^2\,\varphi'(z^1_2)$. With $W^2_2=-0.4$ it was positive. With $+0.4$ it is negative, because now both hidden units push the output up and the target is 1, so both receive the signal “increase”. The magnitudes shrink because the prediction is now closer to the target.
