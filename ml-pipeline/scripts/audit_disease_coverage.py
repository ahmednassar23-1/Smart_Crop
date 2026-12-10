from pathlib import Path
import pandas as pd
import re

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "plant_expert"
SMARTCROP = ["apple","banana","blackgram","chickpea","coconut","coffee","cotton","grapes","jute","kidneybeans","lentil","maize","mango","mothbeans","mungbean","muskmelon","orange","papaya","pigeonpeas","pomegranate","rice","watermelon"]
ALIASES = {"corn":"maize", "cornmaize":"maize", "grape":"grapes", "citrus":"orange", "kidneybean":"kidneybeans", "pigeonpea":"pigeonpeas", "mothbean":"mothbeans"}
def norm(x): return re.sub(r"[^a-z0-9]+", "", str(x).lower())
def canonical(x):
    n=norm(x)
    return ALIASES.get(n,n)

frames=[]
for split, filename in [("train","train.csv"),("validation","val.csv"),("test","test.csv")]:
    p=DATA/"data"/filename
    if p.exists():
        df=pd.read_csv(p)
        required={"crop","disease"}
        if not required.issubset(df.columns):
            raise SystemExit(f"{p} must contain crop and disease columns")
        image_col="image_id" if "image_id" in df.columns else ("image_path" if "image_path" in df.columns else None)
        if image_col is None: raise SystemExit(f"{p} must contain image_id or image_path to count unique images")
        df["split_name"]=split
        df["crop_canonical"]=df.crop.map(canonical)
        df["image_key"]=df[image_col].astype(str)
        frames.append(df[["crop","disease","split_name","crop_canonical","image_key"]])
if not frames:
    raise SystemExit(f"Could not find train.csv/val.csv/test.csv under {DATA/'data'}. Run scripts/download_plant_expert.py first.")
df=pd.concat(frames,ignore_index=True)
df=df[df.crop_canonical.isin(SMARTCROP)].copy()
rows=[]
for crop in SMARTCROP:
    crop_df=df[df.crop_canonical==crop]
    if crop_df.empty:
        rows.append({"smartcrop_crop":crop,"dataset_crop_labels":"","condition": "","unique_images":0,"qa_rows":0,"splits_present":"","coverage_status":"MISSING_FROM_THIS_SOURCE"})
        continue
    for condition, group in crop_df.groupby("disease", dropna=False):
        rows.append({
            "smartcrop_crop":crop,
            "dataset_crop_labels":"; ".join(sorted(set(crop_df.crop.astype(str)))),
            "condition":str(condition),
            "unique_images":int(group.image_key.nunique()),
            "qa_rows":int(len(group)),
            "splits_present":"; ".join(sorted(set(group.split_name))),
            "coverage_status":"FOUND_IN_SOURCE",
        })
out=pd.DataFrame(rows)
out.to_csv(ROOT/"disease_coverage_audit.csv",index=False)
print(out.to_string(index=False))
print("\nUnique image counts use image_id when available, otherwise image_path; QA rows are shown separately.")
print("Saved", ROOT/"disease_coverage_audit.csv")
print("This audit only reports crops found in PlantExpertVQA. Any missing crop needs a verified supplementary dataset.")
