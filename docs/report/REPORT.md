# Cover

Vietnam National University Ho Chi Minh City  
International University  
School of Computer Science and Engineering

**CreditMiner: Predicting next-month credit card default from six statements**

Data Mining | IT160IU  
Instructors: Dr. Nguyễn Thị Thanh Sang and MSc. Nguyễn Quang Phú.

<a id="table-1"></a>

**Table 1. Project team.**

|Student | Student ID | Role|
|--- | --- | ---|
|Trần Nam Anh | ITDSIU23030 | Leader|
|Nguyễn Đức Hải | ITDSIU23006 | Member|
|Đăng Minh Phát | ITDSIU23017 | Member|
|Tăng Nghiệp Tuấn | [Student ID] | Member|

# Abstract

CreditMiner examines whether six monthly statements distinguish Taiwanese credit card clients who default in the following month. The study connects prediction with descriptive evidence about how clients use credit and repay balances. Cleaning removed 35 duplicate records and retained 29,965 clients. Of these, 22.1% defaulted. The team compared ten Weka classifier variants using stratified cross-validation and reserved 5,993 clients for evaluation. A cost-sensitive random forest ranked first on cross-validation F1 for default. Its holdout F1 was 0.533 and its ROC AUC was 0.777. Latest statement status supplied the strongest permutation signal. Among clients at least two months late on that statement, 69.5% defaulted. Four K-means personas distinguished persistent and occasional delays from two groups with relatively few defaults. Apriori produced 58 rules across 20 families. Ordered repayment patterns added an account of timing, although sequence indicators did not consistently improve classification. A Spring Boot API and a web dashboard expose the saved evidence and the fitted classifier. The evaluation supports comparison within this historical cohort. It leaves open how scores would transfer to later billing periods or how an intervention would change repayment.

# Table of contents

- [Abstract](#abstract)
- [List of figures](#list-of-figures)
- [List of tables](#list-of-tables)
- [1 Introduction](#1-introduction)
- [2 Data and problem formalization](#2-data-and-problem-formalization)
- [3 Methodology](#3-methodology)
- [4 System design and implementation](#4-system-design-and-implementation)
- [5 Results and discussion](#5-results-and-discussion)
- [6 Conclusion and future work](#6-conclusion-and-future-work)
- [References](#references)
- [Appendix A Run commands](#appendix-a-run-commands)
- [Appendix B Model parameters](#appendix-b-model-parameters)
- [Appendix C Data sources](#appendix-c-data-sources)

# List of figures

1. [Default class balance in the cleaned portfolio.](#figure-1)
2. [Observed default by latest statement status. The dashed line marks the portfolio rate.](#figure-2)
3. [Undocumented categorical values rewritten during preparation.](#figure-3)
4. [Dashboard overview with portfolio totals and repayment evidence.](#figure-4)
5. [Dashboard pipeline view linking processing stages to their outputs.](#figure-5)
6. [Held-out default F1 and PR AUC for the ten classifier variants.](#figure-6)
7. [Selected random forest confusion matrix on the held-out clients.](#figure-7)
8. [ROC curves for the four canonical model variants on the holdout.](#figure-8)
9. [Precision-recall curves with the default prevalence as a reference.](#figure-9)
10. [Held-out F1 against build time, with point area indicating per-record prediction time.](#figure-10)
11. [Within-cluster sum of squares across candidate cluster counts.](#figure-11)
12. [Silhouette across candidate fits, with the selected count marked.](#figure-12)
13. [Dashboard persona view with cluster evidence and the PCA display.](#figure-13)
14. [Support in each outcome group for the highest-ranked default-associated sequences.](#figure-14)
15. [Exploratory dashboard showing a credit-limit distribution split by outcome.](#figure-15)
16. [Customer index with account attributes, persona labels, and pagination.](#figure-16)
17. [Rules dashboard comparing conditions and their refinements.](#figure-17)
18. [Sequences dashboard comparing pattern support across outcome groups.](#figure-18)
19. [Insights dashboard with observed group rates and their portfolio reference.](#figure-19)
20. [Prediction form showing account attributes and monthly input fields.](#figure-20)

# List of tables

1. [Project team.](#table-1)
2. [Analytical columns in the normalized source schema.](#table-2)
3. [Observed default by September repayment status.](#table-3)
4. [Six-month average utilization and next-month default.](#table-4)
5. [CRISP-DM activities and corresponding pipeline work.](#table-5)
6. [Engineered features and their definitions.](#table-6)
7. [Offline phase inputs and principal outputs.](#table-7)
8. [HTTP endpoints listed in the API specification.](#table-8)
9. [Validation and holdout comparison for all classifier variants.](#table-9)
10. [Holdout performance by class for the selected forest.](#table-10)
11. [Holdout error counts for all variants.](#table-11)
12. [Leading predictors by mean holdout ROC AUC drop under permutation.](#table-12)
13. [Recorded construction, cross-validation, and batch scoring time.](#table-13)
14. [Cluster-count sweep with random initialization.](#table-14)
15. [Persona sizes and observed next-month outcomes, ordered by population share.](#table-15)
16. [Original-unit feature means at the four persona centers.](#table-16)
17. [Apriori families, rule counts, and standalone base statistics.](#table-17)
18. [Repayment story families, representative patterns, and support by outcome.](#table-18)
19. [Baseline classifiers with and without fold-local sequence indicators.](#table-19)
20. [Recorded Weka option strings for the ten fitted variants.](#table-20)
21. [Numerical evidence and figure provenance.](#table-21)

# 1 Introduction

## 1.1 Background and problem domain

A credit limit sets the amount a client can borrow. A statement records how much the client owes at a particular point in the billing cycle. A payment records an action. These quantities describe different parts of the credit relationship. A large statement balance can accompany regular payments. A smaller balance can accompany repeated delays. Assessing repayment requires placing the amount in the context of the limit, earlier statements, and the client's payment status.

The UCI Default of Credit Card Clients dataset supplies this context in a short panel embedded in a client record [1, 2]. The outcome concerns the month after the observation window. A reviewer can therefore ask what information was available by the last statement. This distinction matters when reading a striking retrospective association. The observed outcomes identify past defaults. They also provide the labels against which the study evaluates predictions made from earlier information.

## 1.2 Problem statement

A majority decision gives an apparently strong result on an imbalanced portfolio. In the cleaned data, 23,335 clients did not default and 6,630 did. A policy that always predicts repayment classifies 77.9% correctly and identifies none of the defaults. Overall accuracy alone gives little guidance about which clients a review queue would contain.

The primary problem asks which candidate model best balances detection and precision for the default class. A second problem concerns interpretation. A score orders clients but gives limited insight into whether recent lateness, persistent delay, or low payment coverage characterizes a group. CreditMiner examines each question at its appropriate level. It scores individuals, measures errors against individual outcomes, and describes financial behavior using group summaries. The available data record no intervention or subsequent response to an account review.

## 1.3 Related work

Yeh and Lien framed the dataset around estimation of credit card default probability [1]. UCI distributes the associated records and documents their origin [2]. CreditMiner follows their next-month outcome definition. Its contribution concerns a reproducible comparison and an account of the supporting behavior. A comparison across studies would require the same preprocessing, partition, target class, and metric. A score from another partition cannot serve as a replication target on its own.

Witten and colleagues describe practical machine learning methods and evaluation [3]. The Weka workbench provides the common implementation used here [4]. J48 follows the decision-tree approach of C4.5 [5]. A tree partitions the predictor space with successive tests. Breiman's random forest combines randomized trees [6]. Comparing these models exposes a tradeoff between a single readable partition and an ensemble that can capture more interactions.

Chawla and colleagues introduced SMOTE to create additional minority-class training examples [7]. Cost-sensitive learning offers another response to unequal class frequencies [3, 4]. It assigns unequal penalties to different errors. The former changes the examples presented to the learner. The latter encodes a preference about mistakes. Both require evaluation on clients with the original outcome distribution. Kohavi's work on cross-validation motivates a separate model-selection stage [10].

MacQueen's clustering method groups observations around centers [11]. Apriori finds frequent item combinations that support association rules [8]. GSP extends pattern mining to ordered itemsets [9], with a Weka package documented by Beer [12]. These methods answer different questions about the same statements. A cluster describes proximity across several measurements. A rule describes an outcome within a defined condition. A sequence describes the order of events among clients with a given outcome.

## 1.4 Purpose and objectives

The study seeks a reproducible account of next-month default, from source fields to test errors. Its first objective is to preserve the distinction between credit balances, inactivity, and late payment. Its second objective is to select a classifier by a published rule and examine both types of error. Its third objective is to identify patterns that a reader can check against actual counts.

The system also serves an educational purpose. A reader can start with a portfolio rate, locate a subgroup, and examine the definition of the displayed measure. The written report uses the same evidence files as the dashboard. The CLI exposes the processing stages without requiring a browser. Together these views allow a reviewer to trace a surprising observation back to the stage that produced it.

## 1.5 Scope and assumptions

The unit of analysis is a client in the released Taiwan dataset. The observation window covers April through September 2005. The label concerns the following month. The experiment assumes that the encoded statements precede the outcome and that the source coding applies throughout the cohort. It assesses discrimination within the observed population. The source does not follow predictions through later cycles or across lenders.

CreditMiner uses payment and billing records alongside the recorded demographic categories. A demographic difference can reflect group composition and differences in credit access. Here it supports descriptive review. A decision to act on such a difference would require evidence about errors, fairness, and consequences beyond these group averages. Likewise, a named persona describes a center of observed behavior. Membership cannot establish a client's intent or ability to pay.

## 1.6 Requirements

A valid input must preserve the order and units of monthly amounts. Preparation must retain a stable key for inspection, isolate the target, and document recoding. Model evaluation must use the same holdout population for each main candidate. The report must identify the positive class and distinguish model selection from final scoring. These requirements make comparisons across variants meaningful.

A reviewer also needs an interpretable evidence path. Group rates require counts and a stated denominator. The rule view must distinguish a basic condition from its refinements. A sequence must distinguish events in one month from events in separate months. A prediction must identify the model and distinguish an individual score from a historical group rate. The file-based pipeline and shared API support these requirements without making a browser request retrain a model.

## 1.7 Report organization

Chapter 2 defines the population, fields, and analytical tasks. Chapter 3 describes how the workflow constructs predictors and selects models. Chapter 4 follows the artifacts into the API, dashboard, and CLI. Chapter 5 presents the measured outcomes and examines competing interpretations. Chapter 6 identifies what the evidence establishes and which future experiments would extend it. The appendices give commands, classifier settings, and a field-level index of the evidence.

# 2 Data and problem formalization

## 2.1 Data source

UCI dataset 350 contains 30,000 credit card client records [2]. The profile attributes the data to Yeh and Lien [1]. Monetary amounts use New Taiwan dollars (NT$). The release contains a credit limit, demographic attributes, and monthly status, bill, and payment entries for six months. Each client supplies one next-month outcome. Repeated observations within a record therefore describe history. They do not supply independent labels for each month.

The raw file contains 25 columns including its identifier. Table 2 describes the 24 analytical columns after the schema renames. Of these, 23 are predictors and one is the target. The pipeline retains the identifier as a link between representations. A point in the cluster projection, an outlier flag, and a customer detail record can refer to the same client through that key. Numeric order in this key carries no repayment interpretation.

## 2.2 Data description and attributes

<a id="table-2"></a>

**Table 2. Analytical columns in the normalized source schema.**

|Field | Type | Meaning|
|--- | --- | ---|
|Credit limit (`LIMIT_BAL`) | numeric | Authorized credit limit in NT$.|
|Sex (`SEX`) | nominal | Recorded sex category.|
|Education (`EDUCATION`) | nominal | Reported education category.|
|Marital status (`MARRIAGE`) | nominal | Reported marital status.|
|Age (`AGE`) | numeric | Client age in years.|
|Latest statement status (Sep) (`PAY_1`) | numeric | September repayment status in the original file (`PAY_0`).|
|Status, Aug (`PAY_2`) | numeric | August repayment status code.|
|Status, Jul (`PAY_3`) | numeric | July repayment status code.|
|Status, Jun (`PAY_4`) | numeric | June repayment status code.|
|Status, May (`PAY_5`) | numeric | May repayment status code.|
|Status, Apr (`PAY_6`) | numeric | April repayment status code.|
|Bill, Sep (`BILL_AMT1`) | numeric | September statement balance in NT$.|
|Bill, Aug (`BILL_AMT2`) | numeric | August statement balance in NT$.|
|Bill, Jul (`BILL_AMT3`) | numeric | July statement balance in NT$.|
|Bill, Jun (`BILL_AMT4`) | numeric | June statement balance in NT$.|
|Bill, May (`BILL_AMT5`) | numeric | May statement balance in NT$.|
|Bill, Apr (`BILL_AMT6`) | numeric | April statement balance in NT$.|
|Payment, Sep (`PAY_AMT1`) | numeric | September payment received in NT$.|
|Payment, Aug (`PAY_AMT2`) | numeric | August payment received in NT$.|
|Payment, Jul (`PAY_AMT3`) | numeric | July payment received in NT$.|
|Payment, Jun (`PAY_AMT4`) | numeric | June payment received in NT$.|
|Payment, May (`PAY_AMT5`) | numeric | May payment received in NT$.|
|Payment, Apr (`PAY_AMT6`) | numeric | April payment received in NT$.|
|Next-month default (`Default`) | nominal | Next-month default outcome, Yes or No.|

Month suffixes run backward from the latest statement. This convention applies to all three monthly series. CreditMiner gives the September status the same month suffix as the September bill and payment columns. Alignment of names identifies the observation month. It does not imply that a payment settles the bill recorded in the same month. The sequence experiment explicitly uses the preceding bill when one exists.

The status series combines administrative states and lateness codes. Negative codes distinguish no use from payment in full. Zero denotes revolving credit in the sequence mapping. Positive values encode delay. Thus a signed average of raw status codes can be negative. A count of late months instead increments only when a positive code appears. These two summaries answer different questions even when they use exactly the same observations.

## 2.3 Exploratory data analysis

After cleaning, 6,630 of 29,965 clients defaulted, a rate of 22.1%. Figure 1 gives the class counts behind that percentage. The two classes differ enough in size that a small false-positive rate can still create a substantial review queue. Conversely, finding most non-default clients says little about coverage of default unless the analysis reports both class supports.

<a id="figure-1"></a>

![Default class balance in the cleaned portfolio.](figures/mining-report-class-balance.png)

*Figure 1. Default class balance in the cleaned portfolio.*

The cleaned credit-limit distribution has a lower quartile of NT$50,000 and an upper quartile of NT$240,000. The cleaned mean is NT$167,442. The September bill averages NT$51,283 and the September payment averages NT$5,670. Their upper quartiles are NT$67,260 and NT$5,008, respectively. A small number of large payments can raise the payment mean above its upper quartile. Comparing a single payment to the mean therefore gives an incomplete account of typical repayment.

<a id="table-3"></a>

**Table 3. Observed default by September repayment status.**

|Status | Clients | Defaults | Default rate|
|--- | --- | --- | ---|
|No use | 2,750 | 364 | 13.2%|
|Paid in full | 5,682 | 954 | 16.8%|
|Revolving | 14,737 | 1,888 | 12.8%|
|1 month late | 3,667 | 1,248 | 34.0%|
|2 months late | 2,666 | 1,843 | 69.1%|
|3+ months late | 463 | 333 | 71.9%|

<a id="figure-2"></a>

![Observed default by latest statement status. The dashed line marks the portfolio rate.](figures/mining-report-default-dimension.png)

*Figure 2. Observed default by latest statement status. The dashed line marks the portfolio rate.*

The discontinuity between revolving and late accounts is larger than the difference between the two highest displayed bands. Combining the last two rows gives 2,176 defaults among 3,129 clients, or 69.5%. This calculation weights each band by its size. Averaging the two displayed percentages would give the smaller band too much influence. Even within the combined group, some clients repaid. Group membership supplies evidence for review without determining the individual outcome.

<a id="table-4"></a>

**Table 4. Six-month average utilization and next-month default.**

|Average utilization | Clients | Defaults | Default rate|
|--- | --- | --- | ---|
|<= 0 | 1,041 | 363 | 34.9%|
|(0, 0.25] | 13,310 | 2,216 | 16.6%|
|(0.25, 0.5] | 4,555 | 905 | 19.9%|
|(0.5, 1] | 10,422 | 2,928 | 28.1%|
|> 1 | 637 | 218 | 34.2%|

Default follows a U-shaped profile across these utilization bands. Clients with little positive utilization have the lowest rate. Accounts with zero or negative average utilization differ from this low-positive group. They include histories with no positive average balance relative to the credit line. An analyst who pools them with all lightly used cards hides the elevated rate at that end. The over-limit group sits at the other extreme. Its smaller denominator also matters when assessing the apparent similarity of the two extreme rates.

Age and demographic categories add context to these financial patterns. Clients aged 30-39 had a 20.3% default rate, against 28.3% among clients aged at least 60. The older group contains only 339 clients. Recorded rates were 24.2% for men and 20.8% for women. These comparisons pool clients with different limits and repayment histories. A difference in prevalence across groups answers a separate question from a difference in classification errors across those groups.

## 2.4 Data quality assessment

### 2.4.1 Challenges

The raw data contain 6,636 positive outcomes. Comparing complete records without the ID removes 35 duplicates. The remaining positive count is 6,630. This change explains why totals calculated from the original UCI file differ slightly from the dashboard. The prepared dataset has zero recorded missing values. Preparation recorded no numeric median imputations. An undocumented category code still requires interpretation even when its field contains a value.

The schema maps education codes 0, 4, 5, and 6 to Other. Of the source education records, 345 carry the undocumented codes 0, 5, or 6. The Other category also includes the documented code 4. Marriage code 0 accounts for 54 undocumented values and joins code 3 under Other. The resulting groups have readable labels, but the merged category cannot recover the meaning of an undocumented response. Treating it as an ordinal rank would add information the source does not contain.

<a id="figure-3"></a>

![Undocumented categorical values rewritten during preparation.](figures/mining-report-unknown-rewrites-chart.png)

*Figure 3. Undocumented categorical values rewritten during preparation.*

The cleaning report counts 3,932 negative bill entries across the six columns. Each is an amount in a particular statement. One client can contribute several such entries. Negative bill values can reflect credits or overpayments. Replacing them with zero would alter the utilization series and the interpretation of liability. The association analysis separately handles a payment ratio whose history contains no positive bill.

### 2.4.2 Useful parts of the data

Outlier evidence preserves the column responsible for an unusual observation. For September bills, the combined flag marks 2,386 values. For September payments, it marks 2,742. The client-level outlier file lists 16,855 distinct clients across the screened columns. Adding the column counts would count clients repeatedly. The high coverage also indicates that an unusual marginal value alone offers a broad screen for review.

Repeated statements allow a direct check on what a summary compresses. A high maximum delay can arise from a single bad month or from persistent arrears. The count of late months helps distinguish those histories. The monthly entries remain available for sequence mining, even after the pipeline computes aggregates. Keeping the key, original fields, transformations, and flags together makes it possible to examine these differences at the client level.

## 2.5 Problem formalization

### 2.5.1 Data mining tasks

Classification estimates the next-month outcome from the statement history and account attributes. Clustering groups clients in a selected space of numeric measurements. Association mining searches defined account conditions with elevated outcome frequency. Anomaly detection locates records unusual under both marginal and multivariate criteria. Sequence mining compares ordered histories across outcome groups. Each task produces a distinct type of evidence. Only the classification and sequence-feature comparisons evaluate predictive performance on held-out clients.

### 2.5.2 Formal definition

Let client $i$ have predictors $x_i$, a key $u_i$, and outcome $y_i$ in $\{0,1\}$. The value one denotes default. A fitted function $s(x_i)$ assigns a score, and the decision rule assigns a label. Precision compares true defaults with all positive decisions. Recall compares those same true defaults with all observed defaults. A client contributes once to the confusion matrix regardless of how many months show a delay.

For a condition $A$, the empirical default rate is the number of clients satisfying $A$ and defaulting, divided by the number satisfying $A$. For a sequence $p$, class-conditional support reverses that conditioning. Its denominator is all clients in the outcome class. Thus frequent occurrence of a pattern among defaulters does not directly give the chance of default among clients with that pattern. The report states which denominator applies whenever these measures appear together.

### 2.5.3 Constraints

The predictor window closes before the target month. The target and ID cannot serve as predictive inputs. Split membership must stay fixed across the primary comparison. Oversampling and supervised pattern selection must use only the relevant training partition. For an exploratory cluster or rule fitted across the cleaned cohort, the reported group rate describes that cohort. It cannot validate a predictor that already saw those clients' labels during construction.

### 2.5.4 Expected outcomes

The primary deliverable is a fitted classifier with an explicit selection criterion and an error count for both outcomes. Descriptive deliverables include named personas with centroids, rules with support and confidence, flagged observations, and ordered patterns with class-specific support. The system exposes these outputs through files and a common interface. A successful demonstration follows a claim from an aggregate chart to its population and measure. It also identifies the further evidence required before applying the claim to a different portfolio.

# 3 Methodology

## 3.1 Overall framework

The project follows the questions of CRISP-DM from business understanding through delivery. The mapping in Table 5 describes dependencies. The numeric phase names identify saved programs and artifacts. They do not indicate that the project executed every integer as a standalone mining program. In particular, insight assembly brings together evidence from several earlier stages.

<a id="table-5"></a>

**Table 5. CRISP-DM activities and corresponding pipeline work.**

|Activity | CreditMiner implementation | Evidence of completion in the dataset release|
|--- | --- | ---|
|Business understanding | Define next-month default, the positive class, and the purpose of account review | Target definition and model selection rule|
|Data understanding | Phase 1 maps the CSV schema and profiles the source | Column profile, class counts, and mapping counts|
|Data preparation | Phases 2 and 3 clean records and compute features | Cleaning, outlier, and feature reports plus enriched ARFF|
|Modeling | Phases 5, 6, 7, and 10 fit classifiers, cluster clients, and mine rules and sequences | Models, comparison file, centroids, rules, and GSP output|
|Evaluation | Phase 5 compares validation and test metrics. Phase 10 repeats pattern selection within folds | Error matrices, curve coordinates, importance, and feature experiment|
|Deployment for demonstration | Phase 9 gathers facts. The API serves artifacts, and the dashboard presents their interpretation | Fact definitions, response samples, report figures, and CLI commands|

An analytical dependency differs from a display dependency. A change to a chart caption requires no statistical refit. A change to a payment definition changes the meaning of every downstream feature that uses it. The file boundaries help distinguish such changes. They also allow an investigator to determine whether an apparent discrepancy comes from model behavior, a population change, or the presentation of a statistic.

## 3.2 Data preprocessing

### 3.2.1 Data format handling

Phase 1 imports the CSV into Weka's attribute-relation file format (ARFF). Its header fixes attribute names, types, nominal levels, and column order. The process translates source integer codes into nominal labels where the codes identify categories. It retains numeric representation for monetary values and the monthly status series. The two schema renames place the outcome and the latest repayment status under consistent internal names.

This distinction affects subsequent processing. A distance between education codes would impose an arbitrary geometry on nominal schooling categories. An amount in NT$ has a meaningful numeric distance. A monthly status has a defined interpretation only under the status mapping. Preserving those distinctions in the header allows each analysis to apply the transformation appropriate to its task.

### 3.2.2 Handling duplicates

Phase 2 compares columns other than ID, including the observed outcome. Equal records with different identifiers therefore count as duplicates under this rule. Removing them before the split reduces the opportunity for an identical labeled record to appear in training and testing. The rule establishes observational equality in the released file. It cannot establish that two economically similar accounts belong to the same person.

### 3.2.3 Handling noisy data and outliers

For a numeric column, the interquartile range equals its upper quartile minus its lower quartile. The outer screening fences sit 1.5 times that range below the lower quartile and above the upper quartile. The outlier report also supplies standardized-deviation counts. The downstream anomaly rule describes the marginal flag as a Z-score or IQR exceedance. The pipeline stores the flags and retains the original rows.

A global fence can flag a valid amount because of the scale or skew of a financial variable. A status code can also exceed a fence because most observations occupy only a few integer levels. Both situations justify inspection. Neither identifies a data-entry error by itself. Removing every flagged row would materially redefine the portfolio on which the project reports default prevalence.

### 3.2.4 Feature engineering

Let $B_j$, $P_j$, and $S_j$ denote the bill, payment, and status at index $j$. Let $L$ denote the credit limit. Index one denotes September and index six denotes April. In Table 6, a sum or mean extends over the six observed statements. The function $C(x,a,b)$ returns $x$ bounded below by $a$ and above by $b$.

<a id="table-6"></a>

**Table 6. Engineered features and their definitions.**

|Feature | Definition | Interpretation|
|--- | --- | ---|
|Utilization, Sep (`UTILIZATION_1`) | $C(B_1/L,-1,5)$ | Latest balance relative to available credit|
|Average utilization (`AVG_UTILIZATION`) | $C(\mathrm{mean}_j(B_j/L),-1,5)$ | Typical use over the observed window, including credit balances|
|Payment ratio (`PAY_RATIO`) | $C(\sum_j P_j/\max(1,\sum_j\max(B_j,0)),0,5)$ | Total payments divided by positive billed amounts|
|Late months (of 6) (`MONTHS_DELAYED`) | $\sum_j 1[S_j\geq1]$ | Number of monthly observations that register lateness|
|Longest delay (`MAX_DELAY`) | $\max_j S_j$ | Worst recorded status, retaining signed codes|
|Bill trend (`BILL_TREND`) | $C((B_1-B_6)/L,-5,5)$ | Change from oldest to latest bill relative to the credit line|
|Risk tier (`RISK_TIER`) | High if maximum delay is at least 2, late count is at least 2, or average utilization is at least 1. Otherwise Low if late count is zero and average utilization is below 0.5. Otherwise Medium. | Deterministic summary of observed behavior|

The payment ratio has a floor on its denominator. Negative bills contribute no positive debt to that denominator. This construction differs from averaging monthly payment percentages. A large positive bill receives proportionally more weight in the aggregate. The formula also differs from a contractual minimum-payment measure. The data contain no schedule of required minimums against which to calculate compliance.

The trend compares endpoints and allows declines. It does not fit a slope through all statements. A client whose bill rises temporarily and returns to its initial level has little endpoint change. Likewise, the same number of late months can arise in a continuous spell or in separated episodes. Sequence mining revisits order lost in these summaries. The risk tier reuses the underlying measurements, so a strong tier association cannot count as independent confirmation of their effects.

### 3.2.5 Data transformation

The enriched schema contains 32 columns. Different methods derive their input matrices from this shared representation. The tree models use splits on the available attributes. Naive Bayes and logistic regression use their recorded filter chains. The logistic chain standardizes numeric inputs and converts nominal attributes to binary indicators. Appendix B preserves the exact Weka options, including the wrapper settings.

K-means uses a min-max normalized numeric subset. Otherwise a credit limit expressed in NT$ could dominate a count of late months simply through its scale. Apriori uses nominal intervals that a reader can interpret. GSP constructs ordered monthly itemsets instead of treating each statement position as a separate unrelated category. Each transformation answers a specific measurement problem. The normalized coordinates used to fit clusters, for example, differ from the original-unit centroids used to explain them.

### 3.2.6 Training and testing split

The pipeline uses an 80/20 stratified split with seed 42. The training set contains 23,972 clients, including 5,304 defaults and 18,668 non-defaults. The holdout contains 5,993 clients, including 1,326 defaults and 4,667 non-defaults. Stratification preserves the approximate class proportions and fixes the test population for comparisons.

The training set also supports internal cross-validation. Each training fold has its own fitting partition and validation partition. A supervised transformation that sees the validation labels can transfer target information into model selection. The project therefore fits SMOTE within the fitting partition and selects sequence indicators within training folds. Predictions on the holdout use the final fit to the training data. The holdout remains a same-period sample despite this separation.

## 3.3 Classification

### 3.3.1 Classification algorithms

J48 selects tests that partition the records into increasingly homogeneous leaves. Pruning and a minimum leaf size limit fragmentation [5]. Random forest combines predictions across trees trained with random variation [6]. A recurring repayment signal can appear in several different partitions. Aggregation reduces dependence on any particular split, although the resulting score is harder to summarize as a single rule.

Naive Bayes forms class scores from class priors and attribute likelihoods [3, 4]. Its conditional independence approximation is demanding here. Bills in neighboring months and their engineered summaries share information. Logistic regression models the log odds of default as a function of the transformed predictors. A ridge penalty regularizes its fit. It provides a different comparison from either the multiplicative Bayes model or a branching tree.

### 3.3.2 Handling class imbalance (SMOTE and cost-sensitive learning)

Each algorithm has a baseline and a SMOTE variant. SMOTE selects minority neighbors and creates synthetic training examples [7]. The recorded filter uses five neighbors and a 100% oversampling setting. Applying it to the full training set adds 5,304 minority records, producing 29,276 training instances. The validation and holdout clients remain real observations. All test metrics refer to the original class distribution.

J48 and random forest also have cost-sensitive variants. The loss matrix assigns five units to a false negative and one to a false positive. Correct decisions have zero loss. This expresses the experimental preference for identifying missed defaults. It does not estimate a lender's losses in NT$. A real loss calculation would also require exposure, recovery, operational costs, and an account of the action taken.

### 3.3.3 Model selection strategy

The selection rule maximizes cross-validation F1 for Default=Yes. A tie goes to the higher cross-validation ROC AUC. A remaining tie uses a fixed variant and algorithm order. The test set then measures the selected model once under the recorded protocol. The rule provides a reproducible answer even when methods rank differently on accuracy, recall, or area under a curve.

F1 suits a comparison in which both missed defaults and false alerts matter. It gives no direct weight to true negatives. The cost matrix shapes fitting, while cross-validation F1 governs selection across all candidates. Applying the cost ratio again as an improvised selection metric would answer a different question. Chapter 5 reports the actual error counts so readers can examine another objective without altering the historical selection.

## 3.4 Clustering

### 3.4.1 K-means clustering

K-means assigns each client to its nearest center in the normalized feature space [11]. It updates each center from its assigned records. The objective minimizes the within-cluster sum of squared distances (WCSS). The feature set includes latest and average utilization, payment ratio, late-month count, worst delay, bill trend, limit, and age. The fitting stage excludes the next-month outcome. Observed default rates annotate groups after assignment.

### 3.4.2 Choosing the number of clusters

The sweep evaluates candidate counts from two through eight with random initialization and seed 42. WCSS summarizes compactness. It generally decreases as the procedure adds centers. Silhouette compares a client's cohesion within its group to its separation from another group. The maximum silhouette and the most interpretable business partition can occur at different counts.

The project selected four personas, then refitted with ten K-means++ restarts and retained the fit with the lowest WCSS. The restart step addresses sensitivity to the initial placement of centers. It does not select a new cluster count. The sweep and final fit have separate scores. Chapter 5 presents both to avoid attributing the final result to the initial random fit.

### 3.4.3 PCA projection

Principal component analysis projects the eight numeric measurements onto axes of decreasing variance. Weka standardizes the normalized features for its correlation-based PCA. Each exported point retains its client key and cluster assignment. The projection offers a visual check on separation and overlap. The cluster fit uses the full input space. Distance in the two-dimensional display omits variation along the remaining axes.

## 3.5 Association rules

Apriori searches for frequent item combinations in discretized records [8]. Let $A$ denote the antecedent and $Y$ the specified outcome. Support is $n(A,Y)/N$. Confidence is $n(A,Y)/n(A)$. Lift divides confidence by $n(Y)/N$. High confidence is easier to attain for the common non-default outcome. Lift places the result on the appropriate outcome-specific scale.

CreditMiner uses separate passes for default and non-default rules. For default, the recorded minima are 1% support, 30% confidence, and 1.25 lift. For non-default, they are 2% support, 82% confidence, and 1.05 lift. Fixed bands represent delay, utilization, and payments. The rule matrix uses an undefined payment-ratio category when positive original bills supply no denominator. The mining workflow excludes that condition from reported rules.

A family groups a basic condition with rules that add a modifier. For example, an additional utilization band narrows a group defined by its maximum delay. A modifier's percentage-point uplift compares its confidence with the family base confidence. A narrower condition can raise confidence and reduce coverage at the same time. The family display keeps both quantities visible. A family can also contain qualifying combinations without a qualifying base rule.

## 3.6 Anomaly detection

The multivariate screen measures distance from each client to the assigned center. A mild flag uses the mean distance plus one standard deviation. A strong flag uses the mean plus two standard deviations. The final anomaly requires a strong distance flag and a marginal outlier flag from preparation. This intersection focuses attention on records unusual under both descriptions.

Distance ranks atypical behavior in the selected features. It has no intrinsic direction toward default. An unusually large payment and a prolonged delay can both move a record away from its center. The analyst must inspect the measurements to interpret the flag. Without labeled anomalies, the exercise measures screen coverage and ranking, rather than precision for fraud or error detection.

## 3.7 Sequence mining

### 3.7.1 Sequence construction

The builder reads April first and ends with September. Every month contributes one status item. A status of -2 means no card use, -1 means paid in full, and zero means revolving. Positive values distinguish 1 month late, 2 months late, and 3 or more months late. This preserves the distinction between no card use and repayment in full. Grouping the largest delays limits fragmentation of infrequent histories.

April contains only a status item because the March bill is unavailable. For later months, the builder compares the current payment with the preceding month's bill. If that bill was zero or negative, nothing was due, whatever the client paid. For a positive bill, the three possibilities are no payment, a partial payment, or a payment that covers the bill. These categories express coverage of the observed previous bill.

### 3.7.2 GSP pattern mining

GSP searches for ordered subsequences of monthly itemsets [9, 12]. Items within braces belong to one monthly observation. Successive braces impose temporal order and allow intervening observations. A client contributes at most once to the support of a given pattern, even if the pattern occurs repeatedly. Within-class support divides matching clients by clients in that class.

The minimum support is 0.10 separately in each outcome group. The artifact compares exact support in both groups for discovered patterns. A pattern that clears the threshold in one group can have low support in the other. Patterns frequent in both groups appear in both group counts. Adding the group counts therefore does not give the number of distinct patterns.

### 3.7.3 Sequence feature experiment

The supervised experiment selects ten discriminative patterns and creates presence indicators. For holdout evaluation it selects patterns from training clients. During cross-validation it repeats selection within each fitting fold. This guards against choosing features because they separate the very outcomes used to validate them. The descriptive lists from the full cohort answer a different question and cannot replace fold-local selection.

The experiment compares baseline J48 and baseline random forest with and without the indicators. Other settings and split membership provide the comparison frame. The tested hypothesis concerns incremental prediction after the original and engineered predictors are present. Strong differences in descriptive support can coexist with small predictive gains if delay measurements already capture the same information.

## 3.8 Evaluation protocol

Ten-fold stratified cross-validation on the training set supplies the selection metrics [10]. The holdout supplies a separate confusion matrix, per-class metrics, ROC coordinates, and precision-recall coordinates. Accuracy divides correct decisions by all decisions. F1 is the harmonic mean of precision and recall. Cohen's kappa adjusts observed agreement for agreement expected from observed and predicted class margins.

ROC AUC measures the ranking of positive versus negative examples across thresholds. The precision-recall curve describes the purity of the positive queue at different levels of coverage. Its prevalence reference uses the default share in the evaluation population. Neither curve fixes the cost of a decision. Neither alone establishes that a reported probability matches the observed frequency at that score.

Permutation importance measures mean holdout ROC AUC loss after shuffling one predictor column five times, with seed 42. The artifact also records F1 changes and the population standard deviation across shuffles. The analysis measures reliance of the fitted model on the recorded feature under that perturbation. Shared information across predictors and implausible shuffled combinations limit causal interpretation.

Runtime evidence separates model construction, cross-validation, and batch holdout prediction. Microseconds per record divide batch prediction time by the number of scored clients. These measurements characterize the saved training experiment. They exclude browser rendering, network transit, database activity, and peak concurrent load. A service latency claim would require a separate request-level benchmark.

# 4 System design and implementation

## 4.1 Architecture

CreditMiner separates offline mining from online inspection. The offline Java programs read the source and write ARFF, JSON, CSV, and serialized Weka models. The Spring Boot service loads the appropriate evidence or model for a request. The web application consumes typed JSON responses. An analyst can inspect the resulting evidence without running model selection again.

The demo profile uses H2 in memory and seeds it from local artifacts. Customer searches and grouped summaries can use relational records, while the sequence service returns saved experiment evidence. The describe service computes column summaries from the richest available dataset. It prefers enriched ARFF, then clean ARFF, raw ARFF, and finally the source CSV. Thus a live description and a saved Phase 1 profile can legitimately describe different schemas.

The development and production profiles use PostgreSQL. They separate persistent records from large offline files. Online inference needs the classifier and the feature order that it expects. A serialized model alone cannot explain how the pipeline computed a ratio or encoded a category. Keeping the preparation definitions, headers, and classifier together is therefore part of the system design.

## 4.2 Technology stack

Java 17 hosts the backend and the standalone processing programs. Maven manages the build. Weka 3.8.6 supplies learning algorithms, filters, and evaluation facilities. The GSP package supports sequential pattern mining. Spring controllers expose HTTP contracts, services implement application behavior, and repositories handle relational access. A shaded JAR packages the CLI separately from the Spring application.

The web layer uses Next.js, TypeScript, Tailwind CSS, shadcn components, and Recharts. TanStack Query manages retrieval, while zod schemas validate response shapes. Numeric fields remain numeric in transit. Formatting occurs at presentation time. This allows a single default-rate fraction to support a percentage label, a chart reference line, and a comparison with another group. It also avoids comparing percentages that have already lost precision through rounding.

## 4.3 Data mining pipeline

<a id="table-7"></a>

**Table 7. Offline phase inputs and principal outputs.**

|Phase or program | Reads | Writes|
|--- | --- | ---|
|1, source profile | Original client CSV | `phase1_raw.arff` and `phase1_describe.json`|
|2, cleaning | Raw ARFF | `clean.arff`, `phase2_report.json`, and `phase2_outliers.json`|
|3, features | Clean ARFF | `enriched.arff` and `phase3_report.json`|
|5, classification | Enriched ARFF | Train and test ARFF, models, comparison CSV, evaluation, and permutation importance|
|6, grouping | Enriched ARFF and marginal outlier flags | Sweep, fitted cluster summaries, PCA coordinates, anomaly evidence, and model files|
|7, association | Enriched ARFF | `clean_assoc.arff` and `models/rules.json`|
|9, insight facts | Enriched records and earlier mining evidence | `phase9_insight_facts.json`|
|10, sequences | Enriched records and the classifier split | Group sequence ARFF, augmented split files, and `phase10_sequences.json`|

The comparison CSV gives one compact row per classifier variant. The evaluation JSON carries its confusion matrix, per-class scores, curve coordinates, and settings. Similarly, the elbow file describes candidate fits, whereas the cluster file describes the retained solution. Swapping one of these artifacts for another changes the statistical question. Appendix C identifies the source appropriate to each table.

The insight stage provides a further distinction. It records counts and rates, while resource files supply interpretations and recommendations. The API combines them for the dashboard. A change in the wording of a recommendation does not constitute a new measured result. A change in the underlying cohort requires recomputing the facts and checking the dependent text.

## 4.4 API implementation

<a id="table-8"></a>

**Table 8. HTTP endpoints listed in the API specification.**

|Method | Route | Response or operation|
|--- | --- | ---|
|GET | `/api/overview` | Portfolio totals and means|
|GET | `/api/eda/describe` | Column descriptions|
|GET | `/api/eda/distribution` | Histogram or value counts|
|GET | `/api/eda/correlation` | Numeric correlation matrix|
|GET | `/api/eda/default-by` | Default rate by one dimension|
|GET | `/api/eda/pca-2d` | PCA points and cluster IDs|
|GET | `/api/customers` | Filtered, sorted customer page|
|GET | `/api/customers/{id}` | One customer and engineered features|
|GET | `/api/clusters` | Cluster summaries|
|GET | `/api/clusters/{id}/customers` | Customer page for one cluster|
|GET | `/api/rules` | Apriori rules|
|GET | `/api/anomalies` | Highest-ranked anomalies|
|GET | `/api/insights` | Evidence-based insight cards|
|GET | `/api/insights/visuals` | Chart data for insights|
|POST | `/api/predict` | Predict next-month default|
|GET | `/api/mining-report` | Consolidated mining evidence|
|GET | `/api/sequences` | Complete GSP evidence artifact|

List endpoints bound response size through pagination or filtering where specified. Customer pages start at one, with a default size of 20 and a maximum of 100. The customer index supports sorting and outcome or cluster selection. The cluster-specific customer route supplies a direct path from a summary to its constituent records. A page of customer rows describes one slice of the result and cannot provide a portfolio denominator on its own.

EDA routes also require the reader to identify the requested dimension. The distribution route describes counts over a field. The default-by route returns outcomes within each group. A large histogram bar indicates many observations. A high default-rate bar indicates a large proportion within that group. The correlation and PCA routes summarize relationships among measurements. The mining-report route assembles those results alongside methodology and evaluation for the report pages.

## 4.5 Dashboard implementation

The overview presents the portfolio denominator and class balance. EDA lets the reader change dimensions. The clusters page exposes group profiles and their population shares. Customers provides the record-level drill-down. Rules and sequences use separate views because a conjunction within an account differs from a chronological pattern. Insights connects a finding with its evidence and a suggested review action. Predict submits a statement history to the fitted service.

<a id="figure-4"></a>

![Dashboard overview with portfolio totals and repayment evidence.](images/dashboard-overview.png)

*Figure 4. Dashboard overview with portfolio totals and repayment evidence.*

The pipeline page explains execution order. The mining report collects model comparison, methodology, and evidence in a navigable document. The paper route provides a print-oriented view. Chart captions name the population, measure, or comparison where space permits. Category labels translate status codes into financial terms. Counts beside rates help a reader distinguish a common pattern from a high percentage in a small group.

<a id="figure-5"></a>

![Dashboard pipeline view linking processing stages to their outputs.](images/dashboard-pipeline.png)

*Figure 5. Dashboard pipeline view linking processing stages to their outputs.*

The design uses the portfolio rate as a visible reference for default comparisons. Detailed tables support inspection of values that would be hard to read from chart geometry alone. Report figures retain the numbering inside the original dashboard export. The captions and figure list in this document number those exports in reading order.

## 4.6 Prediction service and CLI

The prediction route accepts a client's limit, demographic attributes, six statuses, six bills, and six payments. It validates the request and reconstructs the fitted schema and engineered features. The contract requires a positive limit and nonnegative payments. It permits negative bills because a credit balance is valid. Those distinctions reproduce the financial meaning of the preparation stage at the point of inference.

The response reports the estimated default probability, decision label, engineered risk tier, cluster, feature information, recommendation, and model name. The fields answer different questions. A High tier can follow deterministically from recent arrears, while a model score also reflects other predictors. The feature ranking describes the model's sensitivity to permutation on held-out data. It cannot identify the change that would reverse an individual client's outcome.

The CLI exposes preprocessing, training, prediction, evaluation, and sequence mining. Batch prediction writes row-level outputs from a compatible ARFF file. Evaluation compares predictions with labels and writes aggregate performance. This distinction matters when a user has inputs but no outcomes yet. The user can produce scores immediately and measure actual error only after the corresponding labels exist.

## 4.7 Reproducibility

The repository supplies setup and training helpers, phase-specific Maven entry points, and the packaged CLI. Seed 42 fixes the stratified split. The clustering artifact records individual restart seeds and the retained seed. Saved metadata distinguish the date of a model evaluation from the date of a later descriptive artifact. File paths alone cannot guarantee that separately regenerated inputs and models are compatible.

The backend gate runs the Maven tests. Frontend checks cover type checking, lint, a production build, and browser tests. These checks concern implementation behavior. They do not substitute for evaluating discrimination or verifying the counts in a report. Conversely, reproducing a classification score does not test navigation, error presentation, or rendering.

The submission builder packages the academic demonstration. Its normal PDF path renders the web report, stages code, and creates an archive. The Markdown manuscript provides an editable written report for separate conversion. Reproducing the web package and typesetting this manuscript are distinct operations. Appendix A provides commands in working-directory context so a reviewer can choose the intended operation.

# 5 Results and discussion

## 5.1 Classification

### 5.1.1 Model comparison and overall performance

<a id="table-9"></a>

**Table 9. Validation and holdout comparison for all classifier variants.**

|Variant | CV F1 | Test accuracy | Test precision | Test recall | Test F1 | Test ROC AUC | Test PR AUC|
|--- | --- | --- | --- | --- | --- | --- | ---|
|J48 baseline | 0.432 | 0.805 | 0.603 | 0.349 | 0.442 | 0.641 | 0.387|
|J48 SMOTE | 0.448 | 0.772 | 0.483 | 0.434 | 0.458 | 0.664 | 0.362|
|RandomForest baseline | 0.475 | 0.821 | 0.668 | 0.379 | 0.483 | 0.775 | 0.558|
|RandomForest SMOTE | 0.488 | 0.817 | 0.632 | 0.411 | 0.498 | 0.772 | 0.549|
|NaiveBayes baseline | 0.514 | 0.759 | 0.465 | 0.594 | 0.521 | 0.742 | 0.499|
|NaiveBayes SMOTE | 0.499 | 0.706 | 0.400 | 0.660 | 0.498 | 0.736 | 0.497|
|Logistic baseline | 0.433 | 0.815 | 0.654 | 0.346 | 0.453 | 0.766 | 0.544|
|Logistic SMOTE | 0.521 | 0.794 | 0.536 | 0.529 | 0.533 | 0.757 | 0.528|
|J48 cost-sensitive | 0.466 | 0.697 | 0.387 | 0.627 | 0.478 | 0.684 | 0.377|
|RandomForest cost-sensitive | 0.526 | 0.788 | 0.521 | 0.547 | 0.533 | 0.777 | 0.550|

The cost-sensitive random forest leads on cross-validation default F1 at 0.526. Logistic SMOTE follows at 0.521. On holdout, both round to F1 0.533. The unrounded comparison places the forest slightly higher, but the selection had already occurred on the training partition. Rounding the published values prevents a small test difference from appearing more informative than the experiment justifies.

<a id="figure-6"></a>

![Held-out default F1 and PR AUC for the ten classifier variants.](figures/mining-report-model-comparison-chart.png)

*Figure 6. Held-out default F1 and PR AUC for the ten classifier variants.*

The baseline forest has the highest test accuracy and precision for default among the listed variants. Its lower default recall explains why it loses under the selected objective. Naive Bayes with SMOTE finds a larger fraction of defaults but also produces more false alerts. There is no common ordering across all performance measures. The appropriate comparison depends on the consequence of an extra review relative to a missed default.

### 5.1.2 Class-specific performance

<a id="table-10"></a>

**Table 10. Holdout performance by class for the selected forest.**

|Class | Support | Precision | Recall | F1|
|--- | --- | --- | --- | ---|
|No | 4,667 | 0.869 | 0.857 | 0.863|
|Yes | 1,326 | 0.521 | 0.547 | 0.533|

The model identifies 54.7% of observed defaults. Of its 1,393 positive decisions, 725 correspond to observed defaults. The difference between these percentages reflects different denominators. For the non-default class, both precision and recall are higher. A support-weighted average would give greater weight to the larger non-default group and obscure the difficulty of the target task.

### 5.1.3 Confusion matrices

<a id="table-11"></a>

**Table 11. Holdout error counts for all variants.**

|Variant | True No | False Yes | False No | True Yes | Kappa|
|--- | --- | --- | --- | --- | ---|
|J48 baseline | 4,362 | 305 | 863 | 463 | 0.334|
|J48 SMOTE | 4,051 | 616 | 750 | 576 | 0.314|
|RandomForest baseline | 4,417 | 250 | 824 | 502 | 0.385|
|RandomForest SMOTE | 4,349 | 318 | 781 | 545 | 0.392|
|NaiveBayes baseline | 3,761 | 906 | 539 | 787 | 0.363|
|NaiveBayes SMOTE | 3,356 | 1,311 | 451 | 875 | 0.308|
|Logistic baseline | 4,424 | 243 | 867 | 459 | 0.354|
|Logistic SMOTE | 4,059 | 608 | 624 | 702 | 0.401|
|J48 cost-sensitive | 3,348 | 1,319 | 495 | 831 | 0.282|
|RandomForest cost-sensitive | 3,999 | 668 | 601 | 725 | 0.397|

<a id="figure-7"></a>

![Selected random forest confusion matrix on the held-out clients.](figures/report-paper-paper-best-confusion.png)

*Figure 7. Selected random forest confusion matrix on the held-out clients.*

Rows in the source matrix denote actual class and columns denote predicted class, both ordered No then Yes. The selected forest correctly identifies 725 defaults and misses 601. Its other 668 positive decisions refer to clients who repaid. Thus a review process that acted on every positive label would inspect 1,393 clients. An observed correct alert establishes detection in this sample. It does not establish that an intervention would avert a default.

The baseline forest identifies 502 defaults with 250 false alerts. Moving to the cost-sensitive forest identifies 223 additional defaults and adds 418 false alerts in aggregate. The difference compares totals from the same test population. A paired analysis of which individual decisions changed would require aligned row-level predictions. Aggregate counts cannot establish that every correctly flagged baseline client remained flagged.

### 5.1.4 Kappa statistic

Cohen's kappa equals the difference between observed and expected agreement divided by the agreement available beyond chance. The expected value comes from the model's predicted margins and the actual class margins. For the selected forest, holdout kappa is 0.397. Table 11 gives kappa alongside the counts used to interpret it. A model that rarely predicts default can achieve substantial accuracy through the large non-default margin. Kappa addresses that aspect of agreement, while default F1 directly measures positive decisions.

### 5.1.5 ROC and PR

<a id="figure-8"></a>

![ROC curves for the four canonical model variants on the holdout.](figures/report-paper-paper-roc-curves.png)

*Figure 8. ROC curves for the four canonical model variants on the holdout.*

<a id="figure-9"></a>

![Precision-recall curves with the default prevalence as a reference.](figures/report-paper-paper-pr-curves.png)

*Figure 9. Precision-recall curves with the default prevalence as a reference.*

The selected forest achieves holdout ROC AUC 0.777 and PR AUC 0.550. ROC AUC describes pairwise ranking across classes. PR AUC emphasizes how many true defaults remain among clients above a changing threshold. The no-skill precision reference is approximately 22.1%. The baseline forest achieves PR AUC 0.558 despite identifying fewer defaults at its recorded decision point. A curve describes performance over many thresholds, whereas a confusion matrix describes one decision rule.

The figures show the canonical representative within each algorithm family. Table 9 includes the remaining variants. Reading a plotted curve as the baseline for every family would confuse the comparison. The forest curve corresponds to its cost-sensitive variant, the tree curve to its cost-sensitive variant, and the logistic curve to SMOTE. Naive Bayes contributes its baseline curve.

### 5.1.6 Feature importance

<a id="table-12"></a>

**Table 12. Leading predictors by mean holdout ROC AUC drop under permutation.**

|Feature | Mean AUC drop | SD of drop | Normalized share|
|--- | --- | --- | ---|
|Latest statement status (Sep) | 0.02352 | 0.00097 | 43.7%|
|Risk tier | 0.00669 | 0.00289 | 12.4%|
|Late months (of 6) | 0.00588 | 0.00121 | 10.9%|
|Longest delay | 0.00413 | 0.00136 | 7.7%|
|Credit limit | 0.00283 | 0.00103 | 5.2%|

Shuffling September status causes the largest mean loss of ranking performance. Its normalized importance share is 43.7%. That percentage is relative to other features in this ranking. The raw loss of 0.02352 measures the change on the AUC scale. The spread across repeated shuffles describes sensitivity to the permutation draw, not uncertainty from sampling another portfolio.

The tier, number of late months, and maximum delay all depend on the status history. Their high ranks are consistent with the descriptive differences across delay groups. Shuffling one while leaving the others intact can create combinations absent from real accounts. The ranking consequently describes model reliance under a particular perturbation. It cannot allocate independent causal effects to the components of the tier.

### 5.1.7 Runtime comparison

<a id="table-13"></a>

**Table 13. Recorded construction, cross-validation, and batch scoring time.**

|Variant | Build (ms) | CV (ms) | Holdout (ms) | Microseconds per record|
|--- | --- | --- | --- | ---|
|J48 baseline | 959 | 8,979 | 4 | 0.67|
|J48 SMOTE | 18,743 | 154,027 | 6 | 1.00|
|RandomForest baseline | 5,996 | 54,526 | 628 | 104.79|
|RandomForest SMOTE | 25,144 | 205,116 | 617 | 102.95|
|NaiveBayes baseline | 46 | 622 | 26 | 4.34|
|NaiveBayes SMOTE | 28,819 | 190,959 | 28 | 4.67|
|Logistic baseline | 540 | 5,456 | 5 | 0.83|
|Logistic SMOTE | 29,976 | 247,438 | 10 | 1.67|
|J48 cost-sensitive | 2,834 | 18,522 | 9 | 1.50|
|RandomForest cost-sensitive | 10,047 | 76,401 | 704 | 117.47|

<a id="figure-10"></a>

![Held-out F1 against build time, with point area indicating per-record prediction time.](figures/report-paper-paper-quality-runtime.png)

*Figure 10. Held-out F1 against build time, with point area indicating per-record prediction time.*

The selected forest takes 10,047 ms to build and 704 ms to score the entire holdout. Logistic SMOTE takes 29,976 ms to build and 10 ms to score that same batch. If frequent batch scoring dominates the workload, their similar test F1 makes that distinction relevant. If the model is retrained frequently, the ranking by build cost reverses. The training experiment supplies elapsed times but does not provide hardware-normalized throughput or monetary costs.

## 5.2 Clustering

### 5.2.1 Choosing the number of clusters

<a id="table-14"></a>

**Table 14. Cluster-count sweep with random initialization.**

|k | WCSS | Silhouette|
|--- | --- | ---|
|2 | 2,843.49 | 0.4682|
|3 | 2,385.17 | 0.2433|
|4 | 2,020.65 | 0.2594|
|5 | 1,846.03 | 0.2461|
|6 | 1,569.10 | 0.2616|
|7 | 1,388.01 | 0.2611|
|8 | 1,274.03 | 0.2576|

<a id="figure-11"></a>

![Within-cluster sum of squares across candidate cluster counts.](figures/mining-report-elbow-wcss.png)

*Figure 11. Within-cluster sum of squares across candidate cluster counts.*

<a id="figure-12"></a>

![Silhouette across candidate fits, with the selected count marked.](figures/mining-report-silhouette.png)

*Figure 12. Silhouette across candidate fits, with the selected count marked.*

Two groups give the highest sweep silhouette, 0.4682, but the larger group contains about 82% of clients. The four-group sweep has silhouette 0.2594. It permits a distinction between occasional and persistent delays and between two lower-default behaviors. The final K-means++ refit retained seed 7, WCSS 2,006.95, and silhouette 0.2509. Lower WCSS in the refit does not guarantee higher silhouette, since the criteria summarize different aspects of the geometry.

### 5.2.2 General observations

<a id="table-15"></a>

**Table 15. Persona sizes and observed next-month outcomes, ordered by population share.**

|Persona | Clients | Share | Defaults | Default rate|
|--- | --- | --- | --- | ---|
|Persistent delayers | 2,589 | 8.6% | 1,658 | 64.0%|
|Occasional delayers | 6,555 | 21.9% | 2,420 | 36.9%|
|Transactors | 9,031 | 30.1% | 1,125 | 12.5%|
|Revolvers, never late | 11,790 | 39.3% | 1,427 | 12.1%|

A persona share divides its size by 29,965. For persistent delayers, 2,589 divided by 29,965 gives 8.6%. Its default rate instead divides the 1,658 defaults in that group by 2,589. Its share of portfolio defaults uses 6,630 as the denominator. The difference between these measures explains how a relatively small persona can account for a substantial share of all defaults.

### 5.2.3 Cluster centroids and persona profiles

<a id="table-16"></a>

**Table 16. Original-unit feature means at the four persona centers.**

|Feature (credit limit in NT$) | Persistent delayers | Transactors | Occasional delayers | Revolvers, never late|
|--- | --- | --- | --- | ---|
|Utilization, Sep | 0.6022 | 0.0997 | 0.4616 | 0.6129|
|Average utilization | 0.6163 | 0.0934 | 0.4282 | 0.5043|
|Payment ratio | 0.0822 | 0.8771 | 0.2525 | 0.1616|
|Late months (of 6) | 5.1503 | 0.1018 | 1.6394 | 0.0000|
|Longest delay | 2.6261 | -0.5667 | 1.9211 | -0.0946|
|Bill trend | -0.0103 | 0.0133 | 0.0850 | 0.2124|
|Credit limit | 91,560 | 291,642 | 119,759 | 115,480|
|Age | 35.1924 | 38.8409 | 34.5184 | 33.5237|

Persistent delayers average more than five late months. Occasional delayers show a less persistent history, yet their typical worst delay approaches two months. Transactors combine low average utilization, a relatively high payment ratio, and a larger mean credit line. Revolvers with no late months carry appreciable utilization but have the lowest observed default rate. A high revolving balance and repeated lateness therefore describe different patterns within this cohort.

The maximum-delay row averages the signed feature used in fitting. The personas dashboard also presents a human-readable longest delay with negative codes counted as zero before averaging. A negative centroid entry in Table 16 means that paid-full or unused states affected the average. It does not indicate that the typical client was a negative number of months late.

### 5.2.4 Cluster visualization (PCA)

The first component explains 37.6% of total feature variance and the second explains 20.4%. Together they explain 58.1% before rounding the individual shares. The artifact also reports shares relative to just the two exported components. Those shares sum to the full displayed plane by construction. Only the total-space measure answers how much of the original feature variation the plot preserves.

<a id="figure-13"></a>

![Dashboard persona view with cluster evidence and the PCA display.](images/dashboard-clusters.png)

*Figure 13. Dashboard persona view with cluster evidence and the PCA display.*

The point file covers all 29,965 cleaned clients. A viewer can follow a point's cluster identifier back to a persona and its centroid. Apparent overlap in the display is consistent with a moderate final silhouette. Clients can still differ along axes omitted from the plot. The projection supplies a visual interpretation of assignments already made in the larger space.

## 5.3 Rules, anomalies, sequences

### 5.3.1 Association rules

The artifact contains 58 rules across 20 families, comprising 37 default and 21 non-default rules. Table 17 shows the condition that defines each family and the statistics of its base rule when present. The family count includes qualifying modifiers. The default family for exactly one late month contains qualifying combinations but lacks a standalone base rule. A dash in its base columns records that structural absence.

<a id="table-17"></a>

**Table 17. Apriori families, rule counts, and standalone base statistics.**

|Default | Family condition | Rules | Base support | Base confidence | Base lift|
|--- | --- | --- | --- | --- | ---|
|Yes | Latest statement status (Sep), 3 or more months late | 1 | 1.1% | 71.9% | 3.25|
|Yes | Latest statement status (Sep), 2 months late | 6 | 6.2% | 69.1% | 3.12|
|Yes | Longest delay, 3 or more months | 2 | 2.5% | 62.8% | 2.84|
|Yes | Late months (of 6), 3 or more | 4 | 7.5% | 60.0% | 2.71|
|Yes | Longest delay, 2 months | 7 | 10.4% | 43.6% | 1.97|
|Yes | Late months (of 6), 2 | 5 | 2.5% | 38.8% | 1.75|
|Yes | Average utilization, at or below 0% | 1 | 1.2% | 34.9% | 1.58|
|Yes | Latest statement status (Sep), 1 month late | 5 | 4.2% | 34.0% | 1.54|
|Yes | Credit limit, NT$ 50,000 or less | 1 | 8.1% | 31.8% | 1.44|
|Yes | Late months (of 6), 1 | 5 | - | - | -|
|No | Longest delay, no recorded lateness | 3 | 58.7% | 88.3% | 1.13|
|No | Latest statement status (Sep), revolving | 6 | 42.9% | 87.2% | 1.12|
|No | Average utilization, 0-25% | 1 | 37.0% | 83.4% | 1.07|
|No | Credit limit, NT$ 140,001 to NT$ 240,000 | 1 | 21.0% | 82.6% | 1.06|
|No | Credit limit, above NT$ 240,000 | 1 | 20.3% | 86.0% | 1.10|
|No | Payment ratio, 10-50% | 1 | 16.4% | 82.3% | 1.06|
|No | Latest statement status (Sep), paid in full | 2 | 15.8% | 83.2% | 1.07|
|No | Payment ratio, 50-100% | 1 | 13.6% | 85.4% | 1.10|
|No | Payment ratio, at least 100% | 1 | 10.0% | 84.2% | 1.08|
|No | Latest statement status (Sep), no card use | 4 | 8.0% | 86.8% | 1.11|

The default rule for at least three months of current delay covers 463 clients, of whom 333 defaulted. Its confidence is 71.9%. A different rule combines a two-month current delay with age 40-49. It covers 563 clients, including 415 defaults, with lift 3.33. Adding a condition identifies a narrower observation. It neither establishes an age effect nor supplies a basis for age-specific treatment.

For non-default, the base condition of no positive maximum delay covers 19,918 clients, including 17,585 non-default clients. Adding average utilization in the 25-50% band raises confidence by 3.4 percentage points while narrowing coverage to 3,108 clients. The modifier therefore changes the denominator as well as the rate. Families keep related rules together and discourage interpreting overlapping rules as separate votes about a client.

### 5.3.2 Anomalies

The marginal screen flags 16,855 clients. The centroid screen records 3,052 mild outliers and 995 strong outliers. Their distance thresholds are 0.3438 and 0.4531, respectively. The intersection of the strong and marginal screens contains 749 clients, or 2.5% of the cohort. The saved distance distribution has mean 0.2346 and standard deviation 0.1092. The threshold fields preserve the values calculated before display rounding.

A reviewer can sort the intersection by distance, then inspect the underlying source amounts and the nearest persona. A large distance in a lower-default persona can still deserve data inspection. Conversely, a typical persistent delayer can be near its own center despite elevated group default. Distance and risk therefore require separate columns and separate interpretations.

### 5.3.3 Sequence patterns

At minimum within-group support 0.10, GSP finds 1,105 patterns in the default group and 822 in the non-default group. The combined artifact contains 1,247 distinct pattern entries. Table 18 follows the dashboard order and gives one representative pattern per story family. Support is the share of clients in each outcome group whose history matches that pattern. Each client counts once, even if the pattern repeats.

<a id="table-18"></a>

**Table 18. Repayment story families, representative patterns, and support by outcome.**

|More common among | Story family | Exact pattern in words | Default support | Non-default support | Times more common among defaulters|
|--- | --- | --- | --- | --- | ---|
|Defaulters | 2 months late in at least one statement | 2 months late | 58.1% | 19.1% | 3.0x|
|Defaulters | 2 months late with partial payments in at least one statement | 2 months late + partial payment | 47.5% | 13.4% | 3.6x|
|Defaulters | No payment in at least one statement | No payment | 46.7% | 18.7% | 2.5x|
|Defaulters | 2 months late with no payment over 2 statements | 2 months late, then no payment | 42.1% | 14.1% | 3.0x|
|Defaulters | 2 months late and carries a revolving balance over 2 statements | Revolving, then 2 months late | 35.2% | 11.7% | 3.0x|
|Non-defaulters | Carries a revolving balance with partial payments over 6 statements | Revolving x2, then partial payment, then revolving, then partial payment, then revolving | 16.5% | 38.9% | -|
|Non-defaulters | Carries a revolving balance over 6 statements | Revolving x6 | 15.5% | 37.7% | -|
|Non-defaulters | Payments that cover the bill in at least one statement | Bill covered | 26.3% | 40.9% | -|
|Non-defaulters | Partial payments over 5 statements | Partial payment x5 | 27.4% | 40.6% | -|
|Non-defaulters | Pays in full in at least one statement | Paid in full | 26.2% | 36.4% | -|

How items are coded, from April through September:

- Statement status: `NO_USE` - no card use, `PAID_FULL` - paid in full, `REVOLVING` - revolving.
- Late status: `LATE_1` - 1 month late, `LATE_2` - 2 months late, `LATE_3PLUS` - 3+ months late.
- Payment against the preceding bill: `NONE` - no payment, `PARTIAL` - partial payment, `COVERED` - payment covers the bill, `NO_BALANCE` - nothing due. April has no payment item because the March bill is unavailable.
- A plus sign joins events in the same statement. "Then" marks a later statement and allows gaps. A multiplier after a step gives the number of repetitions.

<a id="figure-14"></a>

![Support in each outcome group for the highest-ranked default-associated sequences.](figures/report-paper-paper-sequence-support.png)

*Figure 14. Support in each outcome group for the highest-ranked default-associated sequences.*

2 months late in at least one statement: 58.1% of defaulters vs 19.1% of non-defaulters (3.0x). For the story that pairs a two-month delay with a partial payment, both events occur on the same statement. The story that pairs a two-month delay with a later missed payment depends on their order. Among non-defaulters, the representative patterns include both repeated revolving balances and bills paid in full.

### 5.3.4 Sequence feature experiment

<a id="table-19"></a>

**Table 19. Baseline classifiers with and without fold-local sequence indicators.**

|Algorithm | Features | CV F1 | Test F1 | Test ROC AUC | Test PR AUC|
|--- | --- | --- | --- | --- | ---|
|Decision tree (J48) | Baseline predictors | 0.432 | 0.442 | 0.641 | 0.387|
|Decision tree (J48) | Baseline predictors and sequence indicators | 0.430 | 0.434 | 0.623 | 0.375|
|Random forest | Baseline predictors | 0.475 | 0.483 | 0.775 | 0.558|
|Random forest | Baseline predictors and sequence indicators | 0.475 | 0.500 | 0.776 | 0.557|

The forest's holdout F1 rises from 0.483 to 0.500 with sequence indicators, but its validation F1 remains 0.475 at displayed precision. The tree loses holdout F1, from 0.442 to 0.434. Pattern selection itself takes 96,299 ms in the recorded experiment. The evidence supports keeping the sequences for interpretation. It gives limited support for introducing them into the selected production-style prediction path, which uses a different forest variant.

## 5.4 Key insights and recommendations

The ten findings below follow the insight catalogue. The recommendations describe how a reviewer can inspect the observed evidence. The study did not test the effect of acting on any recommendation.

1. **Latest statement delay.** Among 3,129 clients at least two months late in September, 69.5% defaulted, against 22.1% overall. Review the latest status and its preceding history before drawing an individual conclusion.
2. **Utilization at both extremes.** Default reached 34.9% at nonpositive average utilization and 34.2% above full utilization. The lowest positive band had a 16.6% rate. Examine inactive or credit-balance histories separately from over-limit borrowing.
3. **Persistence of delay.** Default rose from 11.7% with no late months to 70.3% with six. Among the 3,743 clients late in at least three months, 60.0% defaulted. Count affected statements alongside the worst recorded delay.
4. **Concentration in delaying personas.** Persistent and occasional delayers represent 30.5% of clients and 61.5% of defaults. Examine persistent delays first when reviewing persona evidence. Then use the account history to assess the meaning of membership.
5. **Credit limit.** Default rates across successively higher credit-limit quartiles were 31.8%, 24.7%, 17.4%, and 14.0%. The lowest group contains 7,673 clients. Compare repayment within the context of the limit. These counts do not estimate the effect of raising it.
6. **Latest payment.** Default ranged from 31.7% in the lowest payment quartile to 13.8% in the highest. The lowest group contains 7,805 clients. Review the preceding bill and earlier payment amounts before interpreting a small September payment as persistent behavior.
7. **Aggregate payment coverage.** Default fell across payment-ratio quartiles from 29.2% to 26.2%, 17.9%, and 15.3%. The lowest and highest groups contain 7,493 and 7,491 clients. Compare this whole-window ratio with the number of late statements.
8. **Age.** The 30-39 group contains 11,226 clients and has a 20.3% default rate. The group aged at least 60 contains 339 clients and has a 28.3% rate. Inspect group sizes and uncertainty when using these bands for fairness review.
9. **Recorded demographics.** Education-group rates range from 7.1% for Other to 25.2% for high school. The range spans 18.1 percentage points. Married and single clients have rates of 23.5% and 20.9%. Examine group-specific model errors before interpreting these unadjusted comparisons.
10. **Engineered tier.** Default rates were 10.9% for Low, 15.7% for Medium, and 45.2% for High. The High tier contains 8,713 clients. Trace the assignment to worst delay, delay frequency, and average utilization when explaining it.

## 5.5 System demonstration

The EDA screen displays the distribution of a selected variable and summaries by outcome. A reviewer can see where many accounts occur and compare the scales of the two classes. Moving to the customer page changes the unit from an aggregate bin to an account. The visible page offers examples from the portfolio. The complete population count remains the denominator for portfolio claims.

<a id="figure-15"></a>

![Exploratory dashboard showing a credit-limit distribution split by outcome.](images/dashboard-eda.png)

*Figure 15. Exploratory dashboard showing a credit-limit distribution split by outcome.*

<a id="figure-16"></a>

![Customer index with account attributes, persona labels, and pagination.](images/dashboard-customers.png)

*Figure 16. Customer index with account attributes, persona labels, and pagination.*

The rule view presents the base condition and available combinations. The sequence view instead places events in billing order and contrasts the two outcome groups. Reading them side by side illustrates the difference between the probability of an outcome under a condition and the prevalence of a history among clients with that outcome.

<a id="figure-17"></a>

![Rules dashboard comparing conditions and their refinements.](images/dashboard-rules.png)

*Figure 17. Rules dashboard comparing conditions and their refinements.*

<a id="figure-18"></a>

![Sequences dashboard comparing pattern support across outcome groups.](images/dashboard-sequences.png)

*Figure 18. Sequences dashboard comparing pattern support across outcome groups.*

The insights page connects a reported rate to comparison groups and a proposed review action. The prediction form accepts an individual history. Its captured initial state illustrates the inputs a user supplies before requesting a score. It does not document a completed inference or its latency.

<a id="figure-19"></a>

![Insights dashboard with observed group rates and their portfolio reference.](images/dashboard-insights.png)

*Figure 19. Insights dashboard with observed group rates and their portfolio reference.*

<a id="figure-20"></a>

![Prediction form showing account attributes and monthly input fields.](images/dashboard-predict.png)

*Figure 20. Prediction form showing account attributes and monthly input fields.*

## 5.6 Discussion

Timing emerges in several analyses, but each method measures it differently. September status leads the permutation ranking. Repeated delays define the highest-default persona. Partial repayment followed by a two-month delay distinguishes the sequence groups. All three results draw on the same statement history. Their agreement helps explain what the classifier sees. Counting them as independent replications would overstate the evidence.

The distinction matters for model development. A feature can describe a persuasive pattern yet add little beyond existing predictors. The sequence experiment demonstrates this directly. Conversely, a difference in ranking performance need not imply better workload at a specific decision threshold. The baseline and cost-sensitive forests illustrate that point. Choosing a future operating threshold requires estimates of review capacity, expected recovery, and the consequences of false alerts.

## 5.7 Limitations

The dataset follows a single historical cohort for one labeled outcome after a short observation window. Random holdout estimates same-cohort performance. It cannot measure temporal drift, cross-lender transfer, or the impact of a change in collections practice. The records provide no randomized intervention, account-level loss, or counterfactual outcome under another credit limit.

The descriptive analyses use the full cleaned population. Searching many conditions can produce apparently strong subgroups, particularly near the support threshold. Correlated features limit attribution. Anomaly counts lack external adjudication, and the cluster choice involves judgment. The classification comparison supplies one holdout rather than a distribution across independent cohorts. The study also lacks a calibrated probability assessment and a subgroup error audit. These gaps constrain individual decisions even where group-level patterns are clear.

# 6 Conclusion and future work

## 6.1 Conclusion

CreditMiner links six observed statements to a reproducible next-month classification experiment. The cost-sensitive forest achieved default F1 0.533 and ROC AUC 0.777 on the held-out clients. The observed errors qualify that result. The model missed 601 defaults and flagged 668 clients who repaid. These counts give a more concrete account of its operating point than the ranking statistic alone.

The descriptive analysis explains why a single utilization or balance threshold cannot capture all risk. Revolvers with no late months differ from persistent delayers even when both groups carry balances. The latest delay, its persistence, and the relation between payments and bills provide complementary views of that difference. The strongest contribution of the sequence analysis is the ability to express order. Its incremental classification benefit depends on the learner and validation partition.

## 6.2 Future work

The next evaluation requires later labeled billing periods. Freeze the schema, model, and decision rule before scoring each period. Then compare default recall, precision, ranking, calibration, and review volume against the saved baseline. Record prevalence alongside those measures so a population shift remains distinguishable from a change in model behavior.

A separate study could compare observed error rates across demographic groups at the same operating threshold. It would need adequate group support and uncertainty estimates. For clustering, repeated resampling could measure assignment stability and test whether the four persona descriptions persist. For sequence features, repeat the fold-local experiment with the selected cost-sensitive learner. Account for selection time as well as scoring time.

Finally, any proposal to contact a group of clients requires a prospective evaluation with a defined comparison and outcome. An intervention could change both repayment and the labels later used for training. Recording eligibility, decisions, and observed outcomes would allow a future study to distinguish prediction quality from the effect of the intervention itself.

# References

1. I-C. Yeh and C.-h. Lien, "The comparisons of data mining techniques for the predictive accuracy of probability of default of credit card clients," Expert Systems with Applications, vol. 36, no. 2, pp. 2473-2480, 2009.
2. UCI Machine Learning Repository, "Default of Credit Card Clients" (dataset 350), https://archive.ics.uci.edu/dataset/350/default+of+credit+card+clients, accessed 26 September 2026. Licence CC BY 4.0.
3. I. H. Witten, E. Frank, M. A. Hall, and C. J. Pal, Data Mining: Practical Machine Learning Tools and Techniques, 4th ed. Morgan Kaufmann, 2016.
4. E. Frank, M. A. Hall, and I. H. Witten, "The WEKA Workbench," online appendix for [3], 2016. Weka 3.8.6, University of Waikato.
5. J. R. Quinlan, C4.5: Programs for Machine Learning. Morgan Kaufmann, 1993.
6. L. Breiman, "Random forests," Machine Learning, vol. 45, no. 1, pp. 5-32, 2001.
7. N. V. Chawla, K. W. Bowyer, L. O. Hall, and W. P. Kegelmeyer, "SMOTE: Synthetic minority over-sampling technique," Journal of Artificial Intelligence Research, vol. 16, pp. 321-357, 2002.
8. R. Agrawal and R. Srikant, "Fast algorithms for mining association rules," in Proc. 20th VLDB, 1994, pp. 487-499.
9. R. Srikant and R. Agrawal, "Mining sequential patterns: Generalizations and performance improvements," in Proc. EDBT '96, Springer, 1996, pp. 3-17.
10. R. Kohavi, "A study of cross-validation and bootstrap for accuracy estimation and model selection," in Proc. IJCAI, 1995, pp. 1137-1143.
11. J. MacQueen, "Some methods for classification and analysis of multivariate observations," in Proc. 5th Berkeley Symposium on Mathematical Statistics and Probability, 1967, pp. 281-297.
12. S. Beer, "generalizedSequentialPatterns," Weka package version 1.0.1, 2012.

# Appendix A Run commands

Use the repository root as the initial working directory. These PowerShell commands reproduce the offline phase order with cached Maven dependencies. Each phase writes local outputs. Use a working copy when preserving the released measurements.

```powershell
Set-Location backend
mvn -o -q compile exec:java '-Dexec.mainClass=com.creditminer.pipeline.Phase1Report'
mvn -o -q compile exec:java '-Dexec.mainClass=com.creditminer.pipeline.Phase2Report'
mvn -o -q compile exec:java '-Dexec.mainClass=com.creditminer.pipeline.Phase3Report'
mvn -o -q compile exec:java '-Dexec.mainClass=com.creditminer.pipeline.Phase5Pipeline'
mvn -o -q compile exec:java '-Dexec.mainClass=com.creditminer.pipeline.Phase6Pipeline'
mvn -o -q compile exec:java '-Dexec.mainClass=com.creditminer.pipeline.Phase7Pipeline'
mvn -o -q compile exec:java '-Dexec.mainClass=com.creditminer.pipeline.InsightFactsReport'
mvn -o -q compile exec:java '-Dexec.mainClass=com.creditminer.pipeline.Phase10Pipeline'
mvn -B test
mvn -B package
java -jar target/creditminer-cli.jar --help
java -jar target/creditminer-cli.jar evaluate --model models/RANDOMFOREST_COST.model --test data/processed/test.arff --out data/processed/cli-evaluation.json
Set-Location ../web
corepack pnpm install --frozen-lockfile
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm build
corepack pnpm test:e2e
```

For a demonstration, run the following blocks from the repository root in separate terminals. The demo profile seeds an in-memory database. The development web command uses the demo API.

```powershell
Set-Location backend
$env:SPRING_PROFILES_ACTIVE = "demo"
$env:SERVER_PORT = "8091"
mvn spring-boot:run
```

```powershell
Set-Location web
$env:NEXT_PUBLIC_API_URL = "http://localhost:8091/api"
corepack pnpm dev --port 3000
```

The root launcher supports `run.bat --check` for a configuration check. The packaging entry point is `powershell -File scripts/build-submission.ps1` from the root. Its output belongs to the submission workflow after team review.

# Appendix B Model parameters

<a id="table-20"></a>

**Table 20. Recorded Weka option strings for the ten fitted variants.**

|Variant | Recorded options|
|--- | ---|
|J48 baseline | `-C 0.25 -M 2`|
|J48 SMOTE | `-F weka.filters.supervised.instance.SMOTE -C 0 -K 5 -P 100.0 -S 42 -S 42 -W weka.classifiers.trees.J48 -- -C 0.25 -M 2`|
|RandomForest baseline | `-P 100 -attribute-importance -I 100 -num-slots 1 -K 0 -M 1.0 -V 0.001 -S 42`|
|RandomForest SMOTE | `-F weka.filters.supervised.instance.SMOTE -C 0 -K 5 -P 100.0 -S 42 -S 42 -W weka.classifiers.trees.RandomForest -- -P 100 -attribute-importance -I 100 -num-slots 1 -K 0 -M 1.0 -V 0.001 -S -2114148108`|
|NaiveBayes baseline | `-F weka.filters.unsupervised.attribute.Standardize  -S 42 -W weka.classifiers.bayes.NaiveBayes`|
|NaiveBayes SMOTE | `-F weka.filters.MultiFilter -F "weka.filters.supervised.instance.SMOTE -C 0 -K 5 -P 100.0 -S 42" -F "weka.filters.unsupervised.attribute.Standardize " -S -2114148108 -S 42 -W weka.classifiers.bayes.NaiveBayes`|
|Logistic baseline | `-F weka.filters.MultiFilter -F "weka.filters.unsupervised.attribute.Standardize " -F "weka.filters.unsupervised.attribute.NominalToBinary -R first-last" -S -2114148108 -S 42 -W weka.classifiers.functions.Logistic -- -R 1.0E-8 -M -1 -num-decimal-places 4`|
|Logistic SMOTE | `-F weka.filters.MultiFilter -F "weka.filters.supervised.instance.SMOTE -C 0 -K 5 -P 100.0 -S 42" -F "weka.filters.unsupervised.attribute.Standardize " -F "weka.filters.unsupervised.attribute.NominalToBinary -R first-last" -S -2114148108 -S 42 -W weka.classifiers.functions.Logistic -- -R 1.0E-8 -M -1 -num-decimal-places 4`|
|J48 cost-sensitive | `-cost-matrix [0.0 1.0; 5.0 0.0] -S 42 -W weka.classifiers.trees.J48 -- -C 0.25 -M 2`|
|RandomForest cost-sensitive | `-cost-matrix [0.0 1.0; 5.0 0.0] -S 42 -W weka.classifiers.trees.RandomForest -- -P 100 -attribute-importance -I 100 -num-slots 1 -K 0 -M 1.0 -V 0.001 -S 42`|

Read nested options in order. A filter's seed can differ from the seed stored by its outer wrapper. The minus sign before an option introduces a Weka flag. The double dash separates wrapper and base-classifier options. The cost matrix orders actual and predicted classes as No and Yes.

# Appendix C Data sources

Paths below are repository-relative. P denotes `backend/data/processed/`, W denotes `web/.api-samples/`, R denotes `backend/src/main/resources/`, and D denotes `docs/report/`. A suffix after a field name selects its named variant, feature, or group. Counts are integers. Group percentages use one decimal place. Classification scores round the saved metrics to three decimals, with ties rounded up. Rates derived from counts use the original numerator and denominator. Figure files appear with their exact relative targets in the Markdown embeds.

<a id="table-21"></a>

**Table 21. Numerical evidence and figure provenance.**

|Measure or figure | File | Field or calculation|
|--- | --- | ---|
|Course, instructors, identifiers, team roles (Table 1) | `.handoff/report/draft.md` and Line's task packet | Cover and team rows. Final ID unprovided|
|Study year, months, source identifiers, bibliographic details | `web/src/components/report/ReferencesSection.tsx`, P `phase1_describe.json`, P `phase10_sequences.json` | REFERENCES, source, itemMapping.order|
|Table 2, raw labels, widths and demographic code counts | P `phase1_describe.json` | totalRows, totalColumns, columns, schemaTransformations including renamedColumns and source code counts|
|Raw and prepared populations, duplicates, signed entries and fences | P `phase2_report.json`, P `phase2_outliers.json` | totalRowsIn, totalRowsOut, duplicatesDropped, negativeBillTotal, outlierByColumn, outlierCount|
|Undocumented categories and missingness | W `mining-report.json` | methodology.preprocessing.unknownRewritten, numericMedianImputed, dataset.totalMissingValues|
|Distribution and September amounts | P `phase2_report.json` | outlierByColumn for LIMIT_BAL, BILL_AMT1 and PAY_AMT1, fields mean, q1, q3|
|Tables 3-4, base rates, majority accuracy | P `phase9_insight_facts.json`, W `insight-visuals.json` | overall, defaultByBucket.AVG_UTILIZATION, defaultByBucket.PAY_1 (pool codes at least 3 and divide summed defaults by summed count), first visual's bars. Majority = nonDefaults/rows|
|Tables 5-7, feature formulas, tiers and clipping | `docs/PIPELINE.md`, P `phase3_report.json`, W `mining-report.json` | Phase contracts, derivedFeatures, riskTierRule, clipping, methodology.featureEngineering.derivedFeatures[].formula|
|Split sizes, folds, oversampling and selection | P `phase5_evaluation.json`, `web/src/components/report/EvaluationSection.tsx` | split including classDistributionTrain/Test and smoteTrainRows, bestVariant.selectionRule|
|Stack, routes, CLI, tests, packaging (Table 8 and Appendix A) | `README.md`, `Architecture.md`, `docs/API.md`, `docs/PIPELINE.md`, `scripts/build-submission.ps1` | Prerequisites, build, endpoint summary, request limits, phase commands, builder parameters and render/archive calls|
|Table 9, main model metrics | P `phase5_comparison.csv` | algo, variant, cv_f1_default, test_accuracy, test_precision_default, test_recall_default, test_f1_default, test_roc_auc, test_pr_auc|
|Tables 10-11, queue volume and differences | P `phase5_evaluation.json` | variants[].test.perClass, confusionMatrix.matrix, kappa. Queue = TP + FP. Compare TP and FP against baseline forest|
|Curves and precision reference | P `phase5_evaluation.json` | variants[].isCanonical, rocCurve, prCurve, split.classDistributionTest.Yes/testRows|
|Table 12, permutation protocol | P `phase5_feature_importance.json` | method, aucDropStdDefinition, ranking[].name, aucDrop, aucDropStd, importance|
|Tables 13 and 20, elapsed times and settings | P `phase5_evaluation.json` | variants[].buildTimeMs, cvTimeMs, testPredictTimeMs, predictMicrosPerRecord, hyperparameters.options|
|Table 14, seeds and final refit | P `phase6_elbow.json` | scores[].k/wcss/silhouette, chosenReason, restartSeeds, chosenSeed, chosenWcss, finalSilhouette|
|Tables 15-16, persona names, shares, counts, means | P `phase6_clusters.json`, P `phase9_insight_facts.json`, W `clusters.json` | size/overall.rows, centroid, byCluster[].defaults/defaultRate, personaFacts, longestDelayMonths|
|PCA points and variance | P `phase6_pca_2d.json` | totalRows, points, meta.explainedVarianceOfTotal, sum of retained shares|
|Table 17, thresholds, totals and modifiers | W `mining-report.json`, W `rules-families-default.json`, W `rules-families-nondefault.json` | methodology.associationRules, rules.totalRules/defaultRules/nonDefaultRules/topRules, families[].familyId/memberCount/baseRule/modifiers|
|Anomaly counts, cutoffs, and rate | P `phase6_anomalies.json` | phase2OutlierCount, clusterMildOutlierCount, clusterStrongOutlierCount, combinedAnomalyCount/Pct, clusterDistanceMu/Sigma, mildThreshold, strongThreshold|
|Tables 18-19, GSP results and selection time | P `phase10_sequences.json`, W `sequences.json` | itemMapping, groups, minSupport, count(patterns), stories.defaultStories and stories.nonDefaultStories (familyStory, displayText, supportDefault, supportNonDefault, groupPrevalenceRatio), featureExperiment.k/results/patternSelection.selectionTimeMs|
|All ten insights and their recommendations | P `phase9_insight_facts.json`, W `facts.json`, W/R `insights.json`, W/R `insight-visuals.json`, W `overview.json` | overall, repaymentFacts, personaFacts, byCluster, defaultByBucket by named feature. Match priority, headline.factId, facts[].factId/value/n/source, bars and riskTierBreakdown|
|Figure files and original chart captions | D `figures/manifest.json` | Match embedded basename to file. route, captionId and caption identify each chart. Source fields by figure follow below|
|Dashboard captures | D `images/dashboard-*.png` | Byte-identical Wave 8 screenshots. The verification record gives their original paths|

Figures 1-3 use the class breakdown, September status groups, and undocumented code counts. Figures 4-5 show the overview and processing-stage screens. Figures 6-10 use the variant comparisons, selected error matrix, canonical curves, and timing fields. Figures 11-12 use the cluster sweep scores. Figure 13 shows the persona dashboard. Figure 14 uses topDefaultPatterns. Figures 15-20 reproduce the EDA, customer, rule, sequence, insight, and prediction screens in that order.
