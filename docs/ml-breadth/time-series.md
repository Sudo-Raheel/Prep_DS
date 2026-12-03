# Time series anomalies

!!! warning "Parked"
    Not fully understood in the session; revise later.

Decompose a series as $y_t=T_t+S_t+R_t$: trend, seasonal and residual.

- **Trend $T_t$:** the slow-moving level. Use a moving average or median over one full cycle (24 h for daily, 168 h for weekly), or LOESS in STL.
- **Seasonal $S_t$:** for each time slot (for example Tuesday 3 pm), the median of the detrended values across many past cycles, shifted to sum to zero over a cycle.
- **Residual $R_t$** $=y_t-T_t-S_t$. Anomalies show up here.

## Score

$$\text{robust }z=0.6745\,\frac{R_t-\operatorname{median}(R)}{\operatorname{MAD}(R)},$$

where MAD is the median absolute deviation. Flag above about 3.5. The mean and standard deviation are avoided because spikes inflate them.

## Equivalent view

Regression on calendar features (time index, hour of day, day of week) and lag features (value 24 h and 168 h ago), with gradient-boosted trees as an option (see [Gradient boosting](gradient-boosting.md)).

## Change-point detection

CUSUM and PELT detect sustained level shifts, such as a new publisher whose traffic jumps and stays high. A flexible trend can absorb a slow bot ramp, which is why this is added.

## Practical

Per-entity baselines, holiday and event effects, no contaminated history, and thresholds from the cost of false positives and false negatives (see [Q23](thresholds-and-retrieval.md#threshold-from-business-cost)).
