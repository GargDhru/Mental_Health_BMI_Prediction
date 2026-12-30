"""
NHANES 2017-2018 Data Collection & Merging Utility.
Official CDC XPT files:
- DEMO_J.XPT: Demographics & survey weights (WTMEC2YR, SDMVPSU, SDMVSTRA)
- BMX_J.XPT: Body Measures (BMXBMI)
- DPQ_J.XPT: Depression Screener (DPQ010 - DPQ090)
- PAQ_J.XPT: Physical Activity
- SLQ_J.XPT: Sleep Disorders (SLD012)
"""

from pathlib import Path
from typing import Dict
import pandas as pd
import requests

NHANES_2017_2018_URLS: Dict[str, str] = {
    "DEMO_J": "https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/DEMO_J.XPT",
    "BMX_J": "https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/BMX_J.XPT",
    "DPQ_J": "https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/DPQ_J.XPT",
    "PAQ_J": "https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/PAQ_J.XPT",
    "SLQ_J": "https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/SLQ_J.XPT",
}


def download_nhanes_files(raw_dir: Path, timeout: int = 60) -> Dict[str, Path]:
    """Download official NHANES 2017-2018 XPT files into raw_dir if not already present."""
    raw_dir.mkdir(parents=True, exist_ok=True)
    paths: Dict[str, Path] = {}
    for name, url in NHANES_2017_2018_URLS.items():
        dest = raw_dir / f"{name}.XPT"
        if not dest.exists():
            resp = requests.get(url, timeout=timeout)
            resp.raise_for_status()
            dest.write_bytes(resp.content)
        paths[name] = dest
    return paths


def load_and_merge_nhanes(raw_dir: Path) -> pd.DataFrame:
    """Load local NHANES XPT files and merge on SEQN for adult participants (age >= 18)."""
    dfs = {
        name: pd.read_sas(raw_dir / f"{name}.XPT", format="xport")
        for name in NHANES_2017_2018_URLS
    }

    merged = (
        dfs["DEMO_J"]
        .merge(dfs["BMX_J"], on="SEQN", how="inner")
        .merge(dfs["DPQ_J"], on="SEQN", how="inner")
        .merge(dfs["PAQ_J"], on="SEQN", how="left")
        .merge(dfs["SLQ_J"], on="SEQN", how="left")
    )

    # Restrict to adult participants (>= 18 years) per adult BMI & PHQ-9 scope
    if "RIDAGEYR" in merged.columns:
        merged = merged[merged["RIDAGEYR"] >= 18].copy()

    return merged
