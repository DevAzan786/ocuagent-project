# OcuAgent modeling

The active Kaggle notebook is `train_ocuagent_multitask.ipynb`. `validate_kaggle_notebook.py` checks its structure and implementation assumptions.

See [SRS/SDS Project Information](../docs/SRS_SDS_PROJECT_INFORMATION.md), section 11, for current training status, architecture, and evaluation requirements. A completed final Kaggle run has not been verified.

The backend consumes a pure exported state dictionary. An early checkpoint or random-weight software check is not an accepted clinical model.

Training starts in FP32 because the local AMP smoke run detected non-finite gradients and skipped optimizer updates. AMP remains available, but enable it only after a representative full-data run confirms finite gradients and stable task metrics. The notebook validator uses synthetic data for code-path checks; it is not a training result or clinical benchmark.
