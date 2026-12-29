# Transformers: interview Q&A

Short questions and answers on attention, the transformer block, positional information, model families and scaling. See Transformers, illustrated for the figures.

Click a question to reveal the answer. Try answering aloud first.


## Attention

??? question "Q1. What problem does attention solve compared with RNNs?"

    An RNN squeezes the past into one fixed hidden state and processes tokens one by one, so long-range information fades and training cannot be parallelised across the sequence. Attention lets every token look directly at every other token, and all positions are computed in parallel.

??? question "Q2. Write the scaled dot-product attention formula."

    $\mathrm{Attention}(Q,K,V)=\mathrm{softmax}\!\left(\dfrac{QK^\top}{\sqrt{d_k}}\right)V$. Each row of the softmax gives one token's weights over all tokens (they sum to 1), and the output is the weighted sum of the value vectors.

??? question "Q3. What are queries, keys and values?"

    Each token's vector is projected three ways: a query (what I am looking for), a key (what I offer for matching) and a value (the content I send if chosen). Queries and keys only decide how much a neighbour counts; the neighbour sends its value, not its raw features.

??? question "Q4. Why divide by $\sqrt{d_k}$?"

    A dot product of two vectors with unit-variance entries has variance $d_k$, so scores grow with dimension and the softmax saturates (one weight near 1, gradients near 0). Dividing by $\sqrt{d_k}$ keeps the scores at unit variance.

??? question "Q5. Why multiple heads?"

    Each head has its own $W_Q,W_K,W_V$ and can attend to a different relation (syntax, position, co-reference, a specific pattern). Heads run in parallel on smaller subspaces ($d_k=d/h$), and their outputs are concatenated and mixed by $W_O$, at about the same cost as one big head.

??? question "Q6. What is the time and memory complexity of self-attention?"

    $O(n^2d)$ time and $O(n^2)$ memory for the score matrix with sequence length $n$. This quadratic cost limits context length and motivates sparse, linear and memory-efficient (FlashAttention) variants.

??? question "Q7. Self-attention versus cross-attention?"

    In self-attention queries, keys and values all come from the same sequence. In cross-attention the queries come from one sequence (the decoder) and the keys and values from another (the encoder output), as in translation.

??? question "Q8. What is the causal mask and why does a decoder need it?"

    Before the softmax, scores for future positions are set to $-\infty$, so each token attends only to itself and earlier tokens. Otherwise, in next-token training the model would simply read the answer from the future.

??? question "Q9. How is attention related to a graph layer?"

    Tokens are nodes on a complete graph and attention weights are edge weights computed from the node features. A graph convolution (GCN) uses weights fixed by the graph structure; a transformer layer is multi-head graph attention (GAT) on a complete graph followed by a node-wise MLP.


## Positions and the block

??? question "Q10. Why do transformers need positional information?"

    Attention is a set operation: permuting the tokens permutes the outputs but does not change how each pair interacts. Without positions 'dog bites man' and 'man bites dog' look the same, so order must be injected.

??? question "Q11. How do sinusoidal positional encodings work?"

    Each position gets a vector of sines and cosines at geometrically spaced frequencies, added to the token embedding. Moving $k$ positions rotates each (sin, cos) pair by a fixed angle, so relative offsets are easy for attention to read, and it extends to lengths not seen in training.

??? question "Q12. Learned versus sinusoidal versus rotary (RoPE) positions?"

    Learned embeddings are flexible but fixed to a maximum length. Sinusoidal needs no parameters. Rotary encodings rotate queries and keys by a position-dependent angle so the score depends on relative distance, and they are common in modern LLMs.

??? question "Q13. Describe one transformer block."

    Multi-head self-attention, then add the input back (residual) and normalise; then a position-wise MLP (typically $d\to4d\to d$), then another residual and normalisation. Stack the block $L$ times.

??? question "Q14. What do the residual connections do?"

    They give gradients a direct path through the network, which lets deep stacks train, and let each layer learn a correction to its input instead of a whole new representation.

??? question "Q15. What does the MLP in each block do?"

    Attention mixes information between tokens; the MLP transforms each token on its own, adding non-linear capacity. Most of a block's parameters sit in the MLP (about $8d^2$ against $4d^2$ for attention).

??? question "Q16. Pre-norm versus post-norm?"

    Post-norm normalises after the residual addition (original paper) and can be unstable at depth without warm-up. Pre-norm normalises the input to each sub-layer and keeps a clean residual path, so it trains more reliably and is the usual choice today.

??? question "Q17. Why LayerNorm and not BatchNorm in transformers?"

    Sequence lengths and batch sizes vary, and batch statistics are awkward across padded sequences. LayerNorm normalises over the features of each token, independent of the batch.


## Model families

??? question "Q18. BERT versus GPT: what is the difference?"

    BERT is an encoder: bidirectional attention (every edge), trained by masking about 15% of the tokens and predicting them, good for understanding and embeddings. GPT is a decoder: causal mask, trained to predict the next token, good for generation.

??? question "Q19. What is the encoder-decoder (seq2seq) design used for?"

    Tasks that map one sequence to another, such as translation or summarisation. The encoder reads the input bidirectionally; the decoder generates autoregressively and cross-attends to the encoder output (T5, original transformer).

??? question "Q20. What is the [CLS] token?"

    A special token prepended to the input in BERT whose final vector is used as a summary of the whole sequence for classification. Mean pooling over token vectors is a common alternative.

??? question "Q21. What is tokenisation and why subwords?"

    Text is split into units from a fixed vocabulary. Word-level vocabularies are huge and cannot handle unseen words; characters make sequences very long. Subword schemes (BPE, WordPiece) balance both, splitting rare words into frequent pieces.

??? question "Q22. How can you use a BERT-style model on click sequences for fraud?"

    Bucket the time between clicks into tokens, mask one token and predict it from the rest. A machine-like rhythm is easy to predict (low loss); a human one is not. The average loss works as an unsupervised anomaly score that can be fed to a downstream tree model, and the [CLS] embedding can be added as features. A bidirectional model sees future clicks, so this is for offline scoring.

??? question "Q23. What is the difference between pre-training and fine-tuning?"

    Pre-training learns general representations from large unlabelled data with a self-supervised objective. Fine-tuning continues training on a small labelled task, either updating all weights or only a few (adapters, LoRA), or just fitting a linear probe on frozen features.


## Size, cost and scaling

??? question "Q24. How many parameters does a transformer have?"

    About $12d^2$ per layer ($4d^2$ attention $+$ $8d^2$ MLP), plus $V\cdot d$ for the token embeddings and $n_{max}\cdot d$ for learned positions. BERT-base ($d=768$, $L=12$) comes out near 109M and GPT-3 ($d=12288$, $L=96$) near 175B.

??? question "Q25. Does sequence length change the parameter count?"

    No. The $n\times n$ attention scores are computed, not stored as parameters; with learned positions only the position table depends on the maximum length.

??? question "Q26. What does a scaling law say?"

    Test loss falls as a power law in parameters $N$ and training tokens $D$ down to an irreducible floor: $L=E+A/N^\alpha+B/D^\beta$. A bigger model on too little data hits a floor, so model size and data should grow together (about 20 tokens per parameter in the Chinchilla fit).

??? question "Q27. Why is training a transformer so parallelisable compared with an RNN?"

    Every position in a sequence is computed at once with matrix multiplications, and with teacher forcing all next-token predictions in a sequence are trained simultaneously. An RNN must run step by step.

??? question "Q28. Why is generation slow, and what is the KV cache?"

    Decoding produces one token at a time. Recomputing keys and values for all earlier tokens at each step would repeat work, so they are cached and only the new token's query, key and value are computed. The cache trades memory (growing with length and layers) for speed.

??? question "Q29. How do you extend context length cheaply?"

    Use memory-efficient attention kernels (FlashAttention), sparse or sliding-window attention, relative or rotary position schemes that extrapolate, and grouped-query attention to shrink the KV cache. Quadratic attention remains the fundamental bottleneck.

??? question "Q30. What are common failure modes when training transformers?"

    Loss spikes or divergence (fix with warm-up, lower learning rate, gradient clipping, pre-norm), over-fitting on small data (use pre-trained weights), and attention collapse where one token takes almost all weight (check the score scale).

??? question "Q31. What does attention not tell you?"

    Attention weights are a mechanism, not a complete explanation: high weight does not prove that a token caused the output, since values, later layers and residual paths also matter. Use them as a diagnostic, and use attribution methods for causal claims.
