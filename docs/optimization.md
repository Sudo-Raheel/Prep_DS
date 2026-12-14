# Optimization

!!! warning "TO DO"
    This page is an outline. Content not written yet. Each section lists the topics it should cover.

## 1. The optimization problem

- Objective function, decision variables, constraints
- Minimizing a loss vs maximizing a likelihood (same problem, flipped sign)
- Global vs local minima, stationary points, saddle points
- Why ML is mostly optimization: training = minimizing an empirical loss over parameters

**TO DO**

## 2. Calculus toolkit

- Derivative, partial derivative, gradient (direction of steepest ascent)
- Chain rule (the basis of backpropagation)
- Jacobian and Hessian: what each one is and its shape
- Taylor expansion to first and second order (where gradient descent and Newton steps come from)
- First-order and second-order conditions for a minimum
- Gradients worth knowing by heart: linear function, quadratic, MSE, sigmoid, log loss

**TO DO**

## 3. Convexity

- Convex sets and convex functions: definition and picture
- Tests: second derivative / Hessian positive semi-definite
- Local minimum = global minimum, and why that matters
- Convex in the parameters: linear regression, logistic regression, SVM
- Non-convex: neural networks, k-means, Gaussian mixtures
- Strong convexity and a unique minimizer
- Operations that preserve convexity (sums, max, composition with a linear map)

**TO DO**

## 4. Gradient descent

- The update rule θ ← θ − η∇L(θ), and where it comes from
- Learning rate: too small, too large, divergence
- Convergence on a quadratic; condition number and the zig-zag problem
- Why feature scaling speeds up gradient descent
- Learning-rate schedules: decay, warm-up
- Stopping criteria
- Batch vs stochastic vs mini-batch gradient descent; noise as a feature
- Subgradients for non-differentiable points (hinge loss, L1, ReLU)

**TO DO**

## 5. Second-order methods

- Newton's method: step −H⁻¹g, and why it is the minimum of the local parabola
- Link to gradient boosting: leaf value −G/H (see Gradient boosting)
- Newton / IRLS for logistic regression
- Cost of the Hessian and why deep learning avoids it
- Quasi-Newton: BFGS and L-BFGS

**TO DO**

## 6. Momentum and adaptive optimizers

- Momentum and Nesterov momentum
- AdaGrad and RMSProp: per-parameter step sizes
- Adam: first and second moment estimates, bias correction
- AdamW and weight decay vs L2 penalty
- Gradient clipping
- When SGD with momentum beats Adam, and vice versa (see SGD vs Adam)

**TO DO**

## 7. Optimization in deep networks

- Non-convex loss: local minima vs saddle points, which one is the real problem
- Vanishing and exploding gradients
- Weight initialization
- How normalization layers and residual connections help optimization
- Flat vs sharp minima and generalization
- Large-batch training and the learning-rate scaling rule

**TO DO**

## 8. Regularization

- Penalty form vs constraint form (the two views of the same thing)
- L2 (ridge): shrinks weights, closed form, effect on correlated features
- L1 (lasso): sparsity, geometry of the diamond vs the ball
- Elastic net
- Bayesian view: Gaussian prior gives L2, Laplace prior gives L1 (link to MLE and MAP)
- Early stopping, dropout and data augmentation as regularizers
- Choosing the strength λ by cross-validation

**TO DO**

## 9. Constrained optimization

- Equality constraints and Lagrange multipliers: the geometric idea (gradients parallel)
- Inequality constraints and the KKT conditions
- Complementary slackness and what it says about active constraints
- The Lagrangian dual, weak and strong duality
- Meaning of a multiplier (the price of a constraint)
- Worked examples: maximum entropy, regularization as a constraint, the SVM dual (see SVM)

**TO DO**

## 10. Special problem types and solvers

- Least squares: normal equations and when to avoid inverting XᵀX
- Linear programs and quadratic programs
- Coordinate descent (used for lasso)
- Proximal gradient and soft-thresholding for L1
- Expectation-maximization as alternating optimization

**TO DO**

## 11. Optimization inside common models

- Linear regression: closed form vs gradient descent
- Logistic regression: convex, no closed form, gradient p − y
- SVM: hinge loss, subgradient, QP and dual
- k-means: Lloyd's algorithm as alternating minimization, local minima
- Gradient boosting: gradient descent in function space
- Neural networks: backpropagation plus SGD or Adam

**TO DO**

## 12. Interview questions to rehearse

- Why is logistic regression's loss convex but a neural network's is not?
- What goes wrong when the learning rate is too high or too low?
- Why does feature scaling matter for gradient descent?
- Gradient descent vs Newton's method: when would you use each?
- Why does L1 give sparse solutions and L2 does not?
- Explain Adam in one minute. Why AdamW?
- What are KKT conditions and where do they appear in an SVM?
- Saddle points vs local minima in deep learning
- Why does SGD generalize well despite noisy gradients?
- Derive the gradient of logistic loss

**TO DO**

## 13. Summary sheet

- One-page recap of formulas and one-liners

**TO DO**
