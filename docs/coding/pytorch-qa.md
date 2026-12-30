# PyTorch and PyTorch Geometric: interview Q&A

PyTorch Geometric (PyG) is the graph library built on PyTorch. Run the code blocks **in order**, because later ones reuse earlier imports and classes. `NeighborLoader` (question 25) also needs `pyg-lib` or `torch-sparse`.


## Shared setup

| Name | Meaning |
|---|---|
| N, E | number of nodes, number of edges |
| F_in, F_out | input and output features per node |
| `x` | node features, shape [N, F_in] |
| `edge_index` | shape [2, E]; row 0 is the source, row 1 the target |

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

x = torch.tensor([[1.0], [2.0], [3.0]])
edge_index = torch.tensor([[0, 1, 1, 2],
                           [1, 0, 2, 1]])   # path 0 - 1 - 2
```


## A. Python object-oriented basics

??? question "Q1. Class, object, `__init__`, `self`?"

    A **class** is a blueprint and an **object** is one thing built from it. `__init__` runs when the object is created. `self` is that object.

    ```python
    class Account:
        def __init__(self, name, balance):
            self.name = name
            self.balance = balance

        def pay(self, amount):
            self.balance = self.balance - amount

    a = Account("A", 100)
    a.pay(30)
    print(a.balance)    # 70
    ```
    `a.pay(30)` means `Account.pay(a, 30)`.

??? question "Q2. Class attribute versus instance attribute?"

    A class attribute is shared by all objects; `self.x` belongs to one.

    ```python
    class Txn:
        currency = "INR"              # shared
        def __init__(self, amount):
            self.amount = amount      # per object

    t1 = Txn(10)
    t2 = Txn(20)
    print(t1.currency, t2.currency, t1.amount, t2.amount)
    ```

??? question "Q3. Inheritance and `super()`?"

    A child class gets the parent's methods. `super().__init__()` runs the parent's setup.

    ```python
    class FraudTxn(Txn):
        def __init__(self, amount, reason):
            super().__init__(amount)
            self.reason = reason

    f = FraudTxn(500, "velocity")
    print(f.amount, f.currency, f.reason)
    ```

??? question "Q4. What are dunder methods?"

    "Double underscore" methods that Python calls for you.

    ```python
    class Box:
        def __init__(self, items):
            self.items = items
        def __len__(self):
            return len(self.items)
        def __getitem__(self, i):
            return self.items[i]
        def __call__(self, k):
            return self.items[0] * k

    b = Box([5, 6, 7])
    print(len(b), b[1], b(10))    # 3 6 50
    ```


## B. PyTorch classes

??? question "Q5. What must every model class do?"

    Inherit `nn.Module`, call `super().__init__()`, create layers in `__init__` and compute in `forward`.

    ```python
    class MLP(nn.Module):
        def __init__(self, f_in, hidden, f_out):
            super().__init__()
            self.lin1 = nn.Linear(f_in, hidden)
            self.lin2 = nn.Linear(hidden, f_out)

        def forward(self, x):
            h = F.relu(self.lin1(x))
            return self.lin2(h)

    model = MLP(1, 4, 2)
    print(model(x).shape)    # torch.Size([3, 2])
    ```
    MLP means multi-layer perceptron.

??? question "Q6. Why `model(x)` and not `model.forward(x)`?"

    `model(x)` goes through `__call__`, which runs **hooks** (extra functions attached to a module) and then `forward`. Calling `forward` directly skips them.

    ```python
    def show(module, inputs, output):
        print("output shape:", output.shape)

    handle = model.lin1.register_forward_hook(show)
    out = model(x)    # prints [3, 4]
    handle.remove()
    ```

??? question "Q7. What if you forget `super().__init__()`?"

    Assigning a layer raises `AttributeError`, because the module's internal registries don't exist yet.

??? question "Q8. Parameter, buffer, plain tensor?"

    | Kind | Trained | Saved in `state_dict` | Moves with `.to(device)` |
    |---|---|---|---|
    | `nn.Parameter` | yes | yes | yes |
    | buffer | no | yes | yes |
    | plain tensor attribute | no | **no** | **no** |

    `state_dict` is the dictionary of saved weights.

    ```python
    class Scale(nn.Module):
        def __init__(self):
            super().__init__()
            self.w = nn.Parameter(torch.ones(1))
            self.register_buffer("mean", torch.tensor([2.0]))
            self.temp = torch.tensor([9.0])

        def forward(self, x):
            return self.w * (x - self.mean)

    s = Scale()
    print(list(s.state_dict().keys()))    # ['w', 'mean']
    ```

??? question "Q9. `nn.ModuleList` versus a Python list?"

    Layers in a plain list are **not registered**, so the optimizer never sees them.

    ```python
    class Bad(nn.Module):
        def __init__(self):
            super().__init__()
            self.layers = [nn.Linear(2, 2)]

    class Good(nn.Module):
        def __init__(self):
            super().__init__()
            self.layers = nn.ModuleList([nn.Linear(2, 2)])

    print(len(list(Bad().parameters())), len(list(Good().parameters())))   # 0 2
    ```

??? question "Q10. `ModuleList` versus `Sequential`?"

    `Sequential` has its own `forward` that calls layers one after another with a single input. With `ModuleList` you write the loop, which graph layers need because they also take `edge_index`.

??? question "Q11. What do `train()` and `eval()` do? And `no_grad`?"

    `train()` and `eval()` switch the behaviour of dropout and batch normalization. `torch.no_grad()` stops gradient tracking. They are independent, so use both for inference.

    ```python
    model.eval()
    with torch.no_grad():
        out = model(x)
    print(out.requires_grad)    # False
    ```

??? question "Q12. Write one training step."

    ```python
    y = torch.tensor([0, 1, 0])
    opt = torch.optim.Adam(model.parameters(), lr=0.01)

    model.train()
    opt.zero_grad()                  # clear old gradients
    out = model(x)                   # forward
    loss = F.cross_entropy(out, y)   # takes raw scores, not softmax
    loss.backward()                  # compute gradients
    opt.step()                       # update weights
    print(loss.item())
    ```
    Without `zero_grad`, gradients **accumulate** across steps.

??? question "Q13. How do you write a `Dataset`?"

    ```python
    from torch.utils.data import Dataset, DataLoader

    class TxnData(Dataset):
        def __init__(self, X, y):
            self.X = X
            self.y = y
        def __len__(self):
            return len(self.y)
        def __getitem__(self, i):
            return self.X[i], self.y[i]

    loader = DataLoader(TxnData(x, y), batch_size=2, shuffle=False)
    for xb, yb in loader:
        print(xb.shape, yb.shape)
    ```

??? question "Q14. `view`, `reshape`, `unsqueeze`?"

    `view` needs memory laid out contiguously and never copies. `reshape` copies if it has to. `unsqueeze` adds a dimension of size 1.

    ```python
    a = torch.arange(6).view(2, 3)
    print(a.t().reshape(6))        # .view(6) would fail here
    print(a.unsqueeze(0).shape)    # torch.Size([1, 2, 3])
    ```


## C. PyTorch Geometric

??? question "Q15. What is a `Data` object?"

    A container for one graph.

    ```python
    from torch_geometric.data import Data

    data = Data(x=x, edge_index=edge_index, y=y)
    print(data.num_nodes, data.num_edges, data.num_node_features)   # 3 4 1
    print(data.is_undirected())                                     # True
    ```

??? question "Q16. How are several graphs batched?"

    They are joined into one big disconnected graph. Node indices are shifted, and `batch` records which graph each node belongs to.

    ```python
    from torch_geometric.data import Batch

    big = Batch.from_data_list([data, data])
    print(big.edge_index[:, 4:])   # indices 3, 4, 5
    print(big.batch)               # tensor([0, 0, 0, 1, 1, 1])
    ```

??? question "Q17. What does `global_mean_pool` do?"

    It averages node vectors per graph, using `batch`.

    ```python
    from torch_geometric.nn import global_mean_pool

    print(global_mean_pool(big.x, big.batch))   # tensor([[2.], [2.]])
    ```

??? question "Q18. What is `MessagePassing`?"

    The base class for graph layers. You call `propagate`, which runs `message`, then aggregation, then `update`.

    ```python
    from torch_geometric.nn import MessagePassing

    class SumNeighbours(MessagePassing):
        def __init__(self):
            super().__init__(aggr="add")

        def forward(self, x, edge_index):
            return self.propagate(edge_index, x=x)

        def message(self, x_j):
            return x_j            # one row per edge

    print(SumNeighbours()(x, edge_index))   # [[2.], [4.], [2.]]
    ```

??? question "Q19. What do `_i` and `_j` mean?"

    With the default direction, `x_j = x[edge_index[0]]` (the **source**, or sender) and `x_i = x[edge_index[1]]` (the **target**, or receiver). The suffix on a `message` argument tells PyG which one to build.

    ```python
    class MaxDifference(MessagePassing):
        def __init__(self):
            super().__init__(aggr="max")

        def forward(self, x, edge_index):
            return self.propagate(edge_index, x=x)

        def message(self, x_i, x_j):
            return x_j - x_i

    print(MaxDifference()(x, edge_index))   # [[1.], [1.], [-1.]]
    ```

??? question "Q20. Write a GCN layer yourself."

    GCN is a graph convolutional network. Each message is scaled by 1/√(d_i d_j), where d is the degree counting the self-loop.

    ```python
    from torch_geometric.utils import add_self_loops, degree

    class MyGCN(MessagePassing):
        def __init__(self, f_in, f_out):
            super().__init__(aggr="add")
            self.lin = nn.Linear(f_in, f_out, bias=False)

        def forward(self, x, edge_index):
            n = x.size(0)
            edge_index, _ = add_self_loops(edge_index, num_nodes=n)
            src, dst = edge_index
            d = degree(dst, n)
            norm = 1.0 / torch.sqrt(d[src] * d[dst])
            return self.propagate(edge_index, x=self.lin(x), norm=norm)

        def message(self, x_j, norm):
            return norm.view(-1, 1) * x_j

    layer = MyGCN(1, 1)
    with torch.no_grad():
        layer.lin.weight.fill_(1.0)
    print(layer(x, edge_index))   # about [[1.32], [2.30], [2.32]]
    ```

??? question "Q21. How do you check it against the built-in layer?"

    ```python
    from torch_geometric.nn import GCNConv

    ref = GCNConv(1, 1, bias=False)
    with torch.no_grad():
        ref.lin.weight.fill_(1.0)
    assert torch.allclose(ref(x, edge_index), layer(x, edge_index))
    ```

??? question "Q22. What shape does `GATConv` return with several heads?"

    GAT is a graph attention network, and each **head** is a separate attention calculation. With `concat=True` the output width is F_out × heads; with `concat=False` the heads are averaged.

    ```python
    from torch_geometric.nn import GATConv

    print(GATConv(1, 8, heads=4)(x, edge_index).shape)                 # [3, 32]
    print(GATConv(1, 8, heads=4, concat=False)(x, edge_index).shape)   # [3, 8]
    ```
    So the next layer's input size must be 32 in the first case.

??? question "Q23. Write a configurable multi-layer model."

    ```python
    from torch_geometric.nn import SAGEConv

    class Net(nn.Module):
        def __init__(self, f_in, hidden, f_out, num_layers=3):
            super().__init__()
            self.convs = nn.ModuleList()
            sizes = [f_in] + [hidden] * (num_layers - 1) + [f_out]
            for i in range(num_layers):
                self.convs.append(SAGEConv(sizes[i], sizes[i + 1]))

        def forward(self, x, edge_index):
            for i, conv in enumerate(self.convs):
                x = conv(x, edge_index)
                if i < len(self.convs) - 1:
                    x = F.relu(x)
                    x = F.dropout(x, p=0.5, training=self.training)
            return x

    print(Net(1, 16, 2)(x, edge_index).shape)   # [3, 2]
    ```
    `SAGEConv` is the GraphSAGE (sample and aggregate) layer. Pass `training=self.training` to `F.dropout`, or it stays on during evaluation.

??? question "Q24. How do you train on only some nodes?"

    Use a boolean **mask**. All nodes pass messages, but only marked nodes enter the loss.

    ```python
    data.train_mask = torch.tensor([True, True, False])
    net = Net(1, 16, 2)
    out = net(data.x, data.edge_index)
    loss = F.cross_entropy(out[data.train_mask], data.y[data.train_mask])
    loss.backward()
    ```

??? question "Q25. How do you mini-batch a large graph?"

    ```python
    from torch_geometric.loader import NeighborLoader

    loader = NeighborLoader(data, num_neighbors=[10, 5], batch_size=2,
                            input_nodes=data.train_mask, shuffle=True)
    # for batch in loader:
    #     out = net(batch.x, batch.edge_index)[:batch.batch_size]
    #     loss = F.cross_entropy(out, batch.y[:batch.batch_size])
    ```
    The first `batch_size` nodes are the seeds. `batch.n_id` maps local indices back to the full graph.

??? question "Q26. How do you handle several node types?"

    `HeteroData` stores each type separately; `to_hetero` turns a one-type model into one with weights per relation.

    ```python
    from torch_geometric.data import HeteroData
    from torch_geometric.nn import to_hetero

    h = HeteroData()
    h["user"].x = torch.randn(3, 4)
    h["merchant"].x = torch.randn(2, 6)
    h["user", "pays", "merchant"].edge_index = torch.tensor([[0, 1, 2], [0, 0, 1]])
    h["merchant", "paid_by", "user"].edge_index = torch.tensor([[0, 0, 1], [0, 1, 2]])

    class Two(nn.Module):
        def __init__(self):
            super().__init__()
            self.c1 = SAGEConv((-1, -1), 8)
            self.c2 = SAGEConv((-1, -1), 2)
        def forward(self, x, edge_index):
            return self.c2(F.relu(self.c1(x, edge_index)), edge_index)

    hm = to_hetero(Two(), h.metadata(), aggr="sum")
    out = hm(h.x_dict, h.edge_index_dict)
    print(out["user"].shape, out["merchant"].shape)
    ```
    The `-1` means "infer the input size on the first call".

??? question "Q27. Common bugs and their fixes?"

    | Symptom | Likely cause |
    |---|---|
    | Index out of range in `propagate` | an index in `edge_index` is N or larger |
    | dtype error on `edge_index` | it must be `torch.long` |
    | Wrong results, no error | shape is [E, 2]; use `edge_index.t().contiguous()` |
    | Device mismatch | model and `data` not both moved with `.to(device)` |
    | Random predictions at test time | forgot `model.eval()` |
    | Some weights never change | layers kept in a plain list |


## D. `SAGEConv` and `GraphConv` in depth

**Symbols:** h_i = features of node i, h_i' = its new features, N(i) = neighbours of i, W₁ and W₂ = learned weight matrices, e_ji = weight of the edge from j to i.

??? question "Q28. What do the two layers compute?"

    - **`SAGEConv`** (GraphSAGE): h_i' = W₁ h_i + W₂ · mean(h_j for j in N(i))
    - **`GraphConv`**: h_i' = W₁ h_i + W₂ · Σ e_ji h_j, summed over j in N(i)

    Both keep **separate weights** for the node itself and its neighbours. The main default difference is **mean** versus **sum**. The original GraphSAGE paper writes it with concatenation and an activation; the PyG layer adds the two parts and leaves the activation to you.

??? question "Q29. Compute both by hand."

    Path 0 - 1 - 2 with features 1, 2, 3, all weights 1 and no bias.

    | Node | Self | Neighbours | `SAGEConv` (mean) | `GraphConv` (sum) |
    |---|---|---|---|---|
    | 0 | 1 | {2} | 3 | 3 |
    | 1 | 2 | {1, 3} | **4** | **6** |
    | 2 | 3 | {2} | 5 | 5 |

    ```python
    from torch_geometric.nn import SAGEConv, GraphConv

    sage = SAGEConv(1, 1, bias=False)
    gconv = GraphConv(1, 1, bias=False)

    with torch.no_grad():
        for conv in [sage, gconv]:
            for p in conv.parameters():
                p.fill_(1.0)

    print(sage(x, edge_index))    # [[3.], [4.], [5.]]
    print(gconv(x, edge_index))   # [[3.], [6.], [5.]]
    ```

??? question "Q30. Which weight is which inside the layer?"

    ```python
    for name, p in sage.named_parameters():
        print(name)    # lin_l.weight (neighbours), lin_r.weight (self)

    for name, p in gconv.named_parameters():
        print(name)    # lin_rel.weight (neighbours), lin_root.weight (self)
    ```

??? question "Q31. How do you use edge weights, such as transaction amounts?"

    `GraphConv` accepts `edge_weight`, one number per edge. `SAGEConv` does not.

    ```python
    # edges in order: 0->1, 1->0, 1->2, 2->1
    edge_weight = torch.tensor([10.0, 1.0, 1.0, 1.0])
    print(gconv(x, edge_index, edge_weight))   # node 1: 2 + 10*1 + 1*3 = 15
    ```
    Large raw amounts dominate the sum, so scale them first, for example with a logarithm.

??? question "Q32. Write `SAGEConv` yourself."

    ```python
    class MySAGE(MessagePassing):
        def __init__(self, f_in, f_out):
            super().__init__(aggr="mean")
            self.lin_neigh = nn.Linear(f_in, f_out)
            self.lin_self = nn.Linear(f_in, f_out, bias=False)

        def forward(self, x, edge_index):
            neigh = self.propagate(edge_index, x=x)
            return self.lin_neigh(neigh) + self.lin_self(x)

        def message(self, x_j):
            return x_j

    mine = MySAGE(1, 1)
    with torch.no_grad():
        mine.lin_neigh.weight.fill_(1.0)
        mine.lin_neigh.bias.fill_(0.0)
        mine.lin_self.weight.fill_(1.0)

    assert torch.allclose(mine(x, edge_index), sage(x, edge_index))
    ```
    Changing `aggr` to `"add"` gives `GraphConv` without edge weights.

??? question "Q33. When would you choose each?"

    | Choose | When |
    |---|---|
    | `SAGEConv` | degrees vary a lot, neighbour sampling, you care about **proportions** |
    | `GraphConv` | **counts** matter (number of transfers) or you have edge weights |
    | `GCNConv` | simple homophilous graphs (neighbours tend to share a class) |

    **Trap:** with sum, hub nodes can produce very large values, so normalize the layer outputs.


## E. GraphSAGE for fraud detection

Here nodes are accounts and a directed edge is a payment from sender to receiver.

??? question "Q34. Why is GraphSAGE popular for fraud?"

    It is **inductive**: it learns how to combine a node's features with its neighbours', not one embedding per account. A new account can be scored as soon as it has features and edges, without retraining.

??? question "Q35. What can it do for a brand-new account with no payments?"

    With no neighbours, the neighbour part is zero and the score rests on the account's own features (the W₁ h_i term). So give it good ones: account age, device information, onboarding signals.

    ```python
    new_x = torch.tensor([[7.0]])
    no_edges = torch.empty((2, 0), dtype=torch.long)
    print(sage(new_x, no_edges))    # [[7.]]
    ```

??? question "Q36. Money has direction. How do you use it?"

    By default a node receives only from senders. Use a second layer on the **reversed** edges so it also learns from the accounts it pays.

    ```python
    class TwoWaySAGE(nn.Module):
        def __init__(self, f_in, f_out):
            super().__init__()
            self.incoming = SAGEConv(f_in, f_out)
            self.outgoing = SAGEConv(f_in, f_out)

        def forward(self, x, edge_index):
            a = self.incoming(x, edge_index)
            b = self.outgoing(x, edge_index.flip(0))   # swap source and target
            return torch.cat([a, b], dim=1)

    print(TwoWaySAGE(1, 4)(x, edge_index).shape)    # [3, 8]
    ```
    This helps with **mule** accounts (ones used to pass stolen money on): many incoming payments, then outgoing ones.

??? question "Q37. `SAGEConv` ignores edge features. How do you include amount and time?"

    Write the message yourself. Here e_ij holds the features of one payment.

    ```python
    class EdgeSAGE(MessagePassing):
        def __init__(self, f_in, f_edge, f_out):
            super().__init__(aggr="mean")
            self.lin_msg = nn.Linear(f_in + f_edge, f_out)
            self.lin_self = nn.Linear(f_in, f_out)

        def forward(self, x, edge_index, edge_attr):
            neigh = self.propagate(edge_index, x=x, edge_attr=edge_attr)
            return F.relu(self.lin_self(x) + neigh)

        def message(self, x_j, edge_attr):
            return self.lin_msg(torch.cat([x_j, edge_attr], dim=1))

    edge_attr = torch.randn(edge_index.size(1), 2)   # e.g. log amount, time gap
    print(EdgeSAGE(1, 2, 4)(x, edge_index, edge_attr).shape)   # [3, 4]
    ```

??? question "Q38. How do you choose the aggregator?"

    | `aggr` | Good at spotting |
    |---|---|
    | `"mean"` | a changed **mix** of counterparties |
    | `"max"` | **one** very risky neighbour |
    | `"sum"` | **volume**, such as fan-in |

    You can use several at once: `SAGEConv(f_in, f_out, aggr=["mean", "max"])`.

??? question "Q39. How do you sample neighbours when some merchants have millions of edges?"

    Cap the sample per hop, for example `num_neighbors=[15, 10]`. Random sampling can miss the few suspicious links, so consider sampling recent payments, or filtering by time:

    ```python
    # loader = NeighborLoader(data, num_neighbors=[15, 10], batch_size=1024,
    #                         input_nodes=data.train_mask,
    #                         time_attr="time", input_time=seed_time)
    ```
    `data.time` holds one timestamp per node (use `edge_time` with `time_attr` for edge timestamps), and `seed_time` one per seed. Temporal sampling needs `pyg-lib`. This snippet is a sketch.

??? question "Q40. Fraud is 0.1% of accounts. How do you train?"

    Three options:

    1. **Weight the loss** with `pos_weight`.
    2. **Choose seeds** so each batch holds more fraud: pass the chosen node indices as `input_nodes` (all fraud plus a sample of genuine).
    3. **Focal loss.**

    Sample only the **seeds** for balance and leave the neighbourhoods as they are. Then recalibrate the probabilities and judge with a precision-recall curve on the **real** fraud rate.

??? question "Q41. How would you serve it in real time?"

    - Precompute neighbour aggregates or layer-1 embeddings on a schedule, and combine them with the live transaction.
    - Keep the model to 1 or 2 layers, since each hop costs lookups.
    - Use only edges that existed **before** the transaction, in both training and serving.
    - Watch for drift and for fraudsters who add genuine-looking links as **camouflage**.
