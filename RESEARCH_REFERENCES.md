# Research grounding and novelty claims

These sources establish related public-service needs and existing approaches. They do not prove that FormGuard is first-of-its-kind.

- India myScheme: https://forms.myscheme.gov.in/ — existing scheme discovery and application guidance; FormGuard focuses on pre-submission validation rather than duplicating discovery.
- Gujarat Administrative Reforms Commission, Third Report: https://garcguj.in/Uploads/ResourcePdf/3rdGARCReport-English.pdf — document resubmission and administrative burden.
- C-DAC GIST NLP Tools for e-Gov Applications: https://cdac.gov.in/index.aspx?id=mc_nlp_NLP-Tools-e-Gov-Applications — demonstrates that name spelling, initials and cross-script matching are recognized challenges and existing technology areas.
- OECD, Cracking the Code: Rulemaking for Humans and Machines: https://doi.org/10.1787/3afe6ba5-en — Rules as Code and machine-consumable public-sector rules.
- NIST AI Risk Management Framework: https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf — transparency and explainability, human oversight and risk management.
- GOV.UK Design System, Recover from validation errors: https://design-system.service.gov.uk/patterns/validation/ — specific and helpful error messages, preserved form inputs, accessible validation.

Our contribution is a prototype integration: configurable advisory validation, grouping related findings by shared field/document dependencies, uncertainty-aware comparison, traceable correction workflow, signed rule-version snapshot and a structured officer-feedback-to-rule simulation process. Our synthetic benchmark is illustrative and not a clinical/production/identity validation study.

## V3 research-inspired improvements

1. Rekatsinas et al. (2017), **HoloClean: Holistic Data Repairs with Probabilistic Inference**. https://arxiv.org/abs/1702.00820 . Combines constraints and evidence with probabilistic repair. Our rule/heuristic system does not implement HoloClean. V3 adapts the distinction between detecting inconsistency and establishing a correct value, showing competing confirmed values and source counts and previewing remaining warnings for each candidate. Agreement is not proof of truth.
2. Mahdavi and Abedjan (2021), **Semi-Supervised Data Cleaning with Raha and Baran**, CIDR: https://www.vldb.org/cidrdb/papers/2021/cidr2021_paper14.pdf . Their systems combine evidence and human supervision. V3 retains explicit confirmation and structured officer feedback, with administrators approving/simulating rule candidates. No claim to implement their machine-learning techniques.
3. Rezig et al. (2017), **Human-Centric Data Cleaning [Vision]**: https://arxiv.org/abs/1712.08971 . Motivates human participation across the cleaning pipeline. V3 separates unsaved live previews from persisted corrections and enables officer review of uncertainty.
4. AbdElazim et al. (2026 preprint), **The Human Factor in Data Cleaning: Exploring Preferences and Biases**: https://arxiv.org/abs/2602.19368 . Motivates careful distinction between formatting differences and material errors. V3 avoids automatically selecting a candidate when confirmed sources disagree and gives evidence counts rather than a fabricated confidence probability.

**Prototype contribution:** integrating live, explainable constraint validation, multilingual corrective guidance, human-confirmed evidence repair and versioned officer-to-admin feedback in one fictional public-service workflow. This is not a claim that the ideas are entirely new or that any paper lacks them. Future studies should measure prospective real-world resolution quality and accessibility with consent and representative evaluation.

## V5 integration engineering references
- Chrome extension activeTab permission: https://developer.chrome.com/docs/extensions/develop/concepts/activeTab — temporary, user-invoked access rather than broad persistent host permissions.
- Chrome extension local install: https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world — development-mode load-unpacked workflow.
- V5 is a mapped local-portal demonstration; no novelty claim about browser extensions and no real government compatibility claim.
