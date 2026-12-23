# Statistical Analysis of US Retail Sales, Discounting, and Profitability with Monthly Forecasting (2014–2017)

**Course:** CSG11Y3T1-DS Statistical Data Analysis — Cambodia Academy of Digital Technology (CADT)  
**Lecturer:** Asst. Prof. Dr. PHAUK Sokkhey  
**Team:** Team 08 — **Targaryen**  
**Domain:** Retail & E-commerce  

---

## Project Summary

This project applies the complete statistical workflow from **Lectures 01–08** to 4 years of US retail transactions (`Sample - Superstore.csv`, **9,994 rows × 21 columns**, 2014–2017) to answer three business research questions:

1. **RQ1 (Profitability Differences):** Do order profits differ significantly between discounted and non-discounted orders, and across product categories (`Furniture`, `Office Supplies`, `Technology`) and regions (`Central`, `East`, `South`, `West`)?
2. **RQ2 (Loss Risk Association):** Is incurring an order loss (`Profit < 0`) significantly associated with discount level, product category, or region — and does the overall loss rate exceed a 15% benchmark?
3. **RQ3 (Profit Drivers & Sales Forecasting):** How strongly do `Sales`, `Discount`, `Quantity`, `Category`, and `Region` predict order `Profit`, and what is the 6-month forecast for total monthly sales (`Jan–Jun 2018`)?

---

## Folder Structure

```text
Final_Project/
├── Data/
│   ├── raw/
│   │   └── Sample - Superstore.csv                         # Original raw dataset (untouched)
│   └── processed/
│       └── superstore_cleaned.csv                          # Cleaned dataset (9,994 × 31)
├── notebooks/
│   ├── 01_data_cleaning.ipynb                              # Step 1 (L02): Audit, cleaning & feature engineering
│   ├── 02_descriptive_eda_distributions.ipynb              # Steps 2–4 (L01–L03): Descriptive stats, EDA & probability
│   ├── 03_hypothesis_anova_chisquare.ipynb                 # Steps 5–7 (L04–L06): t-test, z-test, ANOVA & Chi-Square
│   └── 04_regression_timeseries.ipynb                      # Steps 8–9 (L07–L08): OLS diagnostics & 6-month forecast
├── figures/                                                # All 12 high-resolution PNG charts (300 dpi)
├── report/
│   ├── Team08_Superstore_Statistical_Analysis_Report.pdf   # 14-page final PDF report
│   ├── Team08_Superstore_Presentation.pptx                 # 12-slide presentation deck
│   ├── Team08_Superstore_Presentation.pdf                  # PDF copy of slides
│   ├── QA_Cheat_Sheet.md                                   # Q&A prep guide
│   └── QA_Cheat_Sheet.pdf                                  # 1-page printable Q&A cheat sheet
├── .gitignore
├── requirements.txt
└── README.md
```

---

## How to Run

```bash
pip install -r requirements.txt
jupyter notebook notebooks/
```

Run the four modular notebooks in order (`01` → `02` → `03` → `04`):
1. `01_data_cleaning.ipynb` reads `Data/raw/Sample - Superstore.csv`, performs quality checks and feature engineering, and writes `Data/processed/superstore_cleaned.csv`.
2. `02_descriptive_eda_distributions.ipynb` loads `superstore_cleaned.csv`, produces all descriptive tables, IQR outlier analysis, `fig01`–`fig05b`, and L03 Binomial/Normal probability results.
3. `03_hypothesis_anova_chisquare.ipynb` loads `superstore_cleaned.csv`, runs L04 hypothesis tests, L05 One-Way & Two-Way ANOVA (`fig06`), and L06 Chi-Square + RR/OR analysis (`fig07`).
4. `04_regression_timeseries.ipynb` loads `superstore_cleaned.csv`, runs L07 correlation, OLS regression, LINE diagnostics (`fig08`), Cook's Distance sensitivity analysis (`fig09`), and L08 decomposition & 6-month sales forecasting (`fig10`–`fig11`).

---

## Key Verified Results

- **Discount Impact (L04):** Discounted orders average `-$6.66` profit vs. `+$66.90` for non-discounted orders (`Welch t(9162) = -15.74`, `p < 0.001`, Cohen's `d = -0.318`, Mann–Whitney `p < 0.001` → **Reject H₀**).
- **Overall Loss Rate (L04):** `1,871 / 9,994 = 18.72%` (95% Wilson CI `[17.97%, 19.50%]`), significantly above the 15% benchmark (`z = 10.42`, `p < 0.001` → **Reject H₀**).
- **ANOVA (L05):** Category differs strongly (`F(2, 9991) = 54.31`, `p < 0.001`, Welch & Kruskal–Wallis `p < 0.001`); Region shows classic `p = 0.0489` & Kruskal–Wallis `p < 0.001` vs. Welch `p = 0.0974` due to Central's high variance; Two-Way `Category × Region` interaction is not significant (`F(6, 9982) = 0.89`, `p = 0.5042` → **Fail to reject H₀**).
- **Chi-Square & Risk Ratios (L06):** `Category × Is_Loss` (`χ²(2) = 395.05`, `V = 0.199`, Furniture `33.7%` loss) and `Region × Is_Loss` (`χ²(3) = 436.70`, `V = 0.209`, Central `31.9%` loss) both reject H₀ (`p < 0.001`). Discounts `> 20%` carry a `96.77%` loss rate vs. `6.08%` at `≤ 20%` (**RR = 15.91**, **OR = 462.68**, `φ = 0.805`, `p < 0.001`).
- **Multiple Regression & Diagnostics (L07):** Adding `Sales × Discount` lifts **Adjusted R² from `0.280` to `0.723`** (`F(9, 9984) = 2,898.4`, `p < 0.001`, VIF `≤ 1.04`, DW `= 2.02`), and all Region dummies become non-significant (`p > 0.34`). Cook's Distance sensitivity refits confirm stable slopes.
- **Time Series Forecast (L08):** **Holt-Winters Additive** achieves the lowest 2017 holdout error (**RMSE = `$12,541`**, **MAE = `$11,453`**) and forecasts **`$361,842`** in total sales for **Jan–Jun 2018**.
