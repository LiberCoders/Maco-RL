<p align="center">
  <img src="docs/assets/images/README_headers.png" width="420" alt="Maco-RL — More than Another Coder">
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
  <a href="docs/downloads/Maco-RL.pdf"><img src="https://img.shields.io/badge/PDF-Download-blue.svg" alt="PDF: Download"></a>
  <a href="https://libercoders.github.io/Maco-RL/"><img src="https://img.shields.io/badge/Project-Page-802c44.svg" alt="Project Page"></a>
  <a href="https://creativecommons.org/licenses/by/4.0/" title="Paper licence as published on arXiv"><img src="https://img.shields.io/badge/Paper_licence-CC_BY_4.0-green.svg" alt="Paper licence: CC BY 4.0"></a><br>
  <strong>English</strong> · <a href="docs/README_zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://paperswithcode.co/api/v1/papers/2611.34703/leaderboard-badge-link?eval=51306"><img src="https://paperswithcode.co/api/v1/papers/2611.34703/leaderboard-badge.svg?eval=51306&amp;live=1" alt="Papers with Code: Claw-Eval (General, Pass³) live leaderboard"></a>
</p>

<p align="center">
  <a href="#news">News</a> · <a href="#results">Results</a> ·
  <a href="#training-efficiency">Efficiency</a> · <a href="#method-overview">Method</a> · <a href="#citation">Citation</a>
</p>

<a id="overview"></a>

## 🔎 Overview

**Maco-RL** scales agent capabilities with mixed-task reinforcement learning (MixRL). A shared 27B policy learns across code repair, terminal operations, office tasks, and feature development through asynchronous rollouts and **Tri-Buffer Sampling (TBS)**. Qwen3.5-27B improves from **43.6 → 54.2 → 60.1 Overall** as training expands. A separate four-task run improves Qwen3.8-27B from **61.4 → 67.0**. Overall is the unweighted mean of five benchmark metrics.

[Interactive performance charts](https://libercoders.github.io/Maco-RL/#interactive-overview)

[![Performance across model sizes and mixed-task training efficiency.](docs/assets/figures/performance-efficiency.png)](docs/assets/figures/performance-efficiency.pdf)

<a id="news"></a>

## 📰 News

- **2026-11-25** — Our Maco-RL preprint (v1) was submitted to arXiv. [arxiv](https://arxiv.org/abs/2611.34703)

<a id="results"></a>

## 📊 Model performance comparison

| Model | Claw-Eval<br>Pass³ | Claw-Anything<br>Pass@1 | Terminal-Bench 2.1<br>Pass@1 | SWE-bench Verified<br>Pass@1 | FeatureBench 1.1<br>Resolved | FeatureBench 1.1<br>Tests Passed | Overall |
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

- **Overall** is the unweighted mean of Claw-Eval Pass³, FeatureBench Tests Passed, and Pass@1 on the other three benchmarks.
- **Claw-Eval Pass³** requires success on all three attempts for each task. **FeatureBench Tests Passed** averages the target-test pass rate over tasks.
- **S1 → S2** continues the same Qwen3.5 training run, adding feature development and expanding existing task pools. **Maco-RL-3.8** starts from Qwen3.8-27B with all four task types.
- Maco-RL-3.5 and Maco-RL-3.8 achieve Overall gains of **+16.6 pp** and **+5.7 pp** over their respective base models.

[Benchmark results](https://arxiv.org/html/2611.34703v1#S4) · [Evaluation protocol](https://arxiv.org/html/2611.34703v1#A3)

<a id="training-efficiency"></a>

## ⚡ Training efficiency

In the three-task comparison, Maco-RL achieves higher best-so-far mean Pass@1 across **Claw-Eval, Terminal-Bench 2.1, and SWE-bench Verified** than three independently trained specialists at comparable compute cost.

| Training approach | Accounted output tokens | Compute hours | Best-so-far mean Pass@1 (%) |
| --- | ---: | ---: | ---: |
| Three specialists, combined | 1.821B | 13,090.6 | 64.28 |
| **Maco-RL** | **1.852B** | **12,572.4** | **68.41** |

Costs include shared initial data screening and overhead from restarting training. At each evaluation point, Maco-RL's three scores come from the same current checkpoint, while each specialist uses its best checkpoint observed up to that point.

<a id="method-overview"></a>

## 🧩 Method overview

[![Maco-RL framework with asynchronous rollout workers, a shared rollout buffer, and mixed-task policy updates.](docs/assets/figures/framework.png)](docs/assets/figures/framework.pdf)

**Asynchronous rollouts and mixed-task updates.** Workers interact with different environments in parallel. The learner assembles batches using per-task quotas so each update includes all required task types. Version checks limit trajectory staleness. Rollout concurrency is allocated separately for each environment based on rollout duration, independently of training batch sizes.

**Tri-Buffer Sampling.** Frontier reserves opportunities for unsolved instances. Reinforcement prioritizes instances with occasional successes. History retains task instances from earlier training stages. Target quotas are **20% / 60% / 20%**. When History is empty, Frontier and Reinforcement receive **25% / 75%**.

**Continual expansion.** Qwen3.5 S1 trains on code repair, terminal operations, and office tasks. S2 adds feature development and new instances, retaining 11,086 S1 instances alongside 10,452 new ones, for **21,538 total instances**.

[Tri-Buffer Sampling](https://arxiv.org/html/2611.34703v1#S3.SS3) · [Continual expansion](https://arxiv.org/html/2611.34703v1#S3.SS1) · [Full paper](https://arxiv.org/html/2611.34703v1)

<a id="citation"></a>

## 📚 Citation

If you find our work useful, please consider citing:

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

[Download BibTeX](docs/downloads/citation.bib)

<a id="contact"></a>

## ✉️ Contact

If you have any questions, feel free to contact Jiacheng Zhang ([zjcheng2022@gmail.com](mailto:zjcheng2022@gmail.com)) or Qixing Zhou ([qixing.zhou@smail.nju.edu.cn](mailto:qixing.zhou@smail.nju.edu.cn)).
