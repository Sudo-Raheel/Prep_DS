# 2. Law of total probability and tree diagrams

When you do not know P(B) directly but know how B behaves inside each of several groups and how big each group is, the law of total probability combines them: P(B) is a weighted average of the conditional probabilities.

## Partitions

Events A₁, A₂, …, Aₙ form a **partition** if they are **mutually exclusive** (no two can happen together) and **exhaustive** (at least one must happen). Exactly one happens, so P(A₁) + … + P(Aₙ) = 1. Examples: {even, odd}; {machine 1, machine 2, machine 3}; {A, Aᶜ} for any event A (the simplest and most used).

## The law

$$
P(B)=\sum_i P(B\mid A_i)\,P(A_i)
$$

**Where it comes from:** (1) because exactly one Aᵢ happens, B splits into non-overlapping pieces B∩A₁, …, B∩Aₙ; (2) the pieces do not overlap, so probabilities add: P(B) = Σ P(B∩Aᵢ); (3) apply the multiplication rule from Topic 1 to each piece: P(B∩Aᵢ) = P(B|Aᵢ) P(Aᵢ).

**Weighted-average view:** the weights P(Aᵢ) are non-negative and sum to 1. Two sanity checks: P(B) must lie between the smallest and largest P(B|Aᵢ), and it is pulled toward the group with the biggest weight.

## Tree diagrams (rules)

- First-level branch = a group Aᵢ labelled P(Aᵢ). Second-level branch = the outcome given the group, labelled with the conditional probability.
- **Multiply along a path** (multiplication rule). **Add across paths** that lead to the event you want (law of total probability).
- Branches leaving any node must sum to 1 (a built-in error check).

## Worked example 1: three machines

| Machine | Share of output | Defect rate |
|---------|-----------------|-------------|
| M₁      | 50%             | 1%          |
| M₂      | 30%             | 2%          |
| M₃      | 20%             | 5%          |

| Path              | Calculation | Probability |
|-------------------|-------------|-------------|
| M₁ then defective | 0.5 × 0.01  | 0.005       |
| M₂ then defective | 0.3 × 0.02  | 0.006       |
| M₃ then defective | 0.2 × 0.05  | 0.010       |

P(defective) = 0.005 + 0.006 + 0.010 = **0.021 = 2.1%**. Sanity checks: it lies between 1% and 5%; it is not the plain average 2.67% because M₁ makes half the output; M₃ makes only 20% of output but contributes 0.010 of 0.021, almost half the defects.

<div class="pbviz" data-viz="machines" markdown="0"></div>

## Worked example 2: two urns

Urn I has 3 red and 2 blue; Urn II has 1 red and 4 blue. A fair coin picks the urn, then one ball is drawn. P(red) = (3/5)(1/2) + (1/5)(1/2) = 3/10 + 1/10 = **0.4**. If the coin is biased with P(Urn I) = 0.8: (3/5)(0.8) + (1/5)(0.2) = 0.48 + 0.04 = **0.52** (moved toward Urn I, as it should).

## Worked example 3: second card is an ace (a surprising symmetry)

Partition on the first card: P(first ace) = 4/52 then P(second ace given first ace) = 3/51; P(first not ace) = 48/52 then P(second ace given first not ace) = 4/51. Total = (12 + 192)/2652 = 204/2652 = **1/13**, exactly the chance the first card is an ace. Without looking at the first card, every position in a shuffled deck is equally likely to hold any card.

## Worked example 4: the two-way table view

From the Topic 1 survey table, partition on {Morning, Night}: P(coffee) = (30/40)(40/100) + (20/60)(60/100) = 0.30 + 0.20 = **0.50**. The law of total probability is just "sum along the row" in disguise, but it still works when you only have rates and group sizes, not counts.

!!! warning "Pitfalls"
    - Using a non-partition (overlapping groups or a missing group).
    - Forgetting to weight; P(B) is not the plain average of the conditionals unless all P(Aᵢ) are equal.
    - Confusing weights P(Aᵢ) (group sizes) with conditionals P(B|Aᵢ). The conditionals need not sum to 1 (in Example 1 they sum to 0.08).
    - Dropping a branch (gives an answer too small). The branch probabilities at each node are your checksum.
    - Reading the tree backwards. The tree gives P(defective) and joints like P(M₃ and defective), but not P(M₃ given defective); that is Bayes (Topic 3).

## Checkpoint

- Define a partition and check one.
- Write P(B) = Σ P(B|Aᵢ) P(Aᵢ) and explain it as a weighted average.
- Build a tree: multiply along paths, add across paths.
- Sanity-check: the answer lies between the smallest and largest conditional rate.

## Practice problems with solutions

Method: choose the partition, write weights and conditionals, multiply and add.

??? question "Problem 1 (three machines plus inspector)"
    Machines produce 40%, 35%, 25% with defect rates 2%, 3%, 6%. Every item is inspected; a defective item is caught (rejected) with probability 0.9; good items are never rejected.

    \(a\) P(defective) = 0.40(0.02) + 0.35(0.03) + 0.25(0.06) = 0.008 + 0.0105 + 0.015 = **0.0335**.

    \(b\) P(rejected) = 0.0335 × 0.9 = **0.03015** (partition {defective, not}: conditionals 0.9 and 0).

    \(c\) P(defective and passes) = 0.0335 × 0.1 = **0.00335**. Also P(passes inspection) = 0.96985.

??? question "Problem 2 (moving a ball between urns)"
    Urn A: 4 red, 2 white. Urn B: 3 red, 5 white. One ball from A goes into B, then one is drawn from B. Partition on the moved ball: red (4/6) gives B = 4 red, 5 white so P(red) = 4/9; white (2/6) gives B = 3 red, 6 white so 3/9. P = (4/6)(4/9) + (2/6)(3/9) = 16/54 + 6/54 = 22/54 = **11/27 ≈ 0.407**. Lies between 3/9 and 4/9 as required.

??? question "Problem 3 (the third card)"
    P(third card is a heart), conditioning on hearts among the first two. 0 hearts: weight (39/52)(38/51) = 1482/2652, P(3rd heart) = 13/50. 1 heart: weight 2(13/52)(39/51) = 1014/2652, P = 12/50. 2 hearts: weight (13/52)(12/51) = 156/2652, P = 11/50.

    Weights sum: 1482 + 1014 + 156 = 2652. Total = (1482·13 + 1014·12 + 156·11)/(2652·50) = 33,150/132,600 = **1/4**. By symmetry every position is equally likely to be a heart; the arithmetic reproduces it.

??? question "Problem 4 (two days of weather)"
    Today is sunny with probability 0.6. Sunny today gives sunny tomorrow with probability 0.8; rainy today gives sunny tomorrow with 0.4 (each day depends only on the previous day).

    \(a\) P(sunny tomorrow) = 0.6(0.8) + 0.4(0.4) = **0.64**.

    \(b\) Reuse (a) as the weight: P(sunny day after) = 0.64(0.8) + 0.36(0.4) = 0.512 + 0.144 = **0.656**.

    \(c\) P(sunny tomorrow and day after) = 0.64 × 0.8 = **0.512**.

??? question "Problem 5 (die, then coins)"
    Roll a die showing N, then flip a fair coin N times. Partition on N (each 1/6).

    \(a\) P(no heads) = (1/6)(1/2 + 1/4 + 1/8 + 1/16 + 1/32 + 1/64) = (1/6)(63/64) = **21/128 ≈ 0.164**.

    \(b\) P(exactly one head given N = n) = n/2ⁿ (n positions for the head). Values for n = 1..6: 0.5, 0.5, 0.375, 0.25, 0.15625, 0.09375, sum 1.875. P = 1.875/6 = **5/16 = 0.3125**.
