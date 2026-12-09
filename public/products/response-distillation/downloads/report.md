# 响应蒸馏与线性回归

统计为已保存的检查点结果，部分组合尚未完成。

| 数据 | 已保存重复 / 计划 | 完整 / 已有结果 / 计划组数 |
| --- | --- | --- |
| 模拟 | 11,750/12,000 | 58/60/60 |
| LARS Diabetes | 1/1 | 1/1/1 |
| ISLR College（留出） | 1/1 | 1/1/1 |
| UCI Automobile（留出） | 1/1 | 1/1/1 |
| UCI Concrete（留出） | 1/1 | 1/1/1 |
| UCI Ionosphere（留出） | 1/1 | 1/1/1 |

Kumo Large 的固定权重与主种子见配置。每次用完整训练集为带标签 context，一次前向调用查询训练与测试协变量，标签只在 context 中传入；回归取 `q500`，分类取正类概率。两组 OLS 共用设计矩阵，用稳定的最小二乘求解。模拟不含截距，测试响应不加噪声。

## 模拟数据

分面按维度（行）和真系数（列）排列。曲线为中位数，色带为四分位区间。

### Task 1：参数估计

下表在各噪声与系数设定内合并已完成的重复；逐维度和样本量的比较见图。

| 噪声 | β 每维 | 重复 | 原始误差中位数 | 蒸馏误差中位数 | 配对误差下降率 |
| --- | --- | --- | --- | --- | --- |
| Gaussian | -1 | 2000 | 0.08355 | 0.08489 | 49.9% |
| Gaussian | 0 | 1850 | 0.07174 | 0.008922 | 96.5% |
| Gaussian | 1 | 2000 | 0.08216 | 0.08325 | 49.6% |
| Cauchy | -1 | 2000 | 1.971 | 0.1399 | 98.0% |
| Cauchy | 0 | 2000 | 2.097 | 0.01502 | 99.4% |
| Cauchy | 1 | 1900 | 2.132 | 0.143 | 97.7% |

### Task 2：范数收缩

范数及其差值均除以特征数 $d$。最后一列只在发生收缩的重复中检查参数误差是否也下降。

| 噪声 | β 每维 | 配对 Δ范数中位数 | 收缩比例 | 收缩且误差下降 / 收缩次数 |
| --- | --- | --- | --- | --- |
| Gaussian | -1 | -0.001243 | 86.8% | 864/1736 (49.8%) |
| Gaussian | 0 | -0.01348 | 96.5% | 1785/1785 (100.0%) |
| Gaussian | 1 | -0.001219 | 88.2% | 885/1764 (50.2%) |
| Cauchy | -1 | -0.2106 | 78.1% | 1530/1562 (98.0%) |
| Cauchy | 0 | -0.5363 | 99.4% | 1987/1987 (100.0%) |
| Cauchy | 1 | -0.2055 | 78.5% | 1462/1492 (98.0%) |

Gaussian 非零信号组中，87.5% 的重复出现收缩，49.8% 的重复降低了参数误差。两项统计回答不同的问题。

按训练样本量合并各维度与系数设定的收缩比例：

| n | Gaussian | Cauchy |
| --- | --- | --- |
| 200 | 93.0% | 85.8% |
| 400 | 91.4% | 86.1% |
| 600 | 90.5% | 84.1% |
| 800 | 87.8% | 84.8% |
| 1000 | 88.7% | 86.6% |

### Task 3：样本外预测

以独立生成的测试协变量及其无噪声响应为准。下表先计算每个组合的误差中位数，再统计蒸馏方法中位数严格较低的组合数。

| 噪声 | 有数据的组合 | RMSE < OLS | RMSE < Kumo |
| --- | --- | --- | --- |
| Gaussian | 30 | 20 | 30 |
| Cauchy | 30 | 30 | 30 |

## 真实数据：线性回归、非参数回归与二分类

| Dataset | Metric | Original student | Distilled student | Direct Kumo Large |
| --- | --- | --- | --- | --- |
| ISLR College | Coefficient norm / d | 90.785 | 90.981 | — |
| ISLR College | RMSE (applications) | 1,274.421 | 1,132.392 | 857.771 |
| UCI Concrete | RMSE (MPa) | 5.831 | 5.820 | 4.599 |
| UCI Ionosphere | Brier score | 0.1594 | 0.1598 | 0.0725 |
| UCI Ionosphere | Accuracy | 75.0% | 75.0% | 91.7% |

College 用 OLS（699/78），保留原先三个线性案例中蒸馏 RMSE 相对降幅最大的结果。Concrete 用 k 最近邻（$k=3$，927/103），预测抗压强度。Ionosphere 用逻辑回归（$\lambda=0.01$，315/36），蒸馏标签为 Kumo 的正类概率。每例按 seed 42 固定划分一次；不跨数据集比较 RMSE。Brier score 是正类概率的均方误差。

[合并表](figures/real_data/benchmarks.md) · [完整精度 CSV](results/real_benchmarks/summary.csv) · [划分与评估协议](results/real_benchmarks/protocol.md) · [Concrete 留出结果](results/real_benchmarks/concrete/holdout.csv) · [Ionosphere 留出结果](results/real_benchmarks/ionosphere/holdout.csv)

## 原线性案例的完整记录

### 真实数据：LARS Diabetes

**研究背景。** 用基线的年龄、性别、BMI、血压和六项血清指标，预测 442 位糖尿病患者一年后的疾病进展评分。数据来自 [Efron 等人的《Least Angle Regression》](https://doi.org/10.1214/009053604000000067)，[原始数据由作者发布](https://web.stanford.edu/~hastie/Papers/LARS/)。

**为什么用线性模型。** 沿用论文的 64 列二阶设计：10 个主效应、45 个两两交互项和 9 个平方项（二元性别不平方）。模型允许二阶关系，但仍对系数线性，可以直接拟合 OLS。所有标准化统计量只从训练集计算。

**实验划分。** 使用 seed 42 做一次 90%/10% 切分，全部记录用于训练（397 条）或测试（45 条）。完全相同的特征向量留在同一部分。真实数据只评价参数范数和样本外预测。范数基于按训练集特征标准差转换的斜率，不计截距。测试 RMSE 用实测响应计算。直接 Kumo 不输出线性系数。

| 指标 | OLS | 蒸馏 OLS | 直接 Kumo Large |
| --- | --- | --- | --- |
| 参数范数 $\Vert\widehat{\beta}\Vert_2/d$ | 14.608 | 4.276 | — |
| 测试 RMSE (评分单位) | 58.241 | 58.902 | 58.978 |

这是单次划分的结果，不能用来估计收缩概率。范数取决于所用二阶特征的定义和尺度；测试集有 45 人，RMSE 只描述这次划分。

[独立 Markdown 表格](figures/real_data/table.md)

### 真实数据：ISLR College

**研究背景。** 根据美国院校的办学性质、规模、费用、师资等指标，预测收到的申请数 `Apps`。777 所院校的数据来自 1995 年《U.S. News & World Report》，由 StatLib 收录，并用于 [《An Introduction to Statistical Learning》](https://www.statlearning.com/) 的线性回归与正则化练习。数据定义见 [ISLR College 文档](https://search.r-project.org/CRAN/refmans/ISLR/html/College.html)。这是历史数据上的横截面预测比较。

**线性设计。** 不使用院校名称，也排除申请之后的录取人数 `Accept` 和入学人数 `Enroll`。14 个数值指标和公立／私立指示变量各保留主效应，并加入 14 个平方项和 14 个与公私立的交互项，共 43 列。模型对系数线性。所有标准化统计量来自训练集，含截距的训练设计满列秩。

**实验划分。** seed 42 的 90/10 划分：699 所院校训练、78 所院校测试。候选筛选只用训练集内部三折验证；College 被选定之后，才在外层测试集评分一次。

| 指标 | 原始 OLS | 蒸馏 OLS | 直接 Kumo Large |
| --- | ---: | ---: | ---: |
| 参数范数（标准化特征尺度，除以 $d$） | 90.785 | 90.981 | — |
| 测试 RMSE（申请数） | 1,274.421 | 1,132.392 | 857.771 |

蒸馏 OLS 的测试 RMSE 下降 **11.1%**，系数范数增加约 **0.22%**；直接 Kumo 的测试 RMSE 最低。这个案例是经验证筛选出的正例，测试结果只描述这次划分。

[独立 Markdown 表格](figures/real_data/college.md) · [候选筛选与留出测试记录](results/real_contrast/selection.md)

### 真实数据：UCI Automobile

**研究背景。** 用 1985 年车型资料中的品牌、车身、引擎、重量、油耗等指标预测对数车价。[UCI 原始说明](https://archive.ics.uci.edu/ml/machine-learning-databases/autos/imports-85.names)记载，早期研究已用线性回归做车价预测。原始资料有 205 条记录，其中 4 条没有车价；本实验使用全部 201 条有标签记录。

**线性设计。** 不使用保险风险评分 `symboling` 和标准化保险损失 `normalized-losses`；UCI 说明风险评分在制定时参考了车价。数值缺失用训练集的中位数填补，分类变量转为指示列，剔除常量和线性依赖列。标准化只用训练集统计量。最终含截距设计满列秩，共有 45 个斜率。

**实验划分。** seed 42 的固定 90/10 划分：180 条训练、21 条测试。去掉保险字段后，在训练集内部重新做三折验证；选定该案例后才为留出集评分一次。

| 指标 | 原始 OLS | 蒸馏 OLS | 直接 Kumo Large |
| --- | ---: | ---: | ---: |
| 参数范数（标准化特征尺度，除以 $d$） | 0.01360 | 0.01284 | — |
| 测试 RMSE（自然对数车价） | 0.13126 | 0.12766 | 0.09620 |

蒸馏使系数范数下降 **5.6%**、测试 RMSE 下降 **2.7%**。直接 Kumo 在这次划分上最低。测试集只有 21 条，不能用本次差距判断改善是否稳定；对数尺度 RMSE 的降幅也不是美元误差的降幅。

[独立 Markdown 表格](figures/real_data/automobile.md) · [候选筛选与留出测试记录](results/real_contrast/selection.md)

## 模拟图形

| 数据 | 参数误差 | 参数范数 | RMSE |
| --- | --- | --- | --- |
| Gaussian | [PDF](figures/synthetic/gaussian_parameter_error.pdf) | [PDF](figures/synthetic/gaussian_parameter_norm.pdf) | [PDF](figures/synthetic/gaussian_rmse.pdf) |
| Cauchy | [PDF](figures/synthetic/cauchy_parameter_error.pdf) | [PDF](figures/synthetic/cauchy_parameter_norm.pdf) | [PDF](figures/synthetic/cauchy_rmse.pdf) |

## 数据与复现

[模拟逐次指标](results/synthetic/repetitions.csv) · [模拟汇总](results/synthetic/summary.csv) · [真实逐次指标](results/real/repetitions.csv) · [真实汇总](results/real/summary.csv)

每个组合的 NPZ 保留 `params`（原始、蒸馏 OLS 两行）、`prediction_train`（蒸馏响应）、`predictions_test`（原始 OLS、蒸馏 OLS、Kumo 三列）和逐次种子/原始指标。CSV 中的范数、范数差和参考范数均已除以 $d$。旧线性案例另存训练行号；新增任务将固定划分、学生预测及两种教师读出保存在各自的 `holdout.npz` 中。模拟数据可由配置和重复编号逐次还原。
