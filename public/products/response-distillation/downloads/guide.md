# TFM Response Distillation for Linear Regression

## 1. Research objective

研究利用 Tabular Foundation Model（TFM）对原始数据集中的 response 进行重新估计，是否能够改善 OLS 的参数估计和预测表现，以及是否具有隐式的 shrinkage effect。

给定原始数据集

$$
\mathcal D=\{(X_i,Y_i)\}_{i=1}^n,
$$

利用 Kumo Large 得到

$$
\widehat Y_i=f_{\mathcal F}(X_i;\mathcal D),
$$

构造蒸馏数据集

$$
\widetilde{\mathcal D}
=\{(X_i,\widehat Y_i)\}_{i=1}^n.
$$

分别使用 $\mathcal D$ 和 $\widetilde{\mathcal D}$ 拟合 OLS。

模拟数据执行以下三个任务。真实数据的 $\beta^*$ 未知，只执行 Task 2 和 Task 3：

- Task 1: Parameter estimation.
- Task 2: Shrinkage effect.
- Task 3: Out-of-sample prediction.

## 2. Methods

### Method 1: OLS

使用原始数据集 $\mathcal D$ 拟合：

$$
\widehat\beta_{\mathrm{OLS}}
=(X^\top X)^{-1}X^\top Y.
$$

### Method 2: Distilled OLS

使用完整的 $\mathcal D$ 作为 Kumo Large 的 context，原始数据集中的所有 $X_i$ 作为 query，得到

$$
\widehat Y_i=f_{\mathcal F}(X_i;\mathcal D).
$$

使用 $\widetilde{\mathcal D}$ 拟合：

$$
\widehat\beta_{\mathrm{Distill}}
=(X^\top X)^{-1}X^\top\widehat Y.
$$

### Method 3: Kumo Large

使用原始数据集 $\mathcal D$ 作为 context，直接预测新的测试点：

$$
\widehat Y_{\mathrm{test}}
=f_{\mathcal F}(X_{\mathrm{test}};\mathcal D).
$$

Method 3 仅用于 Task 3。

蒸馏过程中不增加样本、不改变 covariates、不引入 penalty、不进行 fine-tuning，也不采用 leave-one-out prediction。

## 3. Experiment I: Synthetic Data

### 3.1 Data generation

考虑线性模型

$$
Y_i=X_i^\top\beta^*+\varepsilon_i,
\qquad X_i\overset{\mathrm{i.i.d.}}{\sim}N(0,I_d).
$$

| Parameter | Setting |
|---|---|
| Sample size $n$ | 200, 400, 600, 800, 1000 |
| Dimension $d$ | 1, 10 |
| True coefficient $\beta^*$ | $-\mathbf 1_d,\mathbf 0_d,\mathbf 1_d$ |
| Repetitions | 200 |
| Test sample size | 1000 |
| Teacher model | Kumo Large |

Noise settings:

| Setting | Noise distribution |
|---|---|
| Gaussian | $\varepsilon_i\sim N(0,1)$ |
| Cauchy | $\varepsilon_i\sim\operatorname{Cauchy}(0,1)$ |

当前实验包含 60 种参数组合。图中两行分别对应 $d=1,10$，三列对应真系数。此前 $d=5$ 的检查点归档于 `previous/d5/`。

每次重复独立生成训练数据和测试 covariates。所有方法共享完全相同的训练数据和测试数据。

OLS 不包含截距项。

### 3.2 Task 1: Parameter estimation

比较 OLS 和 Distilled OLS 的参数估计误差：

$$
E_{\mathrm{OLS}}
=\|\widehat\beta_{\mathrm{OLS}}-\beta^*\|_2,
$$

$$
E_{\mathrm{Distill}}
=\|\widehat\beta_{\mathrm{Distill}}-\beta^*\|_2.
$$

研究参数估计误差随 $n$、$d$、$\beta^*$ 和 noise type 的变化。

绘图：

- 横轴为 sample size $n$。
- 纵轴为 parameter estimation error。
- 不同方法使用不同颜色。
- 按 dimension、noise type 和 true coefficient 分面。

同时保存每次重复得到的完整 coefficient vector。

### 3.3 Task 2: Shrinkage effect

比较蒸馏前后的 parameter norm：

$$
S_{\mathrm{OLS}}
=\|\widehat\beta_{\mathrm{OLS}}\|_2,
$$

$$
S_{\mathrm{Distill}}
=\|\widehat\beta_{\mathrm{Distill}}\|_2.
$$

计算 norm difference：

$$
\Delta S
=S_{\mathrm{Distill}}-S_{\mathrm{OLS}}.
$$

统计发生收缩的比例：

$$
P_{\mathrm{shrink}}
=\frac1R\sum_{r=1}^R
\mathbf 1\left\{
S_{\mathrm{Distill}}^{(r)}
<S_{\mathrm{OLS}}^{(r)}
\right\},
$$

其中 $R=200$。

重点研究：

- Distilled OLS 的 parameter norm 是否系统性地减小。
- 收缩效应如何随 $n$、$d$ 和 noise type 变化。
- 收缩效应是否依赖于真实参数 $\beta^*$。
- 参数收缩是否伴随着参数估计误差的改善。

绘图：

- Parameter norm 随 $n$ 变化的曲线。
- 在 parameter norm 曲线中添加归一化真值 $\|\beta^*\|_2/d$ 作为 reference line。

### 3.4 Task 3: Out-of-sample prediction

独立生成新的测试协变量：

$$
X_j^{\mathrm{test}}\sim N(0,I_d),
\qquad j=1,\ldots,1000.
$$

真实 regression function 为

$$
Y_j^*=(X_j^{\mathrm{test}})^\top\beta^*.
$$

比较以下三种预测方法：

| Method | Prediction |
|---|---|
| OLS | $(X_j^{\mathrm{test}})^\top\widehat\beta_{\mathrm{OLS}}$ |
| Distilled OLS | $(X_j^{\mathrm{test}})^\top\widehat\beta_{\mathrm{Distill}}$ |
| Kumo Large | $f_{\mathcal F}(X_j^{\mathrm{test}};\mathcal D)$ |

以无噪声真值为基准，计算测试 RMSE：

$$
\mathrm{RMSE}
=\sqrt{\frac1{n_{\mathrm{test}}}
\sum_{j=1}^{n_{\mathrm{test}}}
(\widehat Y_j-Y_j^*)^2}.
$$

测试 response 不加入额外噪声。

绘制三种方法的 prediction error 随 sample size $n$ 变化的曲线。

## 4. Experiment II: Real Data

### 4.1 Dataset

使用 [Efron 等人《Least Angle Regression》](https://doi.org/10.1214/009053604000000067)的 [Diabetes 数据](https://web.stanford.edu/~hastie/Papers/LARS/)。442 位患者各有 10 项基线测量（年龄、性别、BMI、血压和六项血清指标），任务是预测一年后的疾病进展评分。按论文第 3.3 节的二阶设计，用 10 个主效应、45 个两两交互和 9 个平方项构成 64 列；二元性别不平方。该模型对系数线性，含截距的训练设计满列秩。

### 4.2 Experimental settings

用 `numpy.random.default_rng(42)` 按完全相同的原始特征向量分组，做一次 90%/10% 切分：397 人训练、45 人测试，全部记录都用上。用训练集统计量标准化 10 项基线测量，再构造二阶项。三个方法共享 64 列设计和该划分，只运行一次；直接 Kumo 和蒸馏使用完整训练集作 context。使用实测进展评分，不加模拟噪声。

两个 OLS 均含截距。计算范数时，用训练集各特征的标准差转换斜率，不计截距。

### 4.3 Task 2: Shrinkage effect

与 Synthetic Data 实验一致，比较

$$
\frac{\|\widehat\beta_{\mathrm{OLS}}\|_2}{d}
\quad\text{and}\quad
\frac{\|\widehat\beta_{\mathrm{Distill}}\|_2}{d}.
$$

比较这次划分的范数差。单次结果不能估计收缩概率。

### 4.4 Task 3: Out-of-sample prediction

在固定的 test set 上比较：

- OLS.
- Distilled OLS.
- Kumo Large.

使用测试患者的实测疾病进展评分计算 RMSE，单位为评分单位。

真实数据只报告一张表：两个 OLS 的归一化参数范数，以及三个方法的测试 RMSE。直接 Kumo 不输出线性系数，因此不计算其参数范数。`report.py` 同时将表格导出到 `figures/real_data/table.md`。单独复现：

```sh
python experiment.py --part real
python experiment.py --part real --verify
python report.py
```

### 4.5 对照案例：ISLR College

保留 Diabetes，另用 [ISLR College](https://search.r-project.org/CRAN/refmans/ISLR/html/College.html) 检查蒸馏能否改善线性预测。数据有 777 所美国院校，目标为申请数 `Apps`。用 15 个主效应（包括公私立指标）、14 个连续变量平方项和 14 个公私立交互项，共 43 列；去除院校名、录取人数和入学人数。用 seed 42 划分 699 所训练、78 所测试，预处理只用训练数据。只评价归一化参数范数和预测 RMSE。

在独立的外层测试前，按训练集三折验证筛选候选；每批只评估内部验证中蒸馏相对改善最大的合格案例。每批均要求直接 Kumo 和蒸馏 OLS 的验证 RMSE 低于原始 OLS。详见 [全部候选与留出测试记录](results/real_contrast/selection.md)，可用 `real_contrast.py` 复现。

### 4.6 对照案例：UCI Automobile

[UCI Automobile](https://archive.ics.uci.edu/dataset/10/automobile) 的目标是自然对数车价。205 条记录中 4 条缺失车价，使用全部 201 条有标签记录，按 seed 42 划为 180 条训练、21 条测试。只用车辆规格；去掉可能泄露车价的保险风险评分与保险损失字段。缺失数值填补、类别编码、标准化和去除线性依赖都在训练集上确定，最终 45 个特征。第三轮采用同样的内部筛选和留出评估方案。

### 4.7 当前真实数据展示：三类任务

主结果只保留 ISLR College 作为线性回归案例：它在原先的三个线性案例中有最大的蒸馏测试 RMSE 相对降幅，沿用原来的固定留出结果。Diabetes 和 Automobile 的原始结果仍可复核。新增两项任务：Concrete Compressive Strength 用 k 最近邻做非参数回归，Ionosphere 用带 L2 惩罚的逻辑回归做二分类。两组学生的模型、超参数和输入相同，只换训练标签；分类蒸馏标签为正类软概率。详见 [预先确定的划分、指标与模型](results/real_benchmarks/protocol.md)。

新增任务使用 `python real_benchmarks.py run concrete` / `python real_benchmarks.py run ionosphere` 各执行一次；将 `run` 改为 `verify` 可用缓存复核。`python report.py` 汇总，不启动推理。

## 5. Visualization and reporting

模拟数据按任务绘图。真实数据用一张合并表对比三种方法：College 报 RMSE 和归一化系数范数，Concrete 报 RMSE，Ionosphere 报 Brier score 和准确率。只比较每个任务内部的指标，不将不同单位合并。

| Task | Main metric | Synthetic figure |
|---|---|---|
| Task 1 | Parameter estimation error | Error versus $n$ |
| Task 2 | $L_2$ parameter norm divided by $d$ | Norm versus $n$ |
| Task 3 | RMSE | Prediction RMSE versus $n$ |

所有实验均采用 paired comparison，即同一次重复中的不同方法使用相同的数据。

参数范数、参考范数和范数差均除以维度 $d$；参数估计误差按原定义计算。

对于 Gaussian setting，可以报告 mean 和 median；对于 Cauchy setting，主要展示 median 和 interquartile range，避免极端观测主导结果。

图形参考 `convergence` 的绘图风格，仅导出 PDF。后绘制的曲线使用半透明线和不同线型，保留重叠曲线的可读性。

## 6. Implementation requirements

这是一个简单的数值实验，不需要构建复杂的工程框架。

- 尽可能复用已有 Kumo Large inference 代码。
- 首先确认 Kumo Large 支持将 context 中的 covariates 再次作为 query；如存在接口限制，应明确报告。
- 正确处理常数 response。
- 同一数据集的各任务共享训练数据及蒸馏结果，不重复执行 inference。
- 使用固定且可复现的 random seeds。
- 保存每次重复的 coefficient vectors、predictions 和 evaluation metrics。
- 支持断点续跑，避免重复执行已完成的实验。
- 使用数值稳定的 least-squares solver。
- 不要建立大量文件或不必要的模块。

建议目录：

```text
response_distillation/
├── config.yaml
├── experiment.py
├── plot.py
├── results/
│   ├── synthetic/
│   └── real/
├── figures/
│   ├── synthetic/
│   └── real_data/
│       └── table.md
└── report.md
```

最终生成一个简洁的 Markdown report，汇报模拟数据的三个任务，以及真实数据的范数和预测比较。

## Appendix: Research motivation

Response distillation 改变 OLS 估计量的方式为

$$
\widehat\beta_{\mathrm{Distill}}
-\widehat\beta_{\mathrm{OLS}}
=(X^\top X)^{-1}X^\top(\widehat Y-Y).
$$

本实验希望研究 TFM 是否能够在不改变 statistical model、不显式引入 penalty 的情况下，通过重新估计 response 产生隐式的 regularization effect。

三个 Tasks 分别对应三个独立的问题：

1. 是否能够改善参数估计？
2. 是否具有参数收缩效应？
3. 蒸馏后的简单统计模型是否能够获得更好的预测表现，甚至超过 TFM 本身？

不要预设三个现象必然同时发生，也不要预设蒸馏一定能够改善估计结果。
