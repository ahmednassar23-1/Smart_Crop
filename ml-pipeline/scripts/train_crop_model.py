"""Rebuild the baseline GaussianNB pipeline with the installed scikit-learn version."""
from pathlib import Path
import pandas as pd
import joblib
from sklearn.naive_bayes import GaussianNB
from sklearn.pipeline import Pipeline

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'data'/'raw'/'Crop_recommendation.csv'
OUT=ROOT/'models'/'crop_recommendation_pipeline.joblib'
FEATURES=['N','P','K','temperature','humidity','ph','rainfall']
if not DATA.exists(): raise SystemExit(f'Dataset not found: {DATA}')
df=pd.read_csv(DATA)
X=df[FEATURES]; y=df['label']
model=Pipeline([('gnb',GaussianNB())])
model.fit(X,y)
OUT.parent.mkdir(parents=True,exist_ok=True)
joblib.dump(model,OUT)
print(f'Saved {OUT}')
print(f'Rows: {len(df)} | Classes: {y.nunique()} | scikit-learn:')
import sklearn
print(sklearn.__version__)
