<div align="center">

<p>
  <img src="docs/assets/logos/seu.png" height="36" alt="Southeast University" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/assets/logos/jacobi.png" height="28" alt="Jacobi.ai" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/assets/logos/hkustgz_en.png" height="33" alt="The Hong Kong University of Science and Technology (Guangzhou)" />
</p>

<h1>WorldHarness: Towards Reconstructing Editable 3D Scenes from Video</h1>

<p>
  <strong>Yaosheng Liu<sup>1</sup></strong> &nbsp;&nbsp;
  <strong>Zhiyuan Xu<sup>2</sup></strong> &nbsp;&nbsp;
  <strong>Haomeng Qian<sup>3</sup></strong> &nbsp;&nbsp;
  <strong>Tong Wei<sup>1</sup></strong>
</p>

<p>
  <sup>1</sup>Southeast University &nbsp;&nbsp;·&nbsp;&nbsp;
  <sup>2</sup>Jacobi.ai &nbsp;&nbsp;·&nbsp;&nbsp;
  <sup>3</sup>The Hong Kong University of Science and Technology (Guangzhou)
</p>

<p>
  <a href="https://yaosheng-liu.github.io/WorldHarness/">
    <img src="https://img.shields.io/badge/Project%20Page-Live%20Demo-3D4EC8?style=for-the-badge" alt="Project Page" />
  </a>
  &nbsp;
  <a href="https://yaosheng-liu.github.io/WorldHarness/assets/pdf/WorldHarness_main.pdf">
    <img src="https://img.shields.io/badge/Paper-PDF-161B33?style=for-the-badge" alt="Paper PDF" />
  </a>
  &nbsp;
  <img src="https://img.shields.io/badge/Code-Coming%20Soon-6976AE?style=for-the-badge" alt="Code Coming Soon" />
</p>

<p>
  <em>Geometry-grounded 3D reconstruction with hierarchical <code>SE(3)</code> structure and counterfactual edit verification.</em>
</p>

<br />

<img src="docs/assets/figures/teaser.png" width="100%" alt="WorldHarness Teaser: Intervention-consistent 3D scene reconstruction from unposed video" />

</div>

---

## Overview

Reconstructing indoor scenes for embodied simulation, robotics, and interactive design requires more than static novel-view fidelity: removing furniture must expose continuous, hole-free floors and walls, and opening doors or drawers must reveal hollow interiors rather than solid welded blocks.

**WorldHarness** is a geometry-grounded agent harness for intervention-consistent 3D scene reconstruction from multi-view videos. It decouples metric geometric priors and counterfactual verification tools from agent coordination, organizing reconstruction into a closed-loop **Observe → Build ⇄ Review** process over an explicit `SE(3)` kinematic scene tree (`L0` closed room shell, `L1` hollow carcasses, and `L2–L3` articulated doors, drawers, cushions, and hardware).

> **Interactive 3D Demo & Comparisons:** Explore real reconstructed `WorldHarness-Multi` 3D scenes (`do(hide)`, `do(move)`, `L0–L3` tree explosion), multi-scene qualitative sliders, and full quantitative benchmarks on the **[Project Page](https://yaosheng-liu.github.io/WorldHarness/)**.

---

## Method

<div align="center">
  <img src="docs/assets/figures/framework.png" width="100%" alt="WorldHarness Observe-Build-Review Pipeline" />
</div>

- **01 · Observe**: Estimates metric camera poses and depth maps (DA3 or COLMAP) and lifts tree-consistent 3D object proxies via descendant-first mask subtraction and three-state asymmetric ray voting (`0.0%` parent–child bleed, `97.3%` yield).
- **02 · Build**: Realizes an acyclic `SE(3)` scene tree (`L0` architectural shells, `L1` hollow shelved carcasses, `L2–L3` articulated parts) with intrinsic Principled BSDF reflectance and no view-baked shadow ghosts.
- **03 · Review**: Audits frozen 3D checkpoints with 50/50 RGB overlays, signed depth residuals, and active counterfactual probes `do(hide)` and `do(move)`, issuing node-level repair tickets to prevent 2D self-review drift.

---

## Citation

```bibtex
@article{liu2026worldharness,
  title   = {WorldHarness: Towards Reconstructing Editable 3D Scenes from Video},
  author  = {Liu, Yaosheng and Xu, Zhiyuan and Qian, Haomeng and Wei, Tong},
  journal = {Preprint},
  year    = {2026}
}
```
