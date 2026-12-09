# 真实数据对照案例的筛选记录

LARS Diabetes 保留。为了找出蒸馏 OLS 也能改善预测的对照例，额外筛选了下列三批候选。每个数据集先用 seed 42 留出 10%，再只在剩余 90% 内做三折验证；对训练折以外的预测汇总平方误差后计算 RMSE。候选资格：验证 RMSE 同时满足蒸馏 OLS 和直接 Kumo 均低于 OLS；每批选蒸馏相对改善最大的一个，才评估它的外层测试集。特征处理只使用当次训练行的统计量。表中是相对该行 OLS 的百分比，不跨数据集平均。

| 批次 | 候选 | 内部验证：蒸馏 OLS 的 RMSE 变化 | 内部验证：直接 Kumo 的 RMSE 变化 | 外层测试：蒸馏 OLS 的 RMSE 变化 |
| --- | --- | ---: | ---: | ---: |
| 1 | Ames Housing | −0.03% | −8.56% | +0.27% |
| 1 | Communities and Crime | +0.67% | −2.98% | 未评分 |
| 2 | Automobile（原特征，后弃用） | −2.72% | −21.42% | 未评分 |
| 2 | Red Wine Quality | +0.006% | −6.08% | 未评分 |
| 2 | Concrete Strength | +0.31% | −33.78% | 未评分 |
| 2 | ISLR College | −3.34% | −9.95% | −11.14% |
| 3 | Automobile（排除保险字段） | −2.83% | −22.59% | −2.75% |
| 3 | ISLR Hitters | −1.56% | −34.13% | 未评分 |
| 3 | ISLR Auto MPG | −2.52% | −18.58% | 未评分 |

Ames 第一轮入选，留出集没有复现验证中的轻微改善；第二轮 College 入选且在留出集改善。第三轮发现 [UCI 的 `symboling` 定义](https://archive.ics.uci.edu/ml/machine-learning-databases/autos/imports-85.names)使用了车价，故弃用原版 Automobile 结果。保持 Automobile 的原留出行不变，在去除保险风险和保险损失两列后重新比较训练集内部验证。修正过的 Automobile 在第三轮入选，随后首次评分留出集。College 与 Automobile 是经筛选的正例，不能用来估计蒸馏的一般成功率，也不能比较不同单位的绝对 RMSE。

- 第一轮：[验证记录](round1/screen.json) · [留出结果](round1/holdout.csv)
- 第二轮：[验证记录](round2/screen.json) · [留出结果](round2/holdout.csv)
- 第三轮：[验证记录](round3/screen.json) · [留出结果](round3/holdout.csv)

GPU 复现：`python real_contrast.py screen --batch 3 --output /path/to/new-results`，再运行 `python real_contrast.py holdout --output /path/to/new-results`。其他批次将 `--batch` 改为 `1` 或 `2`，使用独立输出目录。每轮只评分一份留出集。
