# 3. Bayes' theorem

Topic 2 goes forward (from the group to the outcome). Bayes' theorem goes backward (from the observed outcome to the group it probably came from). It is the exact formula that converts P(B|A) into P(A|B).

## Derivation

The multiplication rule works in both directions: P(A∩B) = P(B|A) P(A) = P(A|B) P(B). Set them equal and divide by P(B) (requires P(B) \> 0):

$$
P(A\mid B)=\frac{P(B\mid A)\,P(A)}{P(B)}
$$

**Full form with a partition** (Topic 2 supplies the denominator):

$$
P(A_i\mid B)=\frac{P(B\mid A_i)\,P(A_i)}{\sum_j P(B\mid A_j)\,P(A_j)}
$$

## The four named parts

| Name       | Symbol  | Meaning                                           |
|------------|---------|---------------------------------------------------|
| Prior      | P(A)    | belief about the group before seeing the data     |
| Likelihood | P(B&#124;A) | how likely the observed data is if the group is A |
| Evidence   | P(B)    | how likely the data is overall (the denominator)  |
| Posterior  | P(A&#124;B) | belief about the group after seeing the data      |

In words: posterior = prior × likelihood / evidence, or posterior ∝ prior × likelihood (the evidence is a normalising constant that makes posteriors sum to 1). Groups that would have made the data more likely get their weight multiplied by a bigger factor.

## Seven-step procedure

1.  Identify the partition (the possible causes or groups).
2.  Write the priors P(Aᵢ).
3.  Write the likelihoods P(B|Aᵢ) for the observed outcome B.
4.  Multiply prior × likelihood for each group (the joint probabilities, i.e. the tree's path probabilities).
5.  Add them to get P(B) (law of total probability).
6.  Divide each joint by the total to get each posterior.
7.  Check that the posteriors sum to 1.

## Worked example 1: which machine? (continuing Topic 2)

Priors 0.5, 0.3, 0.2; defect rates 0.01, 0.02, 0.05. Joints: 0.005, 0.006, 0.010. Evidence P(defective) = 0.021. Posteriors given a defective item: M₁ = 5/21 ≈ 0.238, M₂ = 6/21 ≈ 0.286, M₃ = 10/21 ≈ 0.476 (sum 1). M₃ rises from a 20% prior to about 48% because it is the machine most likely to produce a defect; M₁ falls from 50% to 24%: the likelihood outweighs the prior. (Move the sliders in the Topic 2 chart to see this.)

## Worked example 2: which urn?

Urn I (3 red, 2 blue), Urn II (1 red, 4 blue), fair coin picks the urn. Ball is red. Joints: 0.3 and 0.1; evidence 0.4. P(Urn I given red) = 0.3/0.4 = **0.75**, P(Urn II given red) = **0.25**. Red is three times as likely under Urn I, so 50/50 becomes odds 3:1.

## Worked example 3: two-headed coin, sequential updating

A bag holds a fair coin and a two-headed coin; pick one at random and flip. After one head: joints 0.5 × 1 = 0.5 (two-headed) and 0.5 × 0.5 = 0.25 (fair); evidence 0.75; P(two-headed given H) = **2/3**. Use that posterior as the new prior for flip 2 (another head): joints (2/3)(1) = 2/3 and (1/3)(1/2) = 1/6; evidence 5/6; P(two-headed given HH) = **4/5**. After three heads it is 8/9. Check from the start: 0.5/(0.5 + 0.5·(1/2)²) = 4/5. Yesterday's posterior is today's prior (this needs the flips independent given the coin; see Topic 4).

<div class="pbviz" data-viz="bayes" markdown="0"></div>

## The base-rate problem (classic interview question)

A condition affects 0.1% of cases. A test is "95% accurate". A case tests positive. What is the probability it truly has the condition?

**Step 0: state the ambiguity.** "95% accurate" is vague. Assume sensitivity = P(positive given condition) = 95% and specificity = P(negative given no condition) = 95%, so the false-positive rate is 5%.

**Method A, formula.** Prior 0.001. Joints: 0.001 × 0.95 = 0.00095 (condition and positive); 0.999 × 0.05 = 0.04995 (no condition and positive). Evidence = 0.0509. Posterior = 0.00095/0.0509 ≈ **1.87%**.

**Method B, natural frequencies** (best to explain aloud). Of 1,000,000 cases: 1,000 have the condition and 950 test positive; 999,000 do not and 5% of them, 49,950, test positive anyway. Positives = 50,900. Fraction truly positive = 950/50,900 ≈ **1.87%**.

**Method C, odds form.** Prior odds = 0.001/0.999 ≈ 1/999. Likelihood ratio = TPR/FPR = 0.95/0.05 = 19. Posterior odds = 19/999. Probability = odds/(1 + odds) ≈ **1.87%**.

!!! note ""
    **Why it feels wrong but is right:** the 5% false-positive rate is applied to 999,000 healthy cases, which swamps the 950 true ones. When the base rate is tiny, most positives are false. Accuracy is a misleading metric on imbalanced data; report precision, recall and cost-weighted metrics.

**Posterior versus prevalence** (sensitivity 95%, false-positive rate 5%):

| Prevalence | P(condition given positive) |
|------------|-----------------------------|
| 0.1%       | 1.9%                        |
| 1%         | 16.1%                       |
| 5%         | 50.0%                       |
| 10%        | 67.9%                       |
| 50%        | 95.0%                       |

**Follow-ups interviewers ask:**

- Specificity 99.9% instead (false-positive rate 0.1%)? False positives = 999, precision = 950/1949 ≈ **48.7%**. A small change in the false-positive rate matters a lot when negatives are abundant.
- A negative result? P(condition given negative) = 0.05 × 0.001 / (0.05 × 0.001 + 0.95 × 0.999) ≈ 0.00005/0.9491 ≈ **0.0053%**.
- Two independent positives? Multiply the odds by 19 twice: 361/999 ≈ 0.361, so **≈ 26.5%**. This needs the tests to be independent given the true status (conditional independence), often violated in practice.
- Prior shift (prevalence rises to 1%)? The likelihood ratio stays the same; only the prior odds change.

!!! warning "Pitfalls"
    - Base-rate neglect: reading P(positive given condition) as P(condition given positive).
    - Prosecutor's fallacy: 'the chance of this evidence if innocent is 1 in 10,000' is not 'the chance of innocence given the evidence is 1 in 10,000'.
    - Forgetting the full denominator (all routes to B, including the false-positive route).
    - Using a partition that is not one.
    - Not checking that posteriors sum to 1.
    - Treating vague 'accuracy' as both sensitivity and specificity.
    - Updating twice on the same evidence, or treating dependent tests as independent.

## Checkpoint

- Derive Bayes from the multiplication rule in two lines.
- Name prior, likelihood, evidence, posterior in any problem.
- Run the seven steps including the sum check.
- Solve the base-rate problem two ways and explain why the answer is low.
- Explain why P(A|B) ≠ P(B|A).

## Practice problems with solutions

Method: the seven steps. Joint = prior × likelihood, evidence = sum of joints, posterior = joint / evidence.

??? question "Problem 1 (spam filter)"
    30% of emails are spam. 'free' appears in 60% of spam and 5% of non-spam. Given 'free': joints 0.3 × 0.6 = 0.18 and 0.7 × 0.05 = 0.035; evidence 0.215; P(spam given 'free') = **36/43 ≈ 0.837**.

??? question "Problem 2 (three coins)"
    Fair coin, 0.8-coin, 0.2-coin, each 1/3.

    \(a\) One flip is heads. Likelihoods 0.5, 0.8, 0.2 sum to 1.5 (the 1/3 cancels): posteriors **1/3, 8/15 ≈ 0.533, 2/15 ≈ 0.133** (sum 1).

    \(b\) Three heads (flips independent given the coin): likelihoods p³ = 0.125, 0.512, 0.008, sum 0.645; posteriors **≈ 0.194, 0.794, 0.012**.

    \(c\) Next flip heads: weights from (b): 0.194(0.5) + 0.794(0.8) + 0.012(0.2) ≈ **0.734** (versus 0.5 before any flips).

    **Part (a) written out fully for the fair coin** (Bayes with every piece named). Let F = fair coin, H = heads. **Prior:** P(F) = 1/3. **Likelihood:** P(H|F) = 0.5. **Evidence:** P(H) = (0.5)(1/3) + (0.8)(1/3) + (0.2)(1/3) = 1.5/3 = 0.5. **Posterior:** P(F|H) = (0.5 × 1/3)/0.5 = **1/3**.

    The posterior equals the prior because the fair coin's likelihood (0.5) equals the evidence (0.5), so the ratio P(H|F)/P(H) = 1. A coin whose likelihood is above the evidence goes up (0.8-coin: factor 1.6, from 1/3 to 8/15); below goes down (0.2-coin: factor 0.4, from 1/3 to 2/15).

??? question "Problem 3 (different sensitivity and specificity)"
    Prevalence 2%, sensitivity 90%, specificity 97%.

    \(a\) Joints 0.02 × 0.90 = 0.018 and 0.98 × 0.03 = 0.0294; evidence 0.0474; P(disease given positive) = **≈ 0.380**.

    \(b\) Joints 0.02 × 0.10 = 0.002 and 0.98 × 0.97 = 0.9506; evidence 0.9526; P(disease given negative) = **≈ 0.21%**.

    \(c\) Of 100,000: 2,000 diseased (1,800 positive); 98,000 healthy (2,940 positive); 1,800/4,740 ≈ **0.380**. About 62% of positives are false alarms because the disease is rare.

??? question "Problem 4 (Monty Hall via Bayes)"
    You pick door 1; the host (who knows) opens a goat door, choosing randomly if he has a choice; he opens door 3. Likelihood he opens door 3: car at 1 gives 1/2, car at 2 gives 1 (forced), car at 3 gives 0. Joints (1/3 prior each): 1/6, 1/3, 0; evidence 1/2. P(car at 1) = **1/3**, P(car at 2) = **2/3**. Switching doubles your chance because the host's choice is informative.

??? question "Problem 5 (draws without replacement)"
    Bag A: 5 red, 3 blue. Bag B: 2 red, 6 blue. Bag chosen equally.

    \(a\) First ball red: likelihoods 5/8 and 2/8; P(A) = **5/7 ≈ 0.714**.

    \(b\) Both red: A gives (5/8)(4/7) = 20/56, B gives (2/8)(1/7) = 2/56; P(A) = 20/22 = **10/11 ≈ 0.909**.

??? question "Problem 6 (two detectors)"
    Defect rate 0.5%; each detector flags a defective unit with probability 0.80 and a good unit with 0.04; outputs independent given the unit's status.

    \(a\) One flag: 0.005 × 0.80 = 0.004 versus 0.995 × 0.04 = 0.0398; P = 0.004/0.0438 ≈ **0.0913**.

    \(b\) Both flag: 0.005 × 0.64 = 0.0032 versus 0.995 × 0.0016 = 0.001592; P = **≈ 0.668**.

    \(c\) One flags, one does not: 0.005 × 0.80 × 0.20 = 0.0008 versus 0.995 × 0.04 × 0.96 = 0.038208; P = **≈ 0.0205**.

    Odds check: LR for a flag = 20, for a non-flag = 0.2/0.96 ≈ 0.208; prior odds 1/199. If the detectors share failure modes, (b) is overstated.
