# GANs and synthetic oversampling

- **Generator $G$** takes random noise $z$ and produces a fake sample.
- **Discriminator $D$** outputs the probability that a sample is real. It separates real from generated, not bot from human.

They are trained as a game:

$$\min_G\max_D\ \ \mathbb E_{x\sim\text{real}}\big[\log D(x)\big]+\mathbb E_{z}\big[\log\big(1-D(G(z))\big)\big].$$

At the ideal end, $G$ matches the real distribution and $D$ outputs 0.5.

**For bots.** The real samples are the few real bots. Afterwards $D$ is thrown away and $G$'s samples are added to a separate classifier's training set.

## Caveats

- **Mode collapse:** $G$ covers only a few bot types.
- No new information beyond the real bots.
- Generate after the train/test split and evaluate only on real data (see [leakage](imbalanced-data.md#random-oversampling)).
- Tabular GANs are harder than image GANs.
- The same boundary-blurring issues as [SMOTE](imbalanced-data.md#smote).

"Adversarial attacks" in the interview doc means adaptive fraudsters; the answers are red-teaming, drift monitoring and retraining.
