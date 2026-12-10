"""Analytics, model comparison and prediction explainability endpoints."""
from __future__ import annotations
import os, sqlite3
from functools import lru_cache
from typing import Any
import numpy as np
import pandas as pd
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.svm import SVC
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, classification_report

router = APIRouter(tags=["Analytics & Explainability"])
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "data", "raw", "Crop_recommendation.csv")
DB_PATH = os.getenv("SMARTCROP_DB_PATH") or os.path.join(BASE_DIR, "data", "smartcrop_history.db")
FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
TARGET = "label"

class ExplainInput(BaseModel):
    N: float; P: float; K: float; temperature: float; humidity: float; ph: float; rainfall: float
    predicted_crop: str | None = None


def dataset():
    if not os.path.exists(DATA_PATH):
        raise HTTPException(503, "Crop dataset is missing")
    df = pd.read_csv(DATA_PATH)
    if TARGET not in df or not set(FEATURES).issubset(df.columns):
        raise HTTPException(500, "Crop dataset schema is invalid")
    return df


def history_count():
    if not os.path.exists(DB_PATH): return 0
    try:
        with sqlite3.connect(DB_PATH) as conn:
            row = conn.execute("SELECT COUNT(*) FROM prediction_history").fetchone()
            return int(row[0]) if row else 0
    except sqlite3.Error: return 0

@router.get("/dashboard/summary")
def dashboard_summary():
    df = dataset()
    counts = df[TARGET].value_counts().sort_values(ascending=False)
    ranges = {c: {"min": float(df[c].min()), "max": float(df[c].max()), "mean": float(df[c].mean())} for c in FEATURES}
    return {"dataset_rows": int(len(df)), "crop_classes": int(df[TARGET].nunique()),
            "feature_count": len(FEATURES), "prediction_count": history_count(),
            "crop_distribution": [{"crop": str(k), "count": int(v)} for k,v in counts.items()],
            "feature_ranges": ranges, "dataset_source": "Crop_recommendation.csv"}

@lru_cache(maxsize=1)
def _comparison():
    n_jobs = int(os.getenv("ML_N_JOBS", "1"))
    df = dataset(); X = df[FEATURES]; y = df[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    candidates = {
      "KNN": make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=5)),
      "Decision Tree": DecisionTreeClassifier(random_state=42),
      "Random Forest": RandomForestClassifier(n_estimators=250, random_state=42, n_jobs=n_jobs),
      "Gaussian Naive Bayes": GaussianNB(),
      "SVM": make_pipeline(StandardScaler(), SVC(kernel="rbf", probability=True, random_state=42)),
    }
    output=[]
    for name, estimator in candidates.items():
        estimator.fit(X_train, y_train); pred=estimator.predict(X_test)
        cv= cross_val_score(estimator, X, y, cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=42), scoring="f1_macro", n_jobs=n_jobs)
        output.append({"model":name,"accuracy":round(float(accuracy_score(y_test,pred)),4),
          "precision_macro":round(float(precision_score(y_test,pred,average="macro",zero_division=0)),4),
          "recall_macro":round(float(recall_score(y_test,pred,average="macro",zero_division=0)),4),
          "f1_macro":round(float(f1_score(y_test,pred,average="macro",zero_division=0)),4),
          "cv_f1_macro_mean":round(float(cv.mean()),4),"cv_f1_macro_std":round(float(cv.std()),4),
          "confusion_matrix":confusion_matrix(y_test,pred,labels=sorted(y.unique())).tolist(),
          "labels":sorted(map(str,y.unique()))})
    return {"split":{"test_size":0.2,"random_state":42,"stratified":True},"rows":len(df),"results":output}

@router.get("/models/compare")
def compare_models():
    try: return _comparison()
    except Exception as exc: raise HTTPException(500, f"Model comparison failed: {exc}")

@router.post("/explain")
def explain_prediction(data: ExplainInput):
    """Feature-level GaussianNB log-likelihood contribution vs runner-up class."""
    try:
        import joblib
        model_path=os.path.join(BASE_DIR,"models","crop_recommendation_pipeline.joblib")
        if not os.path.exists(model_path): raise HTTPException(503,"Crop model is unavailable")
        pipeline=joblib.load(model_path)
        gnb=pipeline.named_steps.get("gnb")
        if gnb is None or not hasattr(gnb,"theta_"): raise HTTPException(501,"This model does not expose GaussianNB feature contributions")
        x=np.array([[getattr(data,f) for f in FEATURES]],dtype=float)
        classes=gnb.classes_; theta=gnb.theta_; var=gnb.var_; eps=getattr(gnb,"epsilon_",1e-9)
        # Per-feature Gaussian log likelihood, with the class prior shown separately.
        ll=-0.5*(np.log(2*np.pi*(var+eps)) + ((x-theta)**2)/(var+eps))
        joint=ll.sum(axis=1)+np.log(gnb.class_prior_)
        order=np.argsort(joint)[::-1]; best=int(order[0]); second=int(order[1])
        predicted=str(classes[best]); chosen=data.predicted_crop or predicted
        if chosen not in set(map(str,classes)): chosen=predicted
        chosen_idx=list(map(str,classes)).index(chosen)
        rival_idx=second if chosen_idx==best else best
        contributions=(ll[chosen_idx]-ll[rival_idx])
        rows=[{"feature":f,"contribution":round(float(v),5),"direction":"supports" if v>=0 else "opposes"} for f,v in zip(FEATURES,contributions)]
        rows.sort(key=lambda z:abs(z["contribution"]),reverse=True)
        df=dataset(); out_of_range=[]
        for f in FEATURES:
            value=float(getattr(data,f)); lo=float(df[f].min()); hi=float(df[f].max())
            if value<lo or value>hi: out_of_range.append({"feature":f,"value":value,"training_min":lo,"training_max":hi})
        probs=pipeline.predict_proba(pd.DataFrame([dict(zip(FEATURES,[getattr(data,f) for f in FEATURES]))],columns=FEATURES))[0]
        class_index=list(map(str,classes)).index(chosen)
        confidence=float(probs[class_index])
        return {"predicted_crop":predicted,"explained_crop":chosen,"runner_up":str(classes[rival_idx]),
          "confidence":round(confidence,4),"confidence_warning":confidence<0.55,
          "out_of_training_range":out_of_range,"feature_contributions":rows,
          "method":"GaussianNB per-feature log-likelihood difference against the runner-up class",
          "note":"Contributions explain this model's statistical decision; they do not establish agronomic causation or farming success."}
    except HTTPException: raise
    except Exception as exc: raise HTTPException(500,f"Explainability failed: {exc}")
