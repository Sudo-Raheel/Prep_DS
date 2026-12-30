# PyTorch and PyTorch Geometric: interview Q&A

Click a question to reveal the answer. Questions marked "GNN Qn" refer to the Graph neural networks interview Q&A.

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

??? question "Q1. What are a class, an object, `__init__` and `self`?"

    A **class** is a blueprint. An **object** is one thing built from it.

    ```python
    class Account:
        def __init__(self, name, balance):
            self.name = name
            self.balance = balance

        def pay(self, amount):
            self.balance = self.balance - amount

    a = Account("Asha", 100)
    b = Account("Ravi", 500)

    a.pay(30)
    print(a.balance)    # 70
    print(b.balance)    # 500
    ```


    | Term | Meaning here |
    |---|---|
    | `Account` | the class |
    | `a`, `b` | two objects |
    | `__init__` | runs when an object is created |
    | `self` | the object being worked on |
    | `self.balance` | an **attribute**, stored on that object |
    | `pay` | a **method** |

    `a.pay(30)` becomes `Account.pay(a, 30)`, so `self` is `a`.

    **In PyTorch:** `__init__` creates layers and stores them on `self`; `forward` uses them.

    **Common mistakes:** forgetting `self` in the arguments gives a `TypeError`; writing `balance = balance` instead of `self.balance = balance` makes a temporary variable that disappears.

??? question "Q2. Class attribute versus instance attribute?"

    A **class attribute** is shared by all objects. An **instance attribute** (`self.x`) belongs to one.

    ```python
    class Txn:
        currency = "INR"              # class attribute
        def __init__(self, amount):
            self.amount = amount      # instance attribute

    t1 = Txn(10)
    t2 = Txn(20)
    print(t1.amount, t2.amount)       # 10 20
    print(t1.currency, t2.currency)   # INR INR

    Txn.currency = "USD"
    print(t1.currency, t2.currency)   # USD USD
    ```

    Python looks on the object first, then on the class.

    **Surprise 1: assigning through an object** creates a new attribute that hides the shared one.

    ```python
    t1.currency = "EUR"
    print(t1.currency, t2.currency)   # EUR USD
    ```

    **Surprise 2: shared lists.**

    ```python
    class Bad:
        history = []                  # one list for everyone

    a = Bad()
    b = Bad()
    a.history.append(5)
    print(b.history)                  # [5]

    class Good:
        def __init__(self):
            self.history = []         # one list per object
    ```

    **Rule:** class attributes for constants, `self.` for anything that differs or changes.

??? question "Q3. What are inheritance and `super()`?"

    **Inheritance** lets a child class reuse the parent's attributes and methods. `super()` calls the **parent's** version.

    ```python
    class Txn:
        def __init__(self, amount):
            self.amount = amount
        def describe(self):
            return "amount " + str(self.amount)

    class FraudTxn(Txn):
        def __init__(self, amount, reason):
            super().__init__(amount)         # parent sets self.amount
            self.reason = reason
        def describe(self):                  # overrides the parent method
            base = super().describe()
            return base + ", reason " + self.reason

    f = FraudTxn(500, "velocity")
    print(f.describe())            # amount 500, reason velocity
    print(isinstance(f, Txn))      # True
    ```


    | Term | Meaning |
    |---|---|
    | parent (base) class | `Txn` |
    | child (subclass) | `FraudTxn` |
    | override | child redefines a parent method |

    Skip `super().__init__(amount)` and `self.amount` is never created, so `describe()` raises `AttributeError`.

    **In PyTorch** `super().__init__()` sets up parameter tracking; without it `self.lin = nn.Linear(4, 2)` fails. In `MessagePassing` layers you pass settings up: `super().__init__(aggr="mean")`.

??? question "Q4. What are dunder methods?"

    "Dunder" means **double underscore**: methods Python calls for you when you use ordinary syntax.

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
        def __repr__(self):
            return "Box(" + str(self.items) + ")"

    b = Box([5, 6, 7])
    print(len(b))     # 3
    print(b[1])       # 6
    print(b(10))      # 50
    print(b)          # Box([5, 6, 7])
    ```


    | You write | Python calls |
    |---|---|
    | `Box([5, 6, 7])` | `__init__` |
    | `len(b)` | `__len__` |
    | `b[1]` | `__getitem__` |
    | `b(10)` | `__call__` |
    | `print(b)` | `__repr__` (when there is no `__str__`) |

    **In PyTorch:** `model(x)` uses `nn.Module.__call__`, which runs `forward`; a `Dataset` only needs `__len__` and `__getitem__`, and `DataLoader` calls them.

    **Trap:** write `model(x)`, not `model.forward(x)`, or hooks are skipped (Q6).


## B. PyTorch classes

??? question "Q5. What must every model class do?"

    1. Inherit `nn.Module`. 2. Call `super().__init__()`. 3. Create layers in `__init__`. 4. Compute in `forward`.

    **Symbols:** N = rows, F_in = input features, H = hidden size, F_out = output size. MLP = multi-layer perceptron.

    ```python
    class MLP(nn.Module):
        def __init__(self, f_in, hidden, f_out):
            super().__init__()
            self.lin1 = nn.Linear(f_in, hidden)
            self.lin2 = nn.Linear(hidden, f_out)

        def forward(self, x):
            h = F.relu(self.lin1(x))     # [N, hidden]
            return self.lin2(h)          # [N, f_out]

    model = MLP(1, 4, 2)
    print(model(x).shape)                # torch.Size([3, 2])
    ```


    | `nn.Module` gives you | Does |
    |---|---|
    | `model.parameters()` | all weights, for the optimizer |
    | `model.to(device)` | moves to CPU or GPU |
    | `model.train()`, `model.eval()` | switches mode |
    | `model.state_dict()` | weights to save |

    **Parameters:** lin1 = 4 weights + 4 biases = 8; lin2 = 8 + 2 = 10; total **18**.

    Things with weights go in `__init__`; things without (`F.relu`) can be called in `forward`.

??? question "Q6. Why `model(x)` and not `model.forward(x)`?"

    `model(x)` runs `__call__`, which runs any **hooks** and then `forward`. A hook is an extra function attached to a module, run automatically.

    ```python
    layer = nn.Linear(2, 3)
    z = torch.randn(5, 2)

    def show(module, inputs, output):
        print("output shape:", output.shape)

    handle = layer.register_forward_hook(show)
    y = layer(z)            # prints: output shape: torch.Size([5, 3])
    y = layer.forward(z)    # prints nothing
    handle.remove()
    ```


    | Hook argument | What it is |
    |---|---|
    | `module` | the layer that ran |
    | `inputs` | tuple of what went in |
    | `output` | what came out |

    **Uses:** saving embeddings, debugging shapes or missing values, inspecting gradients (backward hooks).

    ```python
    saved = {}
    def keep(module, inputs, output):
        saved["h"] = output.detach()    # no gradient tracking

    handle = layer.register_forward_hook(keep)
    layer(z)
    handle.remove()
    print(saved["h"].shape)             # torch.Size([5, 3])
    ```

    For a GNN, attach to `model.conv1` to get embeddings for XGBoost. **Trap:** call `handle.remove()`, or hooks pile up.

??? question "Q7. What if you forget `super().__init__()`?"

    Assigning a layer raises `AttributeError`: `nn.Module` hasn't created its **registries** (internal dictionaries).

    ```python
    class Broken(nn.Module):
        def __init__(self):
            self.lin = nn.Linear(2, 3)   # super().__init__() missing

    # Broken()  ->  AttributeError: cannot assign module before Module.__init__() call
    ```


    | Registry | Holds |
    |---|---|
    | `_parameters` | weights defined directly on the module |
    | `_modules` | child layers |
    | `_buffers` | saved, untrained tensors |

    That filing is what lets `parameters()`, `.to(device)` and `state_dict()` find your layers.

    **A quiet case:**

    ```python
    class Quiet(nn.Module):
        def __init__(self):
            self.k = 5          # plain number: no error here

    m = Quiet()
    print(m.k)                  # 5
    # list(m.parameters())  ->  AttributeError: no '_parameters'
    ```

    **Rule:** make `super().__init__()` the first line.

??? question "Q8. Parameter, buffer, plain tensor?"

    | Kind | Trained | Saved in `state_dict` | Moves with `.to(device)` |
    |---|---|---|---|
    | `nn.Parameter` | yes | yes | yes |
    | buffer | no | yes | yes |
    | plain tensor attribute | no | **no** | **no** |

    `state_dict` = dictionary of saved weights; a tensor is a multi-dimensional array.

    **Symbols:** x = input, w = learned scale, mean = fixed number subtracted.

    ```python
    class Scale(nn.Module):
        def __init__(self):
            super().__init__()
            self.w = nn.Parameter(torch.ones(1))                # trained
            self.register_buffer("mean", torch.tensor([2.0]))   # saved, not trained
            self.temp = torch.tensor([9.0])                     # plain

        def forward(self, x):
            return self.w * (x - self.mean)

    s = Scale()
    print(s(torch.tensor([5.0])))        # w*(5-2) = 3
    print(list(s.state_dict().keys()))   # ['w', 'mean']
    ```

    **Use:** parameter for what the optimizer learns; buffer for fixed values needed at inference (training mean and standard deviation, batch-norm running statistics); plain tensor for temporaries.

    **The bug:** if `mean` were plain, after `s.to("cuda")` it stays on the CPU (device mismatch), and after reload it is not restored, so predictions can be silently wrong. **Fraud:** store amount-scaling statistics as buffers.

??? question "Q9. `nn.ModuleList` versus a Python list?"

    `nn.ModuleList` **registers** its layers; a plain list **hides** them.

    ```python
    class WithList(nn.Module):
        def __init__(self):
            super().__init__()
            self.layers = [nn.Linear(4, 4), nn.Linear(4, 4)]

    class WithModuleList(nn.Module):
        def __init__(self):
            super().__init__()
            self.layers = nn.ModuleList([nn.Linear(4, 4), nn.Linear(4, 4)])

    print(len(list(WithList().parameters())))         # 0
    print(len(list(WithModuleList().parameters())))   # 4  (2 weights, 2 biases)
    ```


    | With a plain list | Effect |
    |---|---|
    | `parameters()` | missing, optimizer **never updates them** |
    | `.to(device)` | stay on CPU |
    | `state_dict()` | not saved |
    | `eval()` | mode not switched |

    On a CPU the forward pass still runs, so the loss may fall while these stay random.

    A `ModuleList` is only a container with no `forward`, so you write the loop:

    ```python
    def forward(self, x):
        for layer in self.layers:
            x = layer(x).relu()
        return x
    ```

    Use it when the number of layers is a setting (`num_layers=3`). `nn.ModuleDict` does the same for named layers, e.g. one per edge type.

??? question "Q10. `ModuleList` or `Sequential`?"

    `nn.Sequential` **runs** its layers in order. `nn.ModuleList` only **stores** them.

    ```python
    seq = nn.Sequential(
        nn.Linear(4, 8),
        nn.ReLU(),
        nn.Linear(8, 2),
    )
    z = torch.randn(3, 4)     # 3 rows, 4 features
    print(seq(z).shape)       # torch.Size([3, 2])
    ```

    The same with a `ModuleList` needs the loop:

    ```python
    layers = nn.ModuleList([nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2)])
    for layer in layers:
        z = layer(z)
    ```


    | | `Sequential` | `ModuleList` |
    |---|---|---|
    | Has `forward` | yes | no |
    | Extra inputs per layer | awkward | easy |
    | Skip connections | not directly | yes |
    | Registers parameters | yes | yes |

    **Why GNNs mostly use `ModuleList`:** a graph convolution needs `conv(x, edge_index)`, and `nn.Sequential` passes only one output on.

    ```python
    for conv in self.convs:
        x = conv(x, edge_index).relu()
    ```

    PyG has its own `torch_geometric.nn.Sequential` that declares inputs, but the loop is clearer.

    **Rule:** a straight one-input chain (an MLP head) goes in `Sequential`; anything else in `ModuleList`.

??? question "Q11. What do `train()` and `eval()` do, and what is `no_grad`?"

    `train()` and `eval()` change how some layers behave. `torch.no_grad()` stops recording for gradients. They are independent.

    **Symbols:** p = dropout probability.

    | Layer | `train()` | `eval()` |
    |---|---|---|
    | Dropout | zeroes with probability p, scales the rest by 1/(1−p) | nothing |
    | BatchNorm | batch mean and variance, updates running ones | stored running ones |
    | Linear, ReLU | same | same |

    ```python
    drop = nn.Dropout(p=0.5)
    ones = torch.ones(6)
    drop.train()
    print(drop(ones))     # random mix of 0 and 2
    drop.eval()
    print(drop(ones))     # all 1

    w = torch.tensor(3.0, requires_grad=True)
    with torch.no_grad():
        v = w * 2
    print(v.requires_grad)     # False
    ```

    **Inference uses both:**

    ```python
    model.eval()
    with torch.no_grad():
        out = model(x)
    model.train()
    ```

    **Traps:** `eval()` alone still tracks gradients (memory); `no_grad()` alone leaves dropout on, so scores vary; forgetting `train()` after validation removes dropout from later epochs.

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

    **The five steps, in order:**

    | Step | Call | If you forget it |
    |---|---|---|
    | 1 | `zero_grad()` | old gradients are added to new ones |
    | 2 | `model(x)` | nothing to compare |
    | 3 | loss | nothing to minimise |
    | 4 | `backward()` | gradients stay empty |
    | 5 | `step()` | weights never change |

    **Symbols:** y = true labels, lr = learning rate (step size). **Fraud:** pass `weight=` to `cross_entropy` to raise the cost of missing fraud.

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

    | Method | Returns |
    |---|---|
    | `__len__` | number of rows |
    | `__getitem__(i)` | one (features, label) pair |

    With 3 rows and `batch_size=2` you get shapes [2, 1] then [1, 1]; `drop_last=True` would skip the short batch. Use `shuffle=True` for training. For one large graph use `NeighborLoader` instead (Q25).

??? question "Q14. `view`, `reshape`, `unsqueeze`?"

    `view` needs memory laid out contiguously and never copies. `reshape` copies if it has to. `unsqueeze` adds a dimension of size 1.

    ```python
    a = torch.arange(6).view(2, 3)
    print(a.t().reshape(6))        # .view(6) would fail here
    print(a.unsqueeze(0).shape)    # torch.Size([1, 2, 3])
    ```

    **Example:** `a = [[0, 1, 2], [3, 4, 5]]` has shape [2, 3]. Its transpose `a.t()` is [3, 2], but the numbers in memory are still in the old order, so `view` refuses and `reshape` makes a copy.

    `squeeze` is the reverse of `unsqueeze`. In a GNN, `out.squeeze(1)` turns [N, 1] into [N] before a binary loss. `-1` means 'work this size out', e.g. `x.view(-1, 1)`.


## C. PyTorch Geometric

??? question "Q15. What is a `Data` object?"

    A container for one graph.

    ```python
    from torch_geometric.data import Data

    data = Data(x=x, edge_index=edge_index, y=y)
    print(data.num_nodes, data.num_edges, data.num_node_features)   # 3 4 1
    print(data.is_undirected())                                     # True
    ```

    | Field | Shape | Holds |
    |---|---|---|
    | `x` | [N, F] | node features |
    | `edge_index` | [2, E] | sources and targets |
    | `edge_attr` | [E, D] | edge features, D per edge |
    | `y` | [N] or [1] | node or graph labels |

    Here N = 3, E = 4 (each undirected edge twice). `data.to(device)` moves every tensor. `data.validate()` checks the indices.

??? question "Q16. How are several graphs batched?"

    They are joined into one big disconnected graph. Node indices are shifted, and `batch` records which graph each node belongs to.

    ```python
    from torch_geometric.data import Batch

    big = Batch.from_data_list([data, data])
    print(big.edge_index[:, 4:])   # indices 3, 4, 5
    print(big.batch)               # tensor([0, 0, 0, 1, 1, 1])
    ```

    **Why shift indices?** Both graphs have nodes 0, 1, 2. In one big graph the second graph's nodes become 3, 4, 5. No edge joins the two, so messages never cross between graphs. PyG's `DataLoader` does this for you.

??? question "Q17. What does `global_mean_pool` do?"

    It averages node vectors per graph, using `batch`.

    ```python
    from torch_geometric.nn import global_mean_pool

    print(global_mean_pool(big.x, big.batch))   # tensor([[2.], [2.]])
    ```

    **Example:** graph 0 has values 1, 2, 3, so its mean is 2; the same for graph 1. The result has one row per graph, shape [number of graphs, F]. `global_add_pool` would give 6 for each, and `global_max_pool` 3.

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

    **The flow for node 1** (neighbours 0 and 2, values 1 and 3):

    | Stage | Result |
    |---|---|
    | `message` | 1 and 3, one row per incoming edge |
    | aggregate (`add`) | 4 |
    | `update` (default) | 4 |

    Node 1's own value 2 is not included unless you add self-loops or handle it in `forward`.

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

    **Example**, edge 0 → 1: `x_j` = x[0] = 1 (sender) and `x_i` = x[1] = 2 (receiver), so the message is 1 − 2 = −1. Node 1 also gets 3 − 2 = 1 from node 2, and `max` keeps **1**. Differences like this help under heterophily.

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

    **Line by line:**

    | Line | Does |
    |---|---|
    | `add_self_loops` | node includes itself |
    | `degree(dst, n)` | counts incoming edges: 2, 3, 2 |
    | `norm` | 1/√(d_src d_dst), one per edge |
    | `self.lin(x)` | weights the features |
    | `message` | scales each sender's row |

    `norm.view(-1, 1)` makes it a column so it multiplies every feature. Result matches the hand calculation (GNN Q7).

??? question "Q21. How do you check it against the built-in layer?"

    ```python
    from torch_geometric.nn import GCNConv

    ref = GCNConv(1, 1, bias=False)
    with torch.no_grad():
        ref.lin.weight.fill_(1.0)
    assert torch.allclose(ref(x, edge_index), layer(x, edge_index))
    ```

    **Why do this?** It is the quickest proof your layer is right: same weights, same input, same output. `torch.allclose` compares with a small tolerance, because floating point rarely matches exactly. In a real test, use random input and several features.

??? question "Q22. What shape does `GATConv` return with several heads?"

    GAT is a graph attention network, and each **head** is a separate attention calculation. With `concat=True` the output width is F_out × heads; with `concat=False` the heads are averaged.

    ```python
    from torch_geometric.nn import GATConv

    print(GATConv(1, 8, heads=4)(x, edge_index).shape)                 # [3, 32]
    print(GATConv(1, 8, heads=4, concat=False)(x, edge_index).shape)   # [3, 8]
    ```

    So the next layer's input size must be 32 in the first case.

    **Count it:** 8 outputs × 4 heads = 32. A common pattern is

    ```python
    # conv1 = GATConv(f_in, 8, heads=4)                        # out 32
    # conv2 = GATConv(32, n_classes, heads=1, concat=False)
    ```

    Concatenate in hidden layers, average in the last one.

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

    With `num_layers=3`, `hidden=16`: `sizes = [1, 16, 16, 2]`, giving layers 1→16, 16→16, 16→2. No ReLU or dropout after the last layer, because the loss expects raw scores.

??? question "Q24. How do you train on only some nodes?"

    Use a boolean **mask**. All nodes pass messages, but only marked nodes enter the loss.

    ```python
    data.train_mask = torch.tensor([True, True, False])
    net = Net(1, 16, 2)
    out = net(data.x, data.edge_index)
    loss = F.cross_entropy(out[data.train_mask], data.y[data.train_mask])
    loss.backward()
    ```

    **Example:** mask [True, True, False] means node 2 sends and receives messages but has no loss term. This is transductive training. Keep separate `train_mask`, `val_mask`, `test_mask`; with time data, make them by time.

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

    | Argument | Meaning |
    |---|---|
    | `num_neighbors=[10, 5]` | sample sizes at hop 1 and 2 |
    | `batch_size` | number of seeds |
    | `input_nodes` | which nodes can be seeds |

    See GNN Q37 for what is inside a batch. This loop was not run.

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

    **Two node types** (user with 4 features, merchant with 6) and two relations. `to_hetero` copies each layer once per relation and sums the results per node type. Without the reverse relation `paid_by`, users would receive no messages.

??? question "Q27. Common bugs and their fixes?"

    | Symptom | Likely cause |
    |---|---|
    | Index out of range in `propagate` | an index in `edge_index` is N or larger |
    | dtype error on `edge_index` | it must be `torch.long` |
    | Wrong results, no error | shape is [E, 2]; use `edge_index.t().contiguous()` |
    | Device mismatch | model and `data` not both moved with `.to(device)` |
    | Random predictions at test time | forgot `model.eval()` |
    | Some weights never change | layers kept in a plain list |

    **Quick checks before training:**

    ```python
    print(edge_index.dtype, edge_index.shape, int(edge_index.max()), data.num_nodes)
    print(data.validate())
    ```


## D. `SAGEConv` and `GraphConv` in depth

**Symbols:** h_i = features of node i, h_i' = its new features, N(i) = neighbours of i, W₁ and W₂ = learned weight matrices, e_ji = weight of the edge from j to i.

??? question "Q28. What do the two layers compute?"

    - **`SAGEConv`** (GraphSAGE): h_i' = W₁ h_i + W₂ · mean(h_j for j in N(i))
    - **`GraphConv`**: h_i' = W₁ h_i + W₂ · Σ e_ji h_j, summed over j in N(i)

    Both keep **separate weights** for the node itself and its neighbours. The main default difference is **mean** versus **sum**. The original GraphSAGE paper writes it with concatenation and an activation; the PyG layer adds the two parts and leaves the activation to you.

    See GNN Q8 and its discussion for weight shapes: both layers have two [out, in] matrices, 1,056 parameters for 16 → 32, against 544 for GCN.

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

    **Node 1 step by step:** self = 2, neighbours 1 and 3. SAGE: 2 + mean(1, 3) = 2 + 2 = **4**. GraphConv: 2 + (1 + 3) = **6**. Nodes 0 and 2 have one neighbour, so mean and sum agree.

??? question "Q30. Which weight is which inside the layer?"

    ```python
    for name, p in sage.named_parameters():
        print(name)    # lin_l.weight (neighbours), lin_r.weight (self)

    for name, p in gconv.named_parameters():
        print(name)    # lin_rel.weight (neighbours), lin_root.weight (self)
    ```

    | Layer | Neighbours | Self |
    |---|---|---|
    | `SAGEConv` | `lin_l` | `lin_r` |
    | `GraphConv` | `lin_rel` | `lin_root` |

    The bias sits with the neighbour matrix.

??? question "Q31. How do you use edge weights, such as transaction amounts?"

    `GraphConv` accepts `edge_weight`, one number per edge. `SAGEConv` does not.

    ```python
    # edges in order: 0->1, 1->0, 1->2, 2->1
    edge_weight = torch.tensor([10.0, 1.0, 1.0, 1.0])
    print(gconv(x, edge_index, edge_weight))   # node 1: 2 + 10*1 + 1*3 = 15
    ```

    Large raw amounts dominate the sum, so scale them first, for example with a logarithm.

    **Node 1:** self 2, plus edge 0→1 (weight 10, value 1) and edge 2→1 (weight 1, value 3): 2 + 10 + 3 = **15**. Without weights it was 6. The order of `edge_weight` must match the columns of `edge_index`.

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

    | Part | Role |
    |---|---|
    | `aggr="mean"` | averages the messages |
    | `lin_neigh` | weights the neighbour summary |
    | `lin_self` | weights the node's own features |

    No activation inside, matching PyG's layer.

??? question "Q33. When would you choose each?"

    | Choose | When |
    |---|---|
    | `SAGEConv` | degrees vary a lot, neighbour sampling, you care about **proportions** |
    | `GraphConv` | **counts** matter (number of transfers) or you have edge weights |
    | `GCNConv` | simple homophilous graphs (neighbours tend to share a class) |

    **Trap:** with sum, hub nodes can produce very large values, so normalize the layer outputs.

    **Fraud example:** an account with 2 senders of risk 5 and one with 200 senders of risk 5 look the same to a mean (5) but very different to a sum (10 against 1,000). Use both if both matter.


## E. GraphSAGE for fraud detection

Here nodes are accounts and a directed edge is a payment from sender to receiver.

??? question "Q34. Why is GraphSAGE popular for fraud?"

    It is **inductive**: it learns how to combine a node's features with its neighbours', not one embedding per account. A new account can be scored as soon as it has features and edges, without retraining.

    **Example:** account D opens today. A per-account embedding table has no row for it. GraphSAGE runs the learned weights on D's features and its first payments.

??? question "Q35. What can it do for a brand-new account with no payments?"

    With no neighbours, the neighbour part is zero and the score rests on the account's own features (the W₁ h_i term). So give it good ones: account age, device information, onboarding signals.

    ```python
    new_x = torch.tensor([[7.0]])
    no_edges = torch.empty((2, 0), dtype=torch.long)
    print(sage(new_x, no_edges))    # [[7.]]
    ```

    In the example the input is 7 and both weights are 1, so the output is 7: only the self term. **Trap:** fraudsters often use new accounts, so weak onboarding features are a real gap.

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

    **Example:** account M receives from A, B, C and sends to D. The `incoming` layer summarizes A, B, C; the `outgoing` layer, on flipped edges, summarizes D. Concatenating gives width 4 + 4 = **8**.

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

    **Shapes:** `x_j` is [E, F_in], `edge_attr` is [E, 2], joined [E, F_in + 2], then [E, F_out], averaged to [N, F_out]. Log-scale amounts first.

??? question "Q38. How do you choose the aggregator?"

    | `aggr` | Good at spotting |
    |---|---|
    | `"mean"` | a changed **mix** of counterparties |
    | `"max"` | **one** very risky neighbour |
    | `"sum"` | **volume**, such as fan-in |

    You can use several at once: `SAGEConv(f_in, f_out, aggr=["mean", "max"])`.

    **Example:** senders with risk 0.1, 0.1, 0.9: mean 0.37, max 0.9, sum 1.1. With `aggr=["mean", "max"]` the layer sees both 0.37 and 0.9.

??? question "Q39. How do you sample neighbours when some merchants have millions of edges?"

    Cap the sample per hop, for example `num_neighbors=[15, 10]`. Random sampling can miss the few suspicious links, so consider sampling recent payments, or filtering by time:

    ```python
    # loader = NeighborLoader(data, num_neighbors=[15, 10], batch_size=1024,
    #                         input_nodes=data.train_mask,
    #                         time_attr="time", input_time=seed_time)
    ```

    `data.time` holds one timestamp per node (use `edge_time` with `time_attr` for edge timestamps), and `seed_time` one per seed. Temporal sampling needs `pyg-lib`. This snippet is a sketch.

    Sampling recent payments uses only the past if `input_time` is the time being scored, which also prevents leakage. See GNN Q37 on fidelity.

??? question "Q40. Fraud is 0.1% of accounts. How do you train?"

    Three options:

    1. **Weight the loss** with `pos_weight`.
    2. **Choose seeds** so each batch holds more fraud: pass the chosen node indices as `input_nodes` (all fraud plus a sample of genuine).
    3. **Focal loss.**

    Sample only the **seeds** for balance and leave the neighbourhoods as they are. Then recalibrate the probabilities and judge with a precision-recall curve on the **real** fraud rate.

    **Example:** 1,000 fraud and 999,000 genuine accounts. Seeds could be all 1,000 fraud plus 10,000 genuine, about 9% fraud. If p is the model's probability and β = 10,000/999,000 the share of genuine kept, the corrected value is βp / (βp + 1 − p).

??? question "Q41. How would you serve it in real time?"

    - Precompute neighbour aggregates or layer-1 embeddings on a schedule, and combine them with the live transaction.
    - Keep the model to 1 or 2 layers, since each hop costs lookups.
    - Use only edges that existed **before** the transaction, in both training and serving.
    - Watch for drift and for fraudsters who add genuine-looking links as **camouflage**.

    | Stage | What is computed |
    |---|---|
    | batch job, e.g. hourly | neighbour aggregates per account |
    | at payment time | look up aggregates, add live features, score |

    The aggregates are slightly stale; decide how stale is acceptable.
