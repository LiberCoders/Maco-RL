<p align="center">
  <img src="assets/images/README_headers.png" width="420" alt="Maco-RL — More than Another Coder">
</p>

<h1 align="center">Maco-RL: Scaling Agent Capabilities with Mixed-Task Reinforcement Learning</h1>

<p align="center">
Jiacheng Zhang<sup>1,2,*</sup> · Qixing Zhou<sup>1,2,*</sup> · Haiyang Wang<sup>2,†</sup> · Qipeng Gu<sup>2</sup> · Shuzhe Wu<sup>2</sup><br>
Feiyang Pan<sup>2</sup> · Lue Fan<sup>1,†</sup> · Dandan Tu<sup>2,†</sup> · Zhaoxiang Zhang<sup>1,†</sup>
</p>

<p align="center">
<sup>1</sup> Institute of Automation, Chinese Academy of Sciences · <sup>2</sup> Huawei Technologies Co., Ltd<br>
<sup>*</sup> Equal contribution · <sup>†</sup> Corresponding authors
</p>

<p align="center">
  <a href="https://arxiv.org/abs/2611.34703"><img src="https://img.shields.io/badge/arxiv-2611.34703-b31b1b.svg" alt="arxiv: 2611.34703"></a>
  <a href="downloads/Maco-RL.pdf"><img src="https://img.shields.io/badge/PDF-Download-blue.svg" alt="PDF: Download"></a>
  <a href="https://libercoders.github.io/Maco-RL/"><img src="https://img.shields.io/badge/Project-Page-802c44.svg" alt="Project Page"></a>
  <a href="https://creativecommons.org/licenses/by/4.0/" title="Paper licence as published on arXiv"><img src="https://img.shields.io/badge/Paper_licence-CC_BY_4.0-green.svg" alt="Paper licence: CC BY 4.0"></a><br>
  <a href="../README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <a href="https://paperswithcode.co/api/v1/papers/2611.34703/leaderboard-badge-link?eval=51306"><img src="https://paperswithcode.co/api/v1/papers/2611.34703/leaderboard-badge.svg?eval=51306&amp;live=1" alt="Papers with Code: Claw-Eval (General, Pass³) live leaderboard"></a>
</p>

<p align="center">
  <a href="#news">最新动态</a> · <a href="#results">实验结果</a> ·
  <a href="#efficiency">训练效率</a> · <a href="#method">方法概述</a> · <a href="#citation">引用</a>
</p>

<a id="overview"></a>

## 🔎 工作简介

**Maco-RL** 通过 MixRL 扩展智能体能力，结合异步 rollout 与**三缓冲区采样（Tri-Buffer Sampling，TBS）**，让一个共享的 27B 策略学习代码修复、终端操作、办公任务和功能开发四种任务。随着训练任务和数据的扩展，Qwen3.5-27B 的 **Overall 从 43.6 提升至 54.2，再提升至 60.1**。在独立的四任务训练中，Qwen3.8-27B 从 **61.4 提升至 67.0**。Overall 为五个 benchmark 成绩的等权平均。

[交互式性能图](https://libercoders.github.io/Maco-RL/#interactive-overview)

[![不同模型规模的性能，以及混合任务训练效率。](assets/figures/performance-efficiency.png)](assets/figures/performance-efficiency.pdf)

<a id="news"></a>

## 📰 最新动态

- **2026-11-25** — Maco-RL 论文预印本 v1 已提交至 arXiv，欢迎阅读。[arxiv](https://arxiv.org/abs/2611.34703)

<a id="results"></a>

## 📊 模型性能比较

| 模型 | Claw-Eval<br>Pass³ | Claw-Anything<br>Pass@1 | Terminal-Bench 2.1<br>Pass@1 | SWE-bench Verified<br>Pass@1 | FeatureBench 1.1<br>Resolved | FeatureBench 1.1<br>Tests Passed | Overall |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| *Baseline models* |  |  |  |  |  |  |  |
| Qwen3.5-27B | 60.2 | 12.0 | 40.5 | 67.4 | 3.0 | 37.9 | 43.6 |
| Qwen3.6-27B | 68.3 | 14.2 | 56.2 | 71.2 | 4.0 | 39.0 | 49.8 |
| Qwen3.8-27B | 71.4 | 46.0 | 68.9 | 70.2 | 9.0 | 50.3 | 61.4 |
| *Maco-RL (ours)* |  |  |  |  |  |  |  |
| **Maco-RL-3.5 (S1)** | **71.4** | **51.3** | **52.4** | **67.0** | **6.0** | **28.6** | **54.2** |
| **Maco-RL-3.5 (S2)** | **73.3** | **64.6** | **54.3** | **68.6** | **6.0** | **39.9** | **60.1** |
| S2 gain over Qwen3.5-27B | +13.1 | +52.6 | +13.9 | +1.2 | +3.0 | +2.0 | **+16.6** |
| **Maco-RL-3.8** | **74.5** | **55.2** | **72.3** | **79.0** | **12.0** | **54.2** | **67.0** |
| Gain over Qwen3.8-27B | +3.1 | +9.2 | +3.4 | +8.8 | +3.0 | +3.9 | **+5.7** |


- **Overall** 为 Claw-Eval Pass³、FeatureBench Tests Passed，以及其他三项基准 Pass@1 的等权平均。
- **Claw-Eval Pass³** 要求同一任务的三次尝试均成功。**FeatureBench Tests Passed** 为逐任务目标测试通过率的均值。
- **S1 → S2** 是同一次 Qwen3.5 训练的连续扩展，加入功能开发并扩充已有任务实例。**Maco-RL-3.8** 从 Qwen3.8-27B 出发，同时训练四种任务类型。
- Maco-RL-3.5 和 Maco-RL-3.8 相对于各自基座的 Overall 增益分别为 **+16.6 个百分点**与 **+5.7 个百分点**。

[基准测试结果](https://arxiv.org/html/2611.34703v1#S4) · [评测协议](https://arxiv.org/html/2611.34703v1#A3)

<a id="efficiency"></a>

## ⚡ 训练效率

相较于单独训练三个独立的专家模型，Maco-RL 使用相近的计算成本，在 **Claw-Eval、Terminal-Bench 2.1 和 SWE-bench Verified** 上取得更高的最佳平均 Pass@1。

| 训练方案 | 计入的输出 token | Compute hours | 最佳平均 Pass@1（%） |
| --- | ---: | ---: | ---: |
| 三个独立专家合计 | 1.821B | 13,090.6 | 64.28 |
| **Maco-RL** | **1.852B** | **12,572.4** | **68.41** |

此处成本包含了共同的数据筛选消耗以及 resume 重启损耗。Maco-RL 的三项成绩来自同一最新模型检查点，三个独立专家分别取截止到最新训练步数的最佳检查点。

<a id="method"></a>

## 🧩 方法概述

[![Maco-RL 框架，包含异步 rollout worker、共享 rollout 缓冲区和混合任务策略更新。](assets/figures/framework.png)](assets/figures/framework.pdf)

**异步 rollout 与混合任务更新。** Worker 并行与不同环境交互。Learner 按任务配额组批，每次更新纳入所有需要的任务类型。策略版本检查约束轨迹陈旧程度，各环境的 rollout 并发额度按照不同环境的耗时单独分配，与训练时的 batchsize 解耦。

**三缓冲区采样。** Frontier 为难题保留探索机会，Reinforcement 优先巩固偶发成功的案例，History 存储之前训练阶段的历史题目。目标配额为 **20% / 60% / 20%**。History 为空时，前两者分配 **25% / 75%**。

**持续扩展。** Qwen3.5 的 S1 联合训练代码修复、终端操作和办公任务。S2 加入功能开发这一新领域以及更多的新训练数据，并保留 S1 的 11,086 个训练任务，与新增的 10,452 个任务共同组成 **21,538 个训练实例**。

[三缓冲区采样](https://arxiv.org/html/2611.34703v1#S3.SS3) · [持续扩展](https://arxiv.org/html/2611.34703v1#S3.SS1) · [论文全文](https://arxiv.org/html/2611.34703v1)

<a id="citation"></a>

## 📚 引用方式

如果你觉得我们的工作有帮助，欢迎引用：

```bibtex
@misc{zhang2026macorl,
  title         = {{Maco-RL}: Scaling Agent Capabilities with Mixed-Task Reinforcement Learning},
  author        = {Jiacheng Zhang and Qixing Zhou and Haiyang Wang and Qipeng Gu and Shuzhe Wu and Feiyang Pan and Lue Fan and Dandan Tu and Zhaoxiang Zhang},
  year          = {2026},
  eprint        = {2611.34703},
  archivePrefix = {arXiv},
  primaryClass  = {cs.LG},
  url           = {https://arxiv.org/abs/2611.34703}
}
```

[下载 BibTeX](downloads/citation.bib)

<a id="contact"></a>

## ✉️ 联系方式

如有任何问题，欢迎联系 Jiacheng Zhang（[zjcheng2022@gmail.com](mailto:zjcheng2022@gmail.com)）或 Qixing Zhou（[qixing.zhou@smail.nju.edu.cn](mailto:qixing.zhou@smail.nju.edu.cn)）。
