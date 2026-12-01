# 7. Part 1 at a glance

| Technique | Problem it addresses | Core formula | Typical failure |
|------------------|------------------|------------------|------------------|
| Backprop | computing all gradients cheaply | $\delta^l=(W^{l+1\top}\delta^{l+1})\odot\varphi'(z^l)$ | vanishing or exploding gradients |
| Cross-entropy | probabilistic classification | $\delta^L=p-y$ | confident label noise, imbalance |
| Huber / MAE | outliers in regression | gradient $\operatorname{clip}(e,\pm\tau)$ | wrong $\tau$ |
| Momentum | zig-zag in a stretched valley | $u\leftarrow\beta u+g$ | overshoot at large $\beta$ |
| Adam | per-parameter gradient scales | $\eta\,\hat m/(\sqrt{\hat v}+\epsilon)$ | noisy gradients, coupled L2 |
| Dropout | co-adaptation, overfitting | $\tilde h=(r\odot h)/p$ | small nets, with batch norm |
| Batch norm | unstable activation scales | $\hat x=(x-\mu_B)/\sqrt{\sigma_B^2+\epsilon}$ | tiny batches, train/eval mismatch |
| Weight decay | overfitting | $\theta^*=\frac h{h+\lambda}\theta_0$ | too strong, underfits |
| Early stopping | overfitting | stop at best $L_{\text{val}}$ | small or unrepresentative validation set |

*End of Part 1. Next in the agenda: Part 2 (sequence models), Part 3 (representation learning), then Parts 4 to 6 (clustering, anomaly detection, drift detection).*
