## Summary
Describe the change clearly (e.g., backend endpoint fix, frontend UX improvement, model evaluation, documentation).

## Related Module
- [ ] Backend (`ml-pipeline/backend`)
- [ ] Frontend (`ml-pipeline/frontend`)
- [ ] ML / Training (`ml-pipeline/scripts`, `ml-pipeline/notebooks`)
- [ ] Docker / Deployment
- [ ] Documentation

## Checklist
- [ ] Tested locally or via Docker (`docker compose up --build`)
- [ ] Ran `python ml-pipeline/smoke_test.py` (if backend changed)
- [ ] Ran `npm run build` in `ml-pipeline/frontend` (if frontend changed)
- [ ] No large datasets, caches, `.venv`, `node_modules`, or secrets committed
