# Privacy, Clinical Boundaries & Research Methodology

## 1. Privacy & Security Safeguards (Prototype & Pre-Production)

- **Sensitive Data Classification**: Mental wellness scores, PHQ-9 responses, BMI, and demographic/socioeconomic attributes are treated as sensitive personal health data.
- **Data Minimization**: Only fields tied to a specific platform feature or the NHANES-aligned research methodology are collected. Socioeconomic fields (`education_level`, `income_category`) are strictly optional.
- **Informed Consent**: Users are informed why each category of data is requested and must explicitly grant consent before data collection.
- **Password & Token Security**: Passwords are hashed with `bcrypt` (salted). Authentication uses signed JWTs with expiration.
- **Logging Hygiene**: Application logs must never record passwords, JWTs, PHQ-9 item answers, or personal health values.
- **User Rights**: Users can view, update, and permanently delete their account and all cascaded health records.
- **Pre-Production Requirement**: Before any public or clinical-adjacent deployment, this prototype must undergo formal privacy/security review (e.g., HTTPS/TLS enforcement, secrets rotation, rate-limiting hardening, encryption at rest, and compliance assessment under applicable regulations such as HIPAA/GDPR).

## 2. Clinical & Screening Disclaimers

- **BMI**: Adult BMI thresholds (`<18.5`, `18.5–24.9`, `25.0–29.9`, `>=30.0`) are screening measures only, do not directly measure body fat or overall health, and are **not** suitable for children or adolescents.
- **PHQ-9**: The Patient Health Questionnaire-9 is a validated screening tool—not a clinical diagnosis. Screening results must always be accompanied by clear disclaimers and professional support/crisis resources.
- **Wellness Recommendations**: Suggestions cover general education (sleep hygiene, physical activity, balanced nutrition, stress management, professional support) and do **not** constitute medical advice or depression treatment.

## 3. ML Research Integrity Rules

- **Dataset**: NHANES 2017–2018 (`BMX_J`, `DPQ_J`, `DEMO_J`, `PAQ_J`, `SLQ_J`), merged on `SEQN` after verifying participant eligibility and variable definitions.
- **Target**: Binary depression screening outcome `PHQ-9 >= 10` derived from `DPQ_J`.
- **Target Leakage Prevention**: PHQ-9 item responses must **never** be used as input features when predicting `PHQ-9 >= 10`.
- **No Fabricated Metrics**: The UI and API must never display synthetic accuracy, precision, recall, F1, ROC-AUC, or SHAP values.
- **Cross-Sectional Limitation**: NHANES is cross-sectional; associations between BMI, lifestyle, and depression screening outcomes do **not** establish causality. Population-level claims must account for NHANES complex survey design weights.
