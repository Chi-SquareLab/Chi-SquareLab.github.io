# 真实数据：线性回归、非参数回归与二分类

| Dataset | Metric | Original student | Distilled student | Direct Kumo Large |
| --- | --- | --- | --- | --- |
| ISLR College | Coefficient norm / d | 90.785 | 90.981 | — |
| ISLR College | RMSE (applications) | 1,274.421 | 1,132.392 | 857.771 |
| UCI Concrete | RMSE (MPa) | 5.831 | 5.820 | 4.599 |
| UCI Ionosphere | Brier score | 0.1594 | 0.1598 | 0.0725 |
| UCI Ionosphere | Accuracy | 75.0% | 75.0% | 91.7% |

College 用 OLS（699/78），保留原先三个线性案例中蒸馏 RMSE 相对降幅最大的结果。Concrete 用 k 最近邻（$k=3$，927/103），预测抗压强度。Ionosphere 用逻辑回归（$\lambda=0.01$，315/36），蒸馏标签为 Kumo 的正类概率。每例按 seed 42 固定划分一次；不跨数据集比较 RMSE。Brier score 是正类概率的均方误差。
