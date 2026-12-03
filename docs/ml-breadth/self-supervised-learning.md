# Self-supervised learning (SSL)

## Definitions

- **Self-supervised:** the labels are generated from the data itself (hidden tokens, a second augmented view) and a supervised-style loss is trained. The goal is a reusable representation.
- **Unsupervised:** find structure with no target (clustering, density, PCA, an autoencoder's reconstruction error used as a score).
- **Semi-supervised:** a few real labels plus a lot of unlabelled data used together.
- An autoencoder's training is itself self-supervised (target = input); a denoising autoencoder is a masked-style task.

## Masked pretraining

Take the word-prediction example and map it to events: words become events, and a sentence becomes one device's event sequence. Use a one-hot vector over the vocabulary $V$, then a lookup in the embedding table. Hide about 15% of the tokens and predict them with a softmax over $V$ and cross-entropy loss. Events that occur in similar contexts get similar embeddings. A sequence's likelihood under the model is an anomaly signal.

### Tokens

A token is the event type, merged with a log-binned time gap (optionally with publisher or device attributes). The device ID labels the sequence and is not a token; timestamps give order and gaps.

Gap options:

- Bin it into the token (log-spaced buckets, fine at the short end because bots fire at very regular intervals).
- Interleave gap tokens.
- Feed the log-gap as a continuous input.
- Use a learned time encoding.

## Contrastive pretraining

Make two augmented views of the same item, pull their embeddings together (the positive pair), and push them away from the other items in the batch (negatives). The InfoNCE loss for item $i$ is

$$\mathcal L_i=-\log\frac{\exp\big(\text{sim}(z_i,z_i^+)/\tau\big)}{\sum_k\exp\big(\text{sim}(z_i,z_k)/\tau\big)},$$

where $z_i$ is the anchor embedding, $z_i^+$ its positive, $z_k$ ranges over the positive and all negatives, sim is cosine similarity, and $\tau$ is the **temperature** (a positive number that sharpens or softens the softmax). Word2vec's skip-gram with negative sampling is the word-level version.

**Augmentations for sequences**

- *Safe:* crop a time window, drop a few events, mask fields, add tiny timing noise.
- *Dangerous:* heavy timing jitter or reordering, which erases the signal that separates bots.
- **Bot-specific positive pair:** two different time windows of the same device, since a bot script behaves consistently.

## Combining the two

$$L=L_{\text{mask}}+\lambda\,L_{\text{contrast}},$$

where $\lambda$ is a weight. The device embedding is the pooled encoder output.

## Evaluation: the linear probe

Freeze the encoder, train only a logistic regression on the embeddings, and report PR-AUC and precision@k (see [Metrics](metrics.md)). Plot performance against the number of labels, and compare with raw features.

## Diagnosis: bots and humans are not separable

Check in this order:

1. **Does signal exist?** Probe on raw features first.
2. **Collapse:** check the spread of each dimension and the cosine similarities. Fix: more negatives or a bigger batch, or BYOL/SimSiam-style stop-gradient and predictor.
3. **Augmentations** erasing the timing signal, or too weak.
4. **Temperature** too high (weak separation) or too low (unstable).
5. **False negatives:** devices from the same ring treated as negatives. Use better negative sampling.
6. **Probe too weak:** try an MLP or kNN probe.
7. **Objective mismatch:** contrastive learning separates items, not bot versus human. Add the masked loss or fine-tune with labels.

## Interview answer

!!! quote ""
    "Labels are scarce but I have billions of unlabelled events, so I'd pretrain a sequence encoder on them. I tokenise each device's stream as event type merged with a log-binned inter-event gap, and also feed the exact log-gap as a continuous input to keep timing regularity. I'd use two objectives: masked event prediction, which teaches what normal sequences look like and gives a likelihood-based anomaly score, and contrastive learning on two augmented views of the same device, such as a cropped window and a window with events dropped, or two different time windows of the same device since a bot script behaves consistently, with other devices in the batch as negatives. I combine them as masked loss plus $\lambda$ times contrastive loss. The device embedding is the pooled encoder output. I evaluate with a linear probe on a small labelled set, using PR-AUC and precision@k plus a label-efficiency curve against a supervised baseline, and I cluster the embeddings with HDBSCAN to find rings. The main risks are augmentations that erase timing, collapse, false negatives from devices in the same ring, and temporal leakage, so I pretrain only on data before the evaluation window. For serving I precompute and cache embeddings or distil into a small model to meet the latency budget."

Related: [Autoencoder anomaly detection](anomaly-detection.md#mock-q10-autoencoder-anomaly-detection), [Graph clustering](graph-clustering.md).
