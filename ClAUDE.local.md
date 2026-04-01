# Local overrides

## Data path
If your CSV exports land somewhere other than data/, point here:
<!-- data_root: ~/Downloads/exports -->

## Preferred agent
<!-- default_agent: funnel-monitor -->

## Notes to self
<!-- any personal context about this store / account you don't want committed -->
```

---

**.gitignore**
```
# Personal Claude overrides
CLAUDE.local.md
.claude/settings.local.json

# Data files — don't commit real store data
data/shopify/*.csv
data/amazon/*.csv

# Env (not needed now but added for when connectors come in)
.env
.env.*

# Node
node_modules/
dist/

# OS
.DS_Store
Thumbs.db
