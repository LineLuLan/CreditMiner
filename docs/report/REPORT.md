# Cover

Vietnam National University Ho Chi Minh City  
International University  
School of Computer Science and Engineering

**CreditMiner: Predicting next-month credit card default from six statements**

Data Mining Project Report

Course: IT160IU - Data Mining

Semester: Fall 2026

Data Mining | IT160IU  
Instructors: Dr. Nguyễn Thị Thanh Sang and MSc. Nguyễn Quang Phú.

<a id="table-1"></a>

**Table 1. Project team.**

|Student | Student ID | Contribution | Role|
|--- | --- | --- | ---|
|Trần Nam Anh | ITDSIU23030 | 100% | Leader|
|Nguyễn Đức Hải | ITDSIU23006 | 100% | Member|
|Đăng Minh Phát | ITDSIU23017 | 100% | Member|
|Tăng Nghiệp Tuấn | ITCSIU23044 | 65% | Member|
|Đào Hữu Hoài | ITCSIU23054 | 100% | Member|

Contribution records the share of each member's assigned work that was delivered, as agreed by the whole team and confirmed by the leader. 100% means the member completed every task assigned to them within the project schedule; 65% means that part of the assigned tasks was delivered. The percentages describe each member's delivery against their own assignment, not a share of the whole project, so they do not add up to 100%.

# Abstract

CreditMiner examines whether six monthly statements distinguish Taiwanese credit card clients who default in the following month. The study connects prediction with descriptive evidence about how clients use credit and repay balances. Cleaning removed 35 duplicate records and retained 29,965 clients. Of these, 22.1% defaulted. The team compared ten Weka classifier variants using stratified cross-validation and reserved 5,993 clients for evaluation. A cost-sensitive random forest ranked first on cross-validation F1 for default. Its holdout F1 was 0.533 and its ROC AUC was 0.777. Latest statement status supplied the strongest permutation signal. Among clients at least two months late on that statement, 69.5% defaulted. Four K-means personas distinguished persistent and occasional delays from two groups with relatively few defaults. Apriori produced 58 rules across 20 families. Ordered repayment patterns added an account of timing, although sequence indicators did not consistently improve classification. A Spring Boot API and a web dashboard expose the saved evidence and the fitted classifier. The evaluation supports comparison within this historical cohort. It leaves open how scores would transfer to later billing periods or how an intervention would change repayment.

# Table of contents

- [Cover](#cover)
- [Abstract](#abstract)
- [Table of contents](#table-of-contents)
- [List of figures](#list-of-figures)
- [List of tables](#list-of-tables)
- [1 Introduction](#1-introduction)
  - [1.1 Background and problem domain](#11-background-and-problem-domain)
  - [1.2 Problem statement](#12-problem-statement)
  - [1.3 Data mining concepts and related work](#13-data-mining-concepts-and-related-work)
  - [1.4 Objective](#14-objective)
  - [1.5 Dataset Used](#15-dataset-used)
  - [1.6 Methodologies employed](#16-methodologies-employed)
  - [1.7 Scope and assumptions](#17-scope-and-assumptions)
  - [1.8 Requirements](#18-requirements)
  - [1.9 Problem formalization](#19-problem-formalization)
  - [1.10 Report organization](#110-report-organization)
- [2 Data Pre-Processing](#2-data-pre-processing)
  - [2.1 Raw Data Overview](#21-raw-data-overview)
  - [2.2 Data Cleaning Process](#22-data-cleaning-process)
  - [2.3 Data Transformation](#23-data-transformation)
  - [2.4 Output: Final Cleaned Dataset](#24-output-final-cleaned-dataset)
- [3 Classification/Prediction Algorithm](#3-classificationprediction-algorithm)
  - [3.1 Model Selection](#31-model-selection)
  - [3.2 Implementation Process](#32-implementation-process)
  - [3.3 Results](#33-results)
- [4 Improvement of Results](#4-improvement-of-results)
  - [4.1 Methodology](#41-methodology)
  - [4.2 Comparison of Results](#42-comparison-of-results)
- [5 Model Evaluation](#5-model-evaluation)
  - [5.1 Performance Metrics](#51-performance-metrics)
  - [5.2 Analysis of Results](#52-analysis-of-results)
- [6 Conclusions](#6-conclusions)
  - [6.1 Key findings and objectives](#61-key-findings-and-objectives)
  - [6.2 Lessons learned](#62-lessons-learned)
  - [6.3 Future work](#63-future-work)
- [7 References](#7-references)
- [Appendix A Run commands](#appendix-a-run-commands)
- [Appendix B Model parameters](#appendix-b-model-parameters)
- [Appendix C Data sources](#appendix-c-data-sources)
- [Appendix D Reproducing the models in the Weka Explorer](#appendix-d-reproducing-the-models-in-the-weka-explorer)
- [Appendix E Code snippets](#appendix-e-code-snippets)
- [Submission Checklist](#submission-checklist)

# List of figures

1. [Methodology as CRISP-DM activities mapped to the numbered pipeline phases and their artifacts.](#figure-1)
2. [Default class balance in the cleaned portfolio.](#figure-2)
3. [Observed default by latest statement status. The dashed line marks the portfolio rate.](#figure-3)
4. [Undocumented categorical values rewritten during preparation.](#figure-4)
5. [Data preparation flow from the source CSV to the enriched relation and its task-specific derivatives.](#figure-5)
6. [Classification experimental design: variants, cross-validated selection and the held-out evaluation.](#figure-6)
7. [Weka components used by CreditMiner, grouped by Explorer tab, with the project class that calls each.](#figure-7)
8. [System architecture: offline mining, artifact store, Spring Boot API and the Next.js dashboard.](#figure-8)
9. [Relational data model used by the demo and production profiles.](#figure-9)
10. [Dashboard overview with portfolio totals and repayment evidence.](#figure-10)
11. [Dashboard pipeline view linking processing stages to their outputs.](#figure-11)
12. [Exploratory dashboard showing a credit-limit distribution split by outcome.](#figure-12)
13. [Customer index with account attributes, persona labels, and pagination.](#figure-13)
14. [Rules dashboard comparing conditions and their refinements.](#figure-14)
15. [Sequences dashboard comparing pattern support across outcome groups.](#figure-15)
16. [Insights dashboard with observed group rates and their portfolio reference.](#figure-16)
17. [Prediction form showing account attributes and monthly input fields.](#figure-17)
18. [Clustering and anomaly detection flow with the two conditions that produce the published anomaly set.](#figure-18)
19. [Sequence construction from monthly statements and the GSP mining path that follows it.](#figure-19)
20. [Held-out default F1 and PR AUC for the ten classifier variants.](#figure-20)
21. [Within-cluster sum of squares across candidate cluster counts.](#figure-21)
22. [Silhouette across candidate fits, with the selected count marked.](#figure-22)
23. [Dashboard persona view with cluster evidence and the PCA display.](#figure-23)
24. [Support in each outcome group for the highest-ranked default-associated sequences.](#figure-24)
25. [Selected random forest confusion matrix on the held-out clients.](#figure-25)
26. [ROC curves for the four canonical model variants on the holdout.](#figure-26)
27. [Precision-recall curves with the default prevalence as a reference.](#figure-27)
28. [Held-out F1 against build time, with point area indicating per-record prediction time.](#figure-28)

# List of tables

1. [Project team.](#table-1)
2. [CRISP-DM activities and corresponding pipeline work.](#table-2)
3. [Analytical columns in the normalized source schema.](#table-3)
4. [Observed default by September repayment status.](#table-4)
5. [Six-month average utilization and next-month default.](#table-5)
6. [Engineered features and their definitions.](#table-6)
7. [Final cleaned dataset by stage.](#table-7)
8. [Offline phase inputs and principal outputs.](#table-8)
9. [HTTP endpoints listed in the API specification.](#table-9)
10. [Initial results of the four baseline classifiers on the holdout.](#table-10)
11. [Validation and holdout comparison for all classifier variants.](#table-11)
12. [Holdout performance by class for the selected forest.](#table-12)
13. [Cluster-count sweep with random initialization.](#table-13)
14. [Persona sizes and observed next-month outcomes, ordered by population share.](#table-14)
15. [Original-unit feature means at the four persona centers.](#table-15)
16. [Apriori families, rule counts, and standalone base statistics.](#table-16)
17. [Repayment story families, representative patterns, and support by outcome.](#table-17)
18. [Baseline classifiers with and without fold-local sequence indicators.](#table-18)
19. [Ten-fold cross-validation metrics and recorded runtimes for all classifier variants.](#table-19)
20. [Holdout error counts for all variants.](#table-20)
21. [Leading predictors by mean holdout ROC AUC drop under permutation.](#table-21)
22. [Recorded construction, cross-validation, and batch scoring time.](#table-22)
23. [Recorded Weka option strings for the ten fitted variants.](#table-23)
24. [Numerical evidence and figure provenance.](#table-24)
25. [Assignment submission checklist.](#table-25)

# 1 Introduction

## 1.1 Background and problem domain

A credit limit sets the amount a client can borrow. A statement records how much the client owes at a particular point in the billing cycle. A payment records an action. These quantities describe different parts of the credit relationship. A large statement balance can accompany regular payments. A smaller balance can accompany repeated delays. Assessing repayment requires placing the amount in the context of the limit, earlier statements, and the client's payment status.

The UCI Default of Credit Card Clients dataset supplies this context in a short panel embedded in a client record [1, 2]. The outcome concerns the month after the observation window. A reviewer can therefore ask what information was available by the last statement. This distinction matters when reading a striking retrospective association. The observed outcomes identify past defaults. They also provide the labels against which the study evaluates predictions made from earlier information.

Default here means that the source records a failure to make the required payment in the outcome month [1, 2]. The account balance measures something else. Paying with a card creates a balance even for a client who settles each statement on time. An account can also carry a credit after a refund. The study therefore reads a balance together with the statement status and payments. This distinction matters most when a reviewer tries to explain why an account entered a queue. The balance indicates the amount recorded on the statement. The status provides evidence about the recent history of meeting obligations.

An issuer faces losses on both sides of a decision [13, 17, 37]. A missed default can leave an unpaid balance and reduce the opportunity to arrange repayment. A false alert can impose a review, delay access to credit, or damage a relationship with a client who would have paid. Losing a good customer has a different economic meaning from losing the outstanding balance. Neither loss equals a fixed amount for every account. The dataset records the later payment outcome. It gives no recovery schedule, contribution margin, or customer response with which to price those consequences. CreditMiner consequently treats their relative importance as an experimental choice.

## 1.2 Problem statement

A majority decision gives an apparently strong result on an imbalanced portfolio. In the cleaned data, 23,335 clients did not default and 6,630 did. A policy that always predicts repayment classifies 77.9% correctly and identifies none of the defaults. Overall accuracy alone gives little guidance about which clients a review queue would contain.

The primary problem asks which candidate model best balances detection and precision for the default class. A second problem concerns interpretation. A score orders clients but gives limited insight into whether recent lateness, persistent delay, or low payment coverage characterizes a group. CreditMiner examines each question at its appropriate level. It scores individuals, measures errors against individual outcomes, and describes financial behavior using group summaries. The available data record no intervention or subsequent response to an account review.

The 22.1% base rate sets the starting point for interpreting a positive prediction. A reviewer who draws accounts without using their histories encounters the portfolio mix on average. A targeted queue needs a higher concentration of defaults to improve on that selection. Concentration alone remains insufficient. A short list of severely delinquent accounts can have high precision while excluding most clients who eventually default. The report therefore reads the yield of a queue together with its coverage of the observed defaults [23, 24].

A false negative and a false positive also use different denominators. A missed client belongs to the group that actually defaulted. A false alert belongs to the group that actually repaid. Comparing their rates without reporting group sizes conceals how much work each error creates. CreditMiner asks how many missed defaults accompany each candidate's improvement in alert quality. The confusion matrix preserves the information needed to ask that question again if the issuer's priorities change. The fitted preference for capturing more defaults does not itself establish the value of additional reviews [17, 35].

## 1.3 Data mining concepts and related work

Classification estimates the next-month outcome from the statement history and account attributes. Clustering groups clients in a selected space of numeric measurements. Association mining searches defined account conditions with elevated outcome frequency. Anomaly detection locates records unusual under both marginal and multivariate criteria. Sequence mining compares ordered histories across outcome groups. Each task produces a distinct type of evidence. Only the classification and sequence-feature comparisons evaluate predictive performance on held-out clients.

Yeh and Lien framed the dataset around estimation of credit card default probability [1]. UCI distributes the associated records and documents their origin [2]. CreditMiner follows their next-month outcome definition. Its contribution concerns a reproducible comparison and an account of the supporting behavior. A comparison across studies would require the same preprocessing, partition, target class, and metric. A score from another partition cannot serve as a replication target on its own.

Witten and colleagues describe practical machine learning methods and evaluation [3]. The Weka workbench provides the common implementation used here [4]. J48 follows the decision-tree approach of C4.5 [5]. A tree partitions the predictor space with successive tests. Breiman's random forest combines randomized trees [6]. Comparing these models exposes a tradeoff between a single readable partition and an ensemble that can capture more interactions.

Chawla and colleagues introduced SMOTE to create additional minority-class training examples [7]. Cost-sensitive learning offers another response to unequal class frequencies [3, 4]. It assigns unequal penalties to different errors. The former changes the examples presented to the learner. The latter encodes a preference about mistakes. Both require evaluation on clients with the original outcome distribution. Kohavi's work on cross-validation motivates a separate model-selection stage [10].

MacQueen's clustering method groups observations around centers [11]. Apriori finds frequent item combinations that support association rules [8]. GSP extends pattern mining to ordered itemsets [9], with a Weka package documented by Beer [12]. These methods answer different questions about the same statements. A cluster describes proximity across several measurements. A rule describes an outcome within a defined condition. A sequence describes the order of events among clients with a given outcome.

Knowledge discovery supplies a framework for relating those measurements. Fayyad and colleagues distinguish mining a pattern from discovering knowledge that an investigator can interpret [48]. Selecting observations, cleaning them, and evaluating the result all affect the claim that survives. CRISP-DM makes the business question explicit and allows an evaluation to send an analyst back to preparation [25, 49]. Here the meaning of a negative bill is a case in point. A preprocessing choice that treats every negative amount as an error changes the subsequent account of utilization. A successful fit on that altered representation would leave the original business question unresolved.

The credit-scoring literature distinguishes the purpose of a score from the algorithm that produces it. Hand and Henley review methods for consumer credit classification and the problems presented by the available samples [13]. Thomas distinguishes scoring an applicant from forecasting behavior during an established credit relationship [37]. CreditMiner observes statement balances and payments arising after a line of credit exists. An applicant with no statement history cannot supply these measurements. Khandani and colleagues illustrate the use of account information for credit-risk modeling [39]. In the present study a score describes an outcome over the stated horizon. The data offer no direct estimate of profitability over the customer's lifetime.

Benchmark studies give a reason to compare learners under common conditions. Baesens and colleagues compare classifier families on credit data [38]. Lessmann and colleagues revisit the benchmark as methods and evaluation practice develop [14]. Their work motivates testing a strong ensemble alongside simpler alternatives. It also cautions against assigning a universal rank to an algorithm from a single sample. A comparison needs an agreed target, identical opportunities to learn, and a measure relevant to the decision. Here the fixed partition lets the reader attribute a change in queue composition to a different fitted candidate without an accompanying change in test clients.

Yeh and Lien address the difficulty of evaluating an individual probability when the observation is a binary outcome [1]. They sort clients by predicted risk and smooth observed outcomes across neighboring ranks. Their study reports classification errors and examines agreement with smoothed probabilities using regression and its coefficient of determination. The UCI release provides both the predictor definitions and the next-month outcome [2]. A shared source makes the two studies comparable in subject and horizon. A regression fit to a smoothed response still answers a different question from the fraction of actual defaults detected at a classifier's decision point.

Shannon's entropy measures uncertainty in a distribution [32]. Quinlan applies information-based criteria to decision-tree induction and addresses the tendency of partitions to fit small training groups [5]. A repayment status separating many defaults from many ordinary accounts can earn an informative split. The same attribute need not help at every later node. Bagging averages predictors trained on resampled observations [33]. A random forest also varies which predictors can compete at each split [6]. This matters when several months convey similar information. Strobl and colleagues show why the interpretation of variable importance depends on how a forest and its importance measure are constructed [34].

Probabilistic learners offer different accounts of the same evidence. John and Langley examine the estimation of continuous distributions within a Bayesian classifier [15]. Treating class-conditional distributions separately allows a high payment to have different likelihoods in the two classes. Multiplying likelihoods assumes a degree of independence that adjacent bills rarely suggest. Ridge logistic regression instead regularizes coefficients in a joint model for the log odds [16]. Closely related repayment summaries can support prediction even when the data give little reason to interpret a single fitted coefficient in isolation [31]. Their differing assumptions make both learners informative comparators for the trees.

Research on imbalanced data distinguishes the rarity of a label from the cost of missing it [35, 36]. SMOTE changes the minority training distribution through interpolation between neighbors [7]. A cost-sensitive learner uses a loss matrix to change the relative influence of mistakes [17]. Domingos proposes MetaCost as a general strategy for adapting classifiers [18]. That work illustrates the range of available adaptations. The wrapper used here implements training-instance reweighting. Applying the same validation protocol to oversampling and reweighting exposes whether either choice helps with this particular positive class. It also preserves the ordinary account distribution for measuring false alerts.

Cluster analysis asks which accounts resemble one another before looking at their outcomes. MacQueen and Lloyd describe centroid-based partitions under squared distance [11, 40]. Arthur and Vassilvitskii study deliberate spacing of initial centers [19]. Thorndike's treatment of group formation and Rousseeuw's silhouette address the choice and interpretation of a partition [20, 41]. Jain places those criteria in a broader discussion of clustering assumptions [42]. A portfolio can contain coherent kinds of borrowing without a clear numerical optimum for the number of groups. Pearson's geometry of closest-fitting subspaces and Jolliffe's treatment of principal components explain how to display a projection while accounting for omitted variation [21, 43].

Association mining and sequential mining differ in what a match requires. Frequent itemsets support a search for implications across attributes [8, 45]. Brin and colleagues examine measures of dependence that qualify a rule whose consequent already occurs frequently [46]. A broad repayment rule therefore needs comparison with ordinary repayment prevalence. Sequential patterns add precedence between events [9, 47]. They can express delay followed by a missed payment even when the two events occupy different statements. The Weka extension supplies the underlying search [12]. Anomaly detection poses another question altogether. Chandola and colleagues relate unusualness to the representation and the definition of ordinary behavior [44]. Distance from a persona center provides one such definition.

Evaluation connects these strands without putting their outputs on an artificial common scale. Cross-validation estimates performance under repeated training and validation partitions [10]. Kappa adjusts agreement for the margins of a classification table [22]. ROC analysis asks whether scores order clients correctly across outcomes, while precision-recall analysis follows the positive labels recovered as the threshold changes [23, 24]. The Weka workbench places these facilities alongside the estimators and filters [3, 4, 27, 28]. The data-mining texts distinguish descriptive pattern discovery from prediction, and statistical learning theory highlights the cost of using evaluation data for selection [29, 30, 31].

Relative to Yeh and Lien [1], this study adds a traceable comparison at the account-review decision point. The reader can inspect the mistakes accompanying a selected model, locate the conditions describing a high-rate group, and read a repayment history in chronological order. It also tests whether descriptive sequence differences add information after the usual predictors enter a classifier. These deliverables extend the interpretation of the released accounts. They leave the original probability-smoothing experiment as a separate question.

## 1.4 Objective

- **Objective:** build a data mining framework incorporating a classification/prediction model and a sequence mining algorithm, applied to next-month credit card default.

The study seeks a reproducible account of next-month default, from source fields to test errors. Its first objective is to preserve the distinction between credit balances, inactivity, and late payment. Its second objective is to select a classifier by a published rule and examine both types of error. Its third objective is to identify patterns that a reader can check against actual counts.

The system also serves an educational purpose. A reader can start with a portfolio rate, locate a subgroup, and examine the definition of the displayed measure. The written report uses the same evidence files as the dashboard. The CLI exposes the processing stages without requiring a browser. Together these views allow a reviewer to trace a surprising observation back to the stage that produced it.

The first objective requires a record to retain its meaning as it passes from the CSV into Weka. A reviewer can check an account with a credit balance, follow its payment ratio calculation, and inspect its risk tier. Agreement between those views establishes that a descriptive label refers to a specific computation. The outcome stays available to evaluate that computation as a predictor. It does not participate in assigning the tier.

The classification objective requires a choice before looking at the test errors [10]. The positive-class F1 rule states which tradeoff the experiment rewards. Keeping the other candidates in the comparison allows a reviewer with different priorities to examine their results. A reader concerned about missing defaults can inspect recall. A reader with limited review capacity can count positive decisions. Both questions refer to the same labeled test clients.

The descriptive objective requires evidence at the level of each proposed interpretation. A persona name needs measurements at the center and a count of assigned clients. A repayment story needs a matching rule and a group denominator. An anomaly flag needs the particular criteria that the account crossed. The system ties these elements to saved files so a reader can examine them even without an active demonstration.

## 1.5 Dataset Used

- **Dataset Used:** UCI Default of Credit Card Clients (UCI id 350), with six monthly statements and one next-month outcome for each of 30,000 source records [1, 2].

UCI dataset 350 contains 30,000 credit card client records [2]. The profile attributes the data to Yeh and Lien [1]. Monetary amounts use New Taiwan dollars (NT$). The release contains a credit limit, demographic attributes, and monthly status, bill, and payment entries for six months. Each client supplies one next-month outcome. Repeated observations within a record therefore describe history. They do not supply independent labels for each month.

The raw file contains 25 columns including its identifier. Table 3 describes the 24 analytical columns after the schema renames. Of these, 23 are predictors and one is the target. The pipeline retains the identifier as a link between representations. A point in the cluster projection, an outlier flag, and a customer detail record can refer to the same client through that key. Numeric order in this key carries no repayment interpretation.

The schema records snapshots of an account that already exists. Its six statements share a line of credit, an account holder, and the same outcome month [1, 2]. An analyst can therefore compare the balance with the limit within an account. Pooling all balances without accounting for that limit would make a large account appear heavily used solely because its monetary scale is large. Comparing utilization across accounts asks a narrower question about use relative to the authorized line. The original monetary units remain necessary when assessing exposure.

## 1.6 Methodologies employed

The project follows the questions of CRISP-DM from business understanding through delivery. The mapping in Table 2 describes dependencies. The numeric phase names identify saved programs and artifacts. They do not indicate that the project executed every integer as a standalone mining program. In particular, insight assembly brings together evidence from several earlier stages.

Figure 1 links each CRISP-DM activity to the pipeline evidence it produces.

<a id="figure-1"></a>

![Methodology as CRISP-DM activities mapped to the numbered pipeline phases and their artifacts.](figures/diagrams/fig-methodology.png)

*Figure 1. Methodology as CRISP-DM activities mapped to the numbered pipeline phases and their artifacts.*

<a id="table-2"></a>

**Table 2. CRISP-DM activities and corresponding pipeline work.**

|Activity | CreditMiner implementation | Evidence of completion in the dataset release|
|--- | --- | ---|
|Business understanding | Define next-month default, the positive class, and the purpose of account review | Target definition and model selection rule|
|Data understanding | Phase 1 maps the CSV schema and profiles the source | Column profile, class counts, and mapping counts|
|Data preparation | Phases 2 and 3 clean records and compute features | Cleaning, outlier, and feature reports plus enriched ARFF|
|Modeling | Phases 5, 6, 7, and 10 fit classifiers, cluster clients, and mine rules and sequences | Models, comparison file, centroids, rules, and GSP output|
|Evaluation | Phase 5 compares validation and test metrics. Phase 10 repeats pattern selection within folds | Error matrices, curve coordinates, importance, and feature experiment|
|Deployment for demonstration | Phase 9 gathers facts. The API serves artifacts, and the dashboard presents their interpretation | Fact definitions, response samples, report figures, and CLI commands|

An analytical dependency differs from a display dependency. A change to a chart caption requires no statistical refit. A change to a payment definition changes the meaning of every downstream feature that uses it. The file boundaries help distinguish such changes. They also allow an investigator to determine whether an apparent discrepancy comes from model behavior, a population change, or the presentation of a statistic.

## 1.7 Scope and assumptions

The unit of analysis is a client in the released Taiwan dataset. The observation window covers April through September 2005. The label concerns the following month. The experiment assumes that the encoded statements precede the outcome and that the source coding applies throughout the cohort. It assesses discrimination within the observed population. The source does not follow predictions through later cycles or across lenders.

CreditMiner uses payment and billing records alongside the recorded demographic categories. A demographic difference can reflect group composition and differences in credit access. Here it supports descriptive review. A decision to act on such a difference would require evidence about errors, fairness, and consequences beyond these group averages. Likewise, a named persona describes a center of observed behavior. Membership cannot establish a client's intent or ability to pay.

Two further assumptions concern the meaning of a score and the meaning of a group. An estimated score orders accounts using patterns learned from this cohort. Whether clients receiving similar scores default equally often requires a separate calibration assessment [1, 23]. Likewise, a group label summarizes a partition built from specified features. Another metric or observation period can place the same client in a different neighborhood [42]. The report uses both outputs within their observed setting and retains the original fields for checking a surprising assignment.

Partitioning keeps every client's monthly measurements together. All six statements remain attached to one outcome when measuring accuracy. This account-level design prevents a long run of delays from giving one client extra votes in the test matrix. The available outcomes support a retrospective evaluation of detection. Eligibility for an intervention, customer contact, collection expense, and subsequent recovery lie beyond the observation window. No decision in this report requires an assumption about what an individual would have done under different treatment.

## 1.8 Requirements

A valid input must preserve the order and units of monthly amounts. Preparation must retain a stable key for inspection, isolate the target, and document recoding. Model evaluation must use the same holdout population for each main candidate. The report must identify the positive class and distinguish model selection from final scoring. These requirements make comparisons across variants meaningful.

A reviewer also needs an interpretable evidence path. Group rates require counts and a stated denominator. The rule view must distinguish a basic condition from its refinements. A sequence must distinguish events in one month from events in separate months. A prediction must identify the model and distinguish an individual score from a historical group rate. The file-based pipeline and shared API support these requirements without making a browser request retrain a model.

Comparability also requires stable units and class ordering. A ratio displayed as a percentage must refer to the same underlying fraction in the chart and its data file. The class named Yes must identify default in the model, in the metric row, and on the matrix axes. Otherwise an apparently plausible precision value can describe the wrong queue. Weka provides class-specific evaluation given the declared nominal class [3, 4]. The report states the intended class even where the software supplies a weighted average beside it.

Repeatability requires more than recording a random seed. The saved split fixes the account population, while the option strings fix the classifier and any nested transformations. A reader also needs to know which observations a filter can inspect before predicting a validation case. For SMOTE the placement of the filter inside a classifier changes that answer. For sequential features it depends on where the pattern list was selected. The evidence for a procedure includes these boundaries as well as its output score.

Finally, the demonstration must preserve the distinction between inspecting an existing model and conducting a new experiment. Looking up a client, opening a plot, or changing a display filter must leave the reference population identifiable.

## 1.9 Problem formalization

### 1.9.1 Formal definition

Let client $i$ have predictors $x_i$, a key $u_i$, and outcome $y_i$ in $\{0,1\}$. The value one denotes default. A fitted function $s(x_i)$ assigns a score, and the decision rule assigns a label. Precision compares true defaults with all positive decisions. Recall compares those same true defaults with all observed defaults. A client contributes once to the confusion matrix regardless of how many months show a delay.

For a condition $A$, the empirical default rate is the number of clients satisfying $A$ and defaulting, divided by the number satisfying $A$. For a sequence $p$, class-conditional support reverses that conditioning. Its denominator is all clients in the outcome class. Thus frequent occurrence of a pattern among defaulters does not directly give the chance of default among clients with that pattern. The report states which denominator applies whenever these measures appear together.

Formally, let $D=\{(u_i,x_i,y_i)\}_{i=1}^{N}$ describe the labeled client records. Write $x_i\in\mathbb{R}^d$ for the numerical representation after encoding the nominal predictors, and $y_i\in\{0,1\}$ for the outcome. The dimension $d$ depends on the representation. For example, a model using a set of category indicators receives different coordinates from a tree reading the original nominal attribute. The index $u_i$ links a record to evidence and stays outside the predictor vector. The default count in $D$ is 6,630 when $D$ denotes the cleaned population. The split restricts this set before any supervised comparison.

Let $B_j$, $P_j$, and $S_j$ be the bill, payment, and repayment status at position $j$. Write $L$ for the line of credit and $C_{a,b}$ for clipping to an interval. Latest utilization equals $C_{-1,5}(B_1/L)$. Average utilization applies the same bounds to the mean of the monthly balance-to-limit ratios. Payment ratio equals $C_{0,5}(\sum_j P_j/\max(1,\sum_j\max(0,B_j)))$. The late-month count sums the indicators of positive status. Longest delay takes the largest signed status. Bill trend equals $C_{-5,5}((B_1-B_6)/L)$. Risk tier then maps average utilization, late-month count, and longest delay to the categories in Table 6. These functions use the statement window alone.

The saved customer example makes all seven definitions concrete. Its limit is NT$20,000, its September bill is NT$3,913, and its April bill is zero. The latest utilization and bill trend thus both equal 0.19565. Including the intervening bills gives average utilization of 0.06420. Aggregate payments of NT$689 relative to the positive bills give a payment ratio of 0.08943. Both recent statuses indicate two months late. The late-month count and longest delay therefore both equal two. Either delay condition qualifies the client for the High tier despite the low average utilization. Appendix C identifies the exact response fields. This example illustrates the calculation, without serving as an independent test observation.

Classification seeks a fitted mapping from a client vector to a default score and a decision. For example, a Yes decision on an observed No contributes a false alert. Clustering instead seeks assignments $g(x_i)$ and centers that minimize within-group dispersion on selected numeric coordinates. A client's assignment supplies a denominator for a persona rate only after the outcomes are joined. Rule mining seeks a condition $A$ and an outcome $Y$ whose joint support, confidence, and lift exceed the declared thresholds. For instance, a delay band can define $A$ without specifying the order in which earlier delays occurred [8, 11].

Anomaly detection seeks the intersection of clients exceeding a marginal fence and those exceeding a strong distance cutoff [44]. The saved customer example has a marginal outlier flag but falls outside the final anomaly list. Sequence mining seeks ordered itemsets with sufficient within-class client support. A later missed payment matches a different itemset from a missed payment simultaneous with a delay. Thus the same account can satisfy a rule, match a sequence, and belong to a persona without casting multiple independent votes for default [9, 47].

Let $F(v)$ and $A(v)$ denote a candidate's training cross-validation default F1 and ROC AUC. Selection maximizes $(F(v),A(v))$ in lexicographic order, followed by the recorded fixed order for exact ties. Compare the forest candidates: the cost-sensitive variant scores 0.5263 on $F$ and the baseline scores 0.4747. The first coordinate already resolves that comparison and also identifies the overall winner. The second coordinate never enters this decision. Holdout F1 and ROC AUC describe the chosen fit after selection.

### 1.9.2 Constraints

The predictor window closes before the target month. The target and ID cannot serve as predictive inputs. Split membership must stay fixed across the primary comparison. Oversampling and supervised pattern selection must use only the relevant training partition. For an exploratory cluster or rule fitted across the cleaned cohort, the reported group rate describes that cohort. It cannot validate a predictor that already saw those clients' labels during construction.

### 1.9.3 Expected outcomes

The primary deliverable is a fitted classifier with an explicit selection criterion and an error count for both outcomes. Descriptive deliverables include named personas with centroids, rules with support and confidence, flagged observations, and ordered patterns with class-specific support. The system exposes these outputs through files and a common interface. A successful demonstration follows a claim from an aggregate chart to its population and measure. It also identifies the further evidence required before applying the claim to a different portfolio.

## 1.10 Report organization

Chapter 2 follows the raw records through cleaning, feature engineering, and the classifier split. Chapter 3 introduces the classifiers, explains their implementation in Weka, and reports the baseline results. Chapter 4 compares the imbalance treatments and presents the clustering, rule, anomaly, and sequence experiments. Chapter 5 evaluates the models and examines their trade-offs and limitations. Chapter 6 reviews the objectives and lessons learned and identifies future work. Chapter 7 lists the references. Appendices A-E give run instructions, model parameters, data sources, an Explorer walkthrough, and code excerpts. The Submission Checklist identifies the required files and the evidence for testing file paths.

One reading path starts with the source schema and follows a single account. Section 2.1 shows which month each column describes and which categorical codes survive preparation. Sections 2.3 and 4.1 explain how the same record becomes a row of predictors, a point in a cluster, or a sequence of monthly itemsets. Section 3.2 then follows the record into an account view and a prediction request. This path answers what an analyst can learn about one history before inspecting portfolio rates.

A second path starts with the model-selection decision. Read the evaluation protocol in Section 5.1.1 alongside the validation column in the comparison table in Section 4.2.1. Then trace the selected row to its test matrix and curves. Only afterward compare its timing and permutation results with those of another learner. This order keeps the choice of model separate from the evidence used to explain its consequences. The Weka walkthrough in Section 3.2.2 and Explorer instructions in Appendix D connect each comparison to the corresponding setting in the workbench.

A third path starts with a business observation, such as the elevated default rate among late payers. Follow the chart to its count, check which clients qualified, and examine whether the same history appears inside a persona or a rule. Section 5.2.1 explains when those views reinforce an interpretation and when they reuse the same information. Appendix C connects each step to the released evidence, including the source fields used in the calculation.

# 2 Data Pre-Processing

## 2.1 Raw Data Overview

### 2.1.1 Data description and attributes

<a id="table-3"></a>

**Table 3. Analytical columns in the normalized source schema.**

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

A nominal field describes membership in a set. For example, education can separate clients into recorded categories, but the difference between category codes does not measure a distance in years. In Weka a nominal header preserves that distinction for a tree or a binary indicator transformation [3, 28]. Age is different because a difference in years has a defined unit. Including age in a distance calculation still requires a choice about scale. Section 4.1.2 explains that choice for clustering. The same source field can therefore support a categorical display, an original-unit summary, or a transformed model input depending on its declared type.

### 2.1.2 Exploratory data analysis

After cleaning, 6,630 of 29,965 clients defaulted, a rate of 22.1%. Figure 2 gives the class counts behind that percentage. The two classes differ enough in size that a small false-positive rate can still create a substantial review queue. Conversely, finding most non-default clients says little about coverage of default unless the analysis reports both class supports.

<a id="figure-2"></a>

![Default class balance in the cleaned portfolio.](figures/mining-report-class-balance.png)

*Figure 2. Default class balance in the cleaned portfolio.*

The longer bar represents clients who repaid. Its length describes frequency, whereas the minority bar identifies the maximum number of distinct observed defaults that any retrospective screen could find. Using the entire portfolio as a denominator gives the 22.1% rate. Restricting the denominator to flagged clients instead gives the yield of a particular screen. The figure thus supplies a reference for later precision comparisons. It contains no predictions from which to calculate the recall of a classifier [24].

The cleaned credit-limit distribution has a lower quartile of NT$50,000 and an upper quartile of NT$240,000. The cleaned mean is NT$167,442. The September bill averages NT$51,283 and the September payment averages NT$5,670. Their upper quartiles are NT$67,260 and NT$5,008, respectively. A small number of large payments can raise the payment mean above its upper quartile. Comparing a single payment to the mean therefore gives an incomplete account of typical repayment.

<a id="table-4"></a>

**Table 4. Observed default by September repayment status.**

|Status | Clients | Defaults | Default rate|
|--- | --- | --- | ---|
|No use | 2,750 | 364 | 13.2%|
|Paid in full | 5,682 | 954 | 16.8%|
|Revolving | 14,737 | 1,888 | 12.8%|
|1 month late | 3,667 | 1,248 | 34.0%|
|2 months late | 2,666 | 1,843 | 69.1%|
|3+ months late | 463 | 333 | 71.9%|

<a id="figure-3"></a>

![Observed default by latest statement status. The dashed line marks the portfolio rate.](figures/mining-report-default-dimension.png)

*Figure 3. Observed default by latest statement status. The dashed line marks the portfolio rate.*

The discontinuity between revolving and late accounts is larger than the difference between the two highest displayed bands. Combining the last two rows gives 2,176 defaults among 3,129 clients, or 69.5%. This calculation weights each band by its size. Averaging the two displayed percentages would give the smaller band too much influence. Even within the combined group, some clients repaid. Group membership supplies evidence for review without determining the individual outcome.

<a id="table-5"></a>

**Table 5. Six-month average utilization and next-month default.**

|Average utilization | Clients | Defaults | Default rate|
|--- | --- | --- | ---|
|<= 0 | 1,041 | 363 | 34.9%|
|(0, 0.25] | 13,310 | 2,216 | 16.6%|
|(0.25, 0.5] | 4,555 | 905 | 19.9%|
|(0.5, 1] | 10,422 | 2,928 | 28.1%|
|> 1 | 637 | 218 | 34.2%|

Default follows a U-shaped profile across these utilization bands. Clients with little positive utilization have the lowest rate. Accounts with zero or negative average utilization differ from this low-positive group. They include histories with no positive average balance relative to the credit line. An analyst who pools them with all lightly used cards hides the elevated rate at that end. The over-limit group sits at the other extreme. Its smaller denominator also matters when assessing the apparent similarity of the two extreme rates.

Age and demographic categories add context to these financial patterns. Clients aged 30-39 had a 20.3% default rate, against 28.3% among clients aged at least 60. The older group contains only 339 clients. Recorded rates were 24.2% for men and 20.8% for women. These comparisons pool clients with different limits and repayment histories. A difference in prevalence across groups answers a separate question from a difference in classification errors across those groups.

### 2.1.3 Data quality assessment

#### Challenges

The raw data contain 6,636 positive outcomes. Comparing complete records without the ID removes 35 duplicates. The remaining positive count is 6,630. This change explains why totals calculated from the original UCI file differ slightly from the dashboard. The prepared dataset has zero recorded missing values. Preparation recorded no numeric median imputations. An undocumented category code still requires interpretation even when its field contains a value.

The schema maps education codes 0, 4, 5, and 6 to Other. Of the source education records, 345 carry the undocumented codes 0, 5, or 6. The Other category also includes the documented code 4. Marriage code 0 accounts for 54 undocumented values and joins code 3 under Other. The resulting groups have readable labels, but the merged category cannot recover the meaning of an undocumented response. Treating it as an ordinal rank would add information the source does not contain.

<a id="figure-4"></a>

![Undocumented categorical values rewritten during preparation.](figures/mining-report-unknown-rewrites-chart.png)

*Figure 4. Undocumented categorical values rewritten during preparation.*

Education accounts for more rewrites than marital status. The bars count source entries with undocumented values, so their heights depend on the coding scheme as well as on the population. A large bar cannot establish that clients supplied incorrect information. It identifies the variable for which the release left more entries without a documented interpretation. Combining them under Other preserves the observations while making the loss of detail explicit. A group rate for Other consequently applies to a mixture of source codes [2, 26].

The cleaning report counts 3,932 negative bill entries across the six columns. Each is an amount in a particular statement. One client can contribute several such entries. Negative bill values can reflect credits or overpayments. Replacing them with zero would alter the utilization series and the interpretation of liability. The association analysis separately handles a payment ratio whose history contains no positive bill.

**Duplicate observations.** Equality uses the observed features and the outcome. The 35 removed rows therefore identify repeated labeled descriptions. A matching demographic profile and balance alone would give a much weaker reason to remove an account. Conversely, genuinely distinct accounts can happen to share all measured values. The duplicate count describes the declared equality rule. The project preserves the raw record total so a later study can apply a different definition and explain any change in prevalence.

**Missing measurements.** The reported zero missing values and zero numeric median imputations refer to different checks. A field can be populated by an undocumented category, or by a valid zero, and still have no missing marker. The former requires a coding decision. The latter can convey real absence of use or payment. Separating the missingness check from the code audit prevents the imputation count from becoming a general claim about data quality [26].

**Extreme observations.** The September payment screen flags 2,742 values, while the bill screen flags 2,386. The payment distribution includes both small or absent payments and much larger transfers. Its quartiles describe this asymmetry more directly than the mean alone [26]. A flag identifies where a reviewer can inspect a statement. It provides no evidence that the transfer failed or that the original amount was entered incorrectly. Retention lets subsequent analyses distinguish an unusual payment from a client whose overall pattern also lies far from a persona center.

**Signed balances.** The 3,932 negative bill entries count statement positions. Their sign affects both the typical level and the change in a client's balance. Clipping all negative amounts at the cleaning stage would discard that information even for methods that can use it. The pipeline instead applies a positive-bill denominator specifically where it defines payment coverage. It records that narrower decision in the feature definition. This preserves the ability to distinguish a credit position from a balance of zero during later inspection.

#### Useful parts of the data

Outlier evidence preserves the column responsible for an unusual observation. For September bills, the combined flag marks 2,386 values. For September payments, it marks 2,742. The client-level outlier file lists 16,855 distinct clients across the screened columns. Adding the column counts would count clients repeatedly. The high coverage also indicates that an unusual marginal value alone offers a broad screen for review.

Repeated statements allow a direct check on what a summary compresses. A high maximum delay can arise from a single bad month or from persistent arrears. The count of late months helps distinguish those histories. The monthly entries remain available for sequence mining, even after the pipeline computes aggregates. Keeping the key, original fields, transformations, and flags together makes it possible to examine these differences at the client level.

## 2.2 Data Cleaning Process

### 2.2.1 Data format handling

Phase 1 imports the CSV into Weka's attribute-relation file format (ARFF). Its header fixes attribute names, types, nominal levels, and column order. The process translates source integer codes into nominal labels where the codes identify categories. It retains numeric representation for monetary values and the monthly status series. The two schema renames place the outcome and the latest repayment status under consistent internal names.

This distinction affects subsequent processing. A distance between education codes would impose an arbitrary geometry on nominal schooling categories. An amount in NT$ has a meaningful numeric distance. A monthly status has a defined interpretation only under the status mapping. Preserving those distinctions in the header allows each analysis to apply the transformation appropriate to its task.

### 2.2.2 Handling missing values

The dataset profile in `web/.api-samples/mining-report.json` reports `dataset.totalMissingValues = 0`. Its list of columns with missing values, `dataset.topMissingColumns`, is empty.

The phase-2 cleaning report counts substitutions during preparation. Its `numericMedianImputed` field is an empty map, recording zero numeric median imputations. For a numeric gap, the preprocessor first fills the missing cell with that column's median. It then sets the input format for Weka's `ReplaceMissingValues` filter and applies the filter to the resulting relation (`Preprocessor.java:58-62,68-78`).

### 2.2.3 Removing duplicates

Phase 2 compares columns other than ID, including the observed outcome. Equal records with different identifiers therefore count as duplicates under this rule. Removing them before the split reduces the opportunity for an identical labeled record to appear in training and testing. The rule establishes observational equality in the released file. It cannot establish that two economically similar accounts belong to the same person.

### 2.2.4 Addressing outliers

For a numeric column, the interquartile range equals its upper quartile minus its lower quartile. The outer screening fences sit 1.5 times that range below the lower quartile and above the upper quartile. The outlier report also supplies standardized-deviation counts. The downstream anomaly rule describes the marginal flag as a Z-score or IQR exceedance. The pipeline stores the flags and retains the original rows.

A global fence can flag a valid amount because of the scale or skew of a financial variable. A status code can also exceed a fence because most observations occupy only a few integer levels. Both situations justify inspection. Neither identifies a data-entry error by itself. Removing every flagged row would materially redefine the portfolio on which the project reports default prevalence.

## 2.3 Data Transformation

### 2.3.1 Feature engineering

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

### 2.3.2 Normalization and encoding

The enriched schema contains 32 columns. Different methods derive their input matrices from this shared representation. The tree models use splits on the available attributes. Naive Bayes and logistic regression use their recorded filter chains. The logistic chain standardizes numeric inputs and converts nominal attributes to binary indicators. Appendix B preserves the exact Weka options, including the wrapper settings.

K-means uses a min-max normalized numeric subset. Otherwise a credit limit expressed in NT$ could dominate a count of late months simply through its scale. Apriori uses nominal intervals that a reader can interpret. GSP constructs ordered monthly itemsets instead of treating each statement position as a separate unrelated category. Each transformation answers a specific measurement problem. The normalized coordinates used to fit clusters, for example, differ from the original-unit centroids used to explain them.

### 2.3.3 Training and testing split

The pipeline uses an 80/20 stratified split with seed 42. The training set contains 23,972 clients, including 5,304 defaults and 18,668 non-defaults. The holdout contains 5,993 clients, including 1,326 defaults and 4,667 non-defaults. Stratification preserves the approximate class proportions and fixes the test population for comparisons.

The training set also supports internal cross-validation. Each training fold has its own fitting partition and validation partition. A supervised transformation that sees the validation labels can transfer target information into model selection. The project therefore fits SMOTE within the fitting partition and selects sequence indicators within training folds. Predictions on the holdout use the final fit to the training data. The holdout remains a same-period sample despite this separation.

## 2.4 Output: Final Cleaned Dataset

Stage A removes 35 duplicates from 30,000 source records. The phase-2 report records the destination as `"outputArff" : "data/processed/clean.arff"`. Stage B retains the 29,965 cleaned clients and appends the engineered features. The dataset profile records 32 columns and a default rate of 22.1% for this cohort. Output paths below are relative to the backend working directory. The constants are in `backend/src/main/java/com/creditminer/pipeline/`.

<a id="table-7"></a>

**Table 7. Final cleaned dataset by stage.**

| Stage | Rows | Columns | Output file (file:line of the constant) |
| --- | --- | --- | --- |
| A. Cleaning (phase 2) | 30,000 source to 29,965 cleaned | 25, including ID and Default | `data/processed/clean.arff` (`Phase2Report.java:48`, `DEFAULT_CLEAN_ARFF`) |
| B. Enrichment (phase 3) | 29,965 | 32, including ID and Default | `data/processed/enriched.arff` (`Phase3Report.java:43`, `DEFAULT_OUTPUT_ARFF`) |
| C. Classifier split (phase 5) | Train 23,972 (No 18,668, Yes 5,304) / test 5,993 (No 4,667, Yes 1,326) | 31 in each partition, including Default | `data/processed/train.arff` (`Phase5Pipeline.java:61`, `TRAIN_ARFF`) and `data/processed/test.arff` (`Phase5Pipeline.java:62`, `TEST_ARFF`) |

Stage C removes the identifier before splitting. The train and test counts come from `split.classDistributionTrain` and `split.classDistributionTest` in `phase5_evaluation.json`. Together the partitions account for every cleaned client, while only the training partition supplies cases for fitting and cross-validation.

Figure 5 traces the client records through cleaning and shows where the four mining tasks draw their inputs.

<a id="figure-5"></a>

![Data preparation flow from the source CSV to the enriched relation and its task-specific derivatives.](figures/diagrams/fig-preprocessing.png)

*Figure 5. Data preparation flow from the source CSV to the enriched relation and its task-specific derivatives.*

# 3 Classification/Prediction Algorithm

## 3.1 Model Selection

### 3.1.1 Classification algorithms

J48 selects tests that partition the records into increasingly homogeneous leaves. Pruning and a minimum leaf size limit fragmentation [5]. Random forest combines predictions across trees trained with random variation [6]. A recurring repayment signal can appear in several different partitions. Aggregation reduces dependence on any particular split, although the resulting score is harder to summarize as a single rule.

Naive Bayes forms class scores from class priors and attribute likelihoods [3, 4]. Its conditional independence approximation is demanding here. Bills in neighboring months and their engineered summaries share information. Logistic regression models the log odds of default as a function of the transformed predictors. A ridge penalty regularizes its fit. It provides a different comparison from either the multiplicative Bayes model or a branching tree.

**Principle of the decision tree.** At a node containing a set $T$ of training records, let $p_c$ be the fraction in class $c$. Its entropy and the gain from a proposed test with branches $T_b$ are [5, 32]

$$
H(T)=-\sum_c p_c\log_2 p_c,\qquad
G(T)=H(T)-\sum_b q_b H(T_b),\qquad q_b=|T_b|/|T|.
$$

For example, the initial class proportions in the baseline training set are $5304/23972$ and $18668/23972$. Substituting them for the two class fractions gives the uncertainty before testing an attribute. A branch containing only clients who repaid has zero entropy, with the usual zero contribution for an absent class. Its contribution to the weighted child entropy is therefore zero. A branch retaining the parent proportions offers no reduction in uncertainty on its part of the training data. This example uses the split counts without claiming that the fitted tree actually chose a pure first branch.

The gain ratio divides $G(T)$ by $-\sum_b q_b\log_2 q_b$ for a candidate with positive split information. Suppose a proposed delay test places a fraction $q$ on one side and the remaining fraction on the other. Its denominator becomes $-q\log_2q-(1-q)\log_2(1-q)$. This term depends on branch sizes alone. The numerator also depends on their outcomes. A split creating many tiny groups can reduce training uncertainty substantially while carrying little evidence about future clients. C4.5 considers information gain when choosing among gain-ratio candidates. Pruning and the minimum leaf size provide further limits on fitting small groups [5]. The saved options describe those limits, while the symbolic branch example illustrates the criterion.

**Principle of the forest.** Bagging repeatedly draws a training sample with replacement and fits a learner to each draw [33]. A client can occur more than once in a tree's fitting data and be absent from another tree's draw. If tree $b$ gives the default score $s_b(x)$, the aggregate is $s(x)=B^{-1}\sum_b s_b(x)$. For the recorded forest, put $B=100$: an account receives a score averaged over the fitted trees. This average concerns alternative fits to the available training clients. It does not represent independent follow-up observations of the account [6].

A forest also restricts the attributes that can compete at a split. With $d$ predictor attributes, Weka interprets the recorded zero setting as $m=\operatorname{int}(\log_2 d+1)$ [3, 4]. For example, the training header contains the original 23 predictors and the seven engineered features. Substituting their combined width gives $\operatorname{int}(\log_2(23+7)+1)$ candidate attributes under that rule. The nominal target supplies labels for evaluating a candidate and does not enter $d$. Correlated late-payment summaries can compete in different trees. That variation explains how a strong predictor can matter even when a particular tree omits it near its root.

The option for attribute importance enables Weka's split-based measurements. The published ranking uses a second measurement with a different unit [6, 34]. Let $A$ denote holdout ROC AUC for the fitted forest. For predictor $j$, replace its column by a permutation and record the resulting $A_{jr}$. The reported score is $\Delta_j=A-\mathrm{mean}_r(A_{jr})$. For latest statement status the mean drop is 0.02352 across the saved shuffles. No refitting takes place in this comparison. If adjacent months partly substitute for the shuffled month, they can preserve some ranking ability. If the shuffle creates implausible histories, the fitted forest receives combinations it seldom encountered during training.

**Principle of Naive Bayes.** For class $c$, write $\pi_c$ for the prior and $f_{jc}$ for the conditional distribution of attribute $j$. The class score is proportional to $\pi_c\prod_j f_{jc}(x_j)$. For a continuous variable under the Gaussian model [15],

$$
f_{jc}(x)=\frac{1}{\sigma_{jc}\sqrt{2\pi}}
\exp\left\{-\frac{(x-\mu_{jc})^2}{2\sigma_{jc}^2}\right\}.
$$

Take a payment ratio equal to the fitted class mean. Its squared deviation vanishes and the density reaches its maximum for that class. The same observed ratio can lie far from the other class mean. Its contribution to the odds then depends on both means and both spreads. The fitted per-class means and spreads for this illustration are [not in artifacts]. Nominal predictors supply conditional category frequencies instead of continuous densities. Normalizing the two class scores gives a distribution over Yes and No. Multiplying contributions explains why repeated descriptions of the same delay can exert disproportionate influence under the independence assumption [3, 15].

**Principle of logistic regression.** Write $\eta_i=\beta_0+x_i^\top\beta$ for the linear predictor and $p_i=(1+\exp(-\eta_i))^{-1}$ for the default score. A binary ridge fit minimizes negative log likelihood plus a penalty on slope size [16, 31]:

$$
-\sum_i \{y_i\log p_i+(1-y_i)\log(1-p_i)\}+\lambda\sum_j\beta_j^2.
$$

For an observed default the likelihood term becomes $-\log p_i$. Assigning a small default score to this client incurs a large contribution to the objective. A larger coefficient can improve that fit but increases its squared penalty. The recorded ridge setting is $1.0\times10^{-8}$. Consider changing only standardized payment ratio while holding the other encoded coordinates fixed. Multiplying its change by its fitted slope gives the change in log odds. The slope for that illustration is [not in artifacts]. Since several predictors depend on the same payments, changing just this coordinate also need not correspond to a feasible account history.

### 3.1.2 Model selection strategy

The selection rule maximizes cross-validation F1 for Default=Yes. A tie goes to the higher cross-validation ROC AUC. A remaining tie uses a fixed variant and algorithm order. The test set then measures the selected model once under the recorded protocol. The rule provides a reproducible answer even when methods rank differently on accuracy, recall, or area under a curve.

F1 suits a comparison in which both missed defaults and false alerts matter. It gives no direct weight to true negatives. The cost matrix shapes fitting, while cross-validation F1 governs selection across all candidates. Applying the cost ratio again as an improvised selection metric would answer a different question. Chapter 5 reports the actual error counts so readers can examine another objective without altering the historical selection.

Figure 6 shows how the ten classifier variants enter selection and which measurements come from the holdout.

<a id="figure-6"></a>

![Classification experimental design: variants, cross-validated selection and the held-out evaluation.](figures/diagrams/fig-classification-design.png)

*Figure 6. Classification experimental design: variants, cross-validated selection and the held-out evaluation.*

## 3.2 Implementation Process

### 3.2.1 Converting the data to ARFF

Section 2.2.1 describes how the pipeline interprets the incoming CSV columns. The following steps produce the ARFF that carries those types and labels into Weka.

**Load the source and inspect the header.** In `DataLoader.java:39`, `CSVLoader` reads the input stream using its default CSV settings. In Explorer the corresponding action is **Preprocess > Open file**, with CSV selected as the file type. At this point Weka can infer fields from the incoming values. That inference alone cannot tell it which integers denote nominal education categories or which status column represents September. The application supplies this interpretation before saving the normalized file. To inspect the exact result, open the saved phase-1 ARFF and select an attribute in the left-hand list. Its type and values appear in the selected-attribute panel.

**Construct records with a stable schema.** An `Attribute` defines a numeric field or a nominal field with an ordered list of allowed values. `DataLoader.java:83` constructs the nominal sex attribute, and the neighboring declarations specify the other categories and the target. `Instances` at `DataLoader.java:95` holds this header together with its records. A `DenseInstance` at `DataLoader.java:136` receives values in that header order and retains the incoming row weight. None of these data containers takes learner options. **Preprocess > Edit** shows the resulting cells and columns. Selecting the class named Default identifies the outcome. A classifier reading the position of a nominal value depends on the ordering in that header.

**Save and reopen the intermediate relation.** In `DataLoader.java:67`, `ArffSaver` receives the prepared instances and destination file and writes them as a batch. Explorer's **Preprocess > Save** offers ARFF as an output format. The destination comes from the phase program rather than from a classifier option. Reopening a saved file through `Instances` at `DataLoader.java:56` recovers the named attributes and their nominal domains. The ARFF header alone does not designate a class for every Explorer action. In the supervised split files the target comes before the engineered fields. Check the class selector by name each time a relation changes.

### 3.2.2 Integrating Weka into the program

The team ran the experiments through the Java API of Weka 3.8.6. Maven resolves the Waikato `weka-stable` artifact and the separate packages for SMOTE and generalized sequential patterns. Explorer exposes the same learners, filters, and property editors [3, 4, 27, 28]. Appendix B records the options exported for each fitted classifier. The following walkthrough identifies where the program sets those options and where a reader can inspect them in Explorer. Source locations are relative to the Java package root listed in Appendix C. Some operations, such as creating an attribute from a Java array, have a visible result in Explorer but no option string.

Figure 7 maps the Weka classes to the Java call sites used in the Explorer walkthrough.

<a id="figure-7"></a>

![Weka components used by CreditMiner, grouped by Explorer tab, with the project class that calls each.](figures/diagrams/fig-weka-components.png)

*Figure 7. Weka components used by CreditMiner, grouped by Explorer tab, with the project class that calls each.*

**Prepare the working columns.** Under **Preprocess > Filter > Choose**, the unsupervised attribute filters perform transformations on the current relation. `ReplaceMissingValues` at `Preprocessor.java:60` uses defaults after the project's numeric median pass. The saved zero imputation count explains why no median substitution contributes to the reported measurements. `Add` at `FeatureEngineer.java:128` appends a numeric column with `-N <name> -C last`. At `FeatureEngineer.java:145` it also sets the nominal labels for risk tier, equivalent to `-T NOM -L Low,Medium,High`. Opening the Add editor shows where the new column enters. Applying Add creates space for values. The Java feature functions populate that space using Table 6. Opening enriched ARFF shows their actual result.

**Select the correct inputs for each task.** `Remove` at `Phase5Pipeline.java:300` deletes the identifier before splitting. In the enriched header the corresponding Explorer setting is `-R 1`. The training file has already undergone that removal. Deleting its first column again would discard the credit limit. Clustering uses the same filter in inverted selection mode at `Phase6Pipeline.java:200` to retain its eight named numeric measures. `Normalize` at `Phase6Pipeline.java:94` uses its defaults on this reduced relation with no class assigned. In **Preprocess**, Apply fits the min-max transformation to the relation. The program saves the fitted filter for transforming new accounts with the same limits.

**Place supervised transformations inside the learner.** On the **Classify** tab choose **meta > FilteredClassifier**. Click its name to edit the filter and base classifier separately. The factory creates the wrapper at `ModelFactory.java:53`; its `-F` property identifies a filter and its `-W` property identifies the learner. `Standardize` at `ModelFactory.java:48` uses its defaults for the Bayes and logistic variants. `NominalToBinary` at `ModelFactory.java:50` uses the recorded range `-R first-last` for logistic regression. When several filters apply, `MultiFilter` at `ModelFactory.java:58` preserves their order in its filters editor. Each nested filter has its own options. Set them on that object before closing the wrapper editor. Preprocessing the entire training file with a supervised filter before starting cross-validation would change which clients informed the fit.

**Set the imbalance treatment.** `SMOTE` at `ModelFactory.java:43` is the supervised instance filter from package version 1.0.3 [7, 59]. Its recorded options are `-C 0 -K 5 -P 100.0 -S 42`. Select it inside the wrapper or as the first element of MultiFilter. Zero selects automatic minority class detection. For the cost-sensitive alternatives, choose **Classify > meta > CostSensitiveClassifier**. The selected CostSensitiveClassifier uses `-cost-matrix "[0.0 1.0; 5.0 0.0]" -S 42 -W weka.classifiers.trees.RandomForest -- -P 100 -attribute-importance -I 100 -num-slots 1 -K 0 -M 1.0 -V 0.001 -S 42`. Both the wrapper and forest use seed 42 (`ModelFactory.java:97` and `ModelFactory.java:84`). The `CostMatrix` at `ModelFactory.java:99` orders actual classes by row and decisions by column. At `ModelFactory.java:105`, minimizeExpectedCost is false, so costs reweight the fit.

**Choose the base classifier.** In **Classify > Choose > trees**, `J48` at `ModelFactory.java:71` uses `-C 0.25 -M 2` [5]. The first value controls pruning confidence and the second sets the minimum number of instances per leaf. `RandomForest` at `ModelFactory.java:76` uses the Appendix B tree count, attribute sampling, seed, and execution-slot settings [6]. In particular, `-I 100 -K 0 -attribute-importance` enables the recorded ensemble size, default split rule, and importance accounting. For a cost-sensitive run, put these properties on the base forest inside the wrapper. The external classifier remains CostSensitiveClassifier.

In **Classify > bayes**, `NaiveBayes` at `ModelFactory.java:81` uses default base properties [15]. Its baseline still includes the standardization wrapper. In **Classify > functions**, `Logistic` at `ModelFactory.java:82` uses `-R 1.0E-8 -M -1 -num-decimal-places 4` [16]. Its maximum-iterations setting leaves convergence to the optimizer and the decimal setting controls displayed output. For either learner check the filter list against its own Appendix B row. Those rows describe nested properties after fitting. A negative seed printed on a nested object can arise when the randomized wrapper initializes its children. Configure the factory's initial seed on the parent and preserve the filter order.

**Evaluate, inspect thresholds, and retain the fitted model.** At `Phase5Pipeline.java:252`, `Evaluation.crossValidateModel` receives a classifier copy, training instances, ten folds, and the seeded random generator. In **Classify > Test options** choose Cross-validation and enter ten folds. **More options** contains the evaluation seed. The fitted full-training classifier then reaches `Evaluation.evaluateModel` at `Phase5Pipeline.java:275` with the separate test relation. Choose Supplied test set to reproduce that population. Both calls are evaluation methods with arguments rather than classifier flags. Read the Yes row under Detailed Accuracy By Class. The matrix below it reports the counts behind the displayed precision and recall.

At `Phase5Pipeline.java:485`, `ThresholdCurve` uses saved predictions and the positive-class index to generate operating points [23, 24]. Right-click the corresponding result and choose **Visualize threshold curve > Yes**. Select false positive rate and true positive rate for the ROC axes, or recall and precision for the PR axes. These are plot and class selections with no separate learner options. `SerializationHelper` at `Phase5Pipeline.java:142` writes the fitted classifier to a model file. **Save model** in the result-list menu provides the Explorer counterpart. The CLI reads a serialized classifier at `CreditMinerCli.java:253`. Loading it avoids refitting but still requires inputs with the correct header.

**Reproduce a cluster fit or inspect the projection.** Under **Cluster > Choose > SimpleKMeans**, use the normalized relation with the outcome excluded. `ClusteringService.java:54` constructs `SimpleKMeans`; `ClusteringService.java:61` sets `EuclideanDistance` as its distanceFunction, with default distance properties. The retained fit corresponds to `-N 4 -init 1 -I 500 -O -S 7` with Euclidean distance. Preserve instance order to link assignments back to clients. The random-initialization sweep and ten restarts require separate runs at the recorded settings. For PCA, return to the normalized relation in **Preprocess > Filter**. The `PrincipalComponents` filter subclass at `Phase6Pipeline.java:208` uses `-M 2 -R 1.0` with centering-only disabled. Its transformed attributes supply coordinates. The project's subclass also extracts variance relative to all components [19, 20, 21].

**Mine categorical and ordered patterns.** On **Associate**, select `Apriori` for the prepared nominal association relation. At `AssociationService.java:181` the service sets `-c last -T 0 -N 10000 -U 1.0 -D 0.05` plus the pass-specific `-M` support and `-C` confidence. For default use 0.01 and 0.30 respectively. For non-default use 0.02 and 0.82. Enable class association rules in the editor to correspond to the Java call to mineCARs. The service selects predictor subsets, checks the consequent and lift, and counts qualifying families outside Weka. It also handles empty subset results by exact enumeration. A single Explorer listing therefore represents a mining pass within the larger rule catalogue [8, 45].

For sequences select **Associate > GeneralizedSequentialPatterns** from the generalizedSequentialPatterns package 1.0.1 [9, 12]. The entry class lives in weka.associations. Its result structures belong to weka.associations.gsp. At `SequenceMiner.java:19` the runner receives `-I 0 -S 0.10`, selecting the sequence identifier and within-group support. `GspRunner.java:14` extends the package class and enables missing values for the absent April payment item. Stock Explorer can reject the saved group ARFF at its capability check. The project runner reproduces this case and exports the matched patterns. Ordinary replacement of the missing item would introduce a payment event with no preceding bill. The distinction explains why the project supplies both the standard settings and the Java entry point.

### 3.2.3 System architecture

CreditMiner separates offline mining from online inspection. The offline Java programs read the source and write ARFF, JSON, CSV, and serialized Weka models. The Spring Boot service loads the appropriate evidence or model for a request. The web application consumes typed JSON responses. An analyst can inspect the resulting evidence without running model selection again.

Figure 8 traces the path from offline mining artifacts through the API to the dashboard.

<a id="figure-8"></a>

![System architecture: offline mining, artifact store, Spring Boot API and the Next.js dashboard.](figures/diagrams/fig-system-architecture.png)

*Figure 8. System architecture: offline mining, artifact store, Spring Boot API and the Next.js dashboard.*

The demo profile uses H2 in memory and seeds it from local artifacts. Customer searches and grouped summaries can use relational records, while the sequence service returns saved experiment evidence. The describe service computes column summaries from the richest available dataset. It prefers enriched ARFF, then clean ARFF, raw ARFF, and finally the source CSV. Thus a live description and a saved Phase 1 profile can legitimately describe different schemas.

The development and production profiles use PostgreSQL. They separate persistent records from large offline files. Online inference needs the classifier and the feature order that it expects. A serialized model alone cannot explain how the pipeline computed a ratio or encoded a category. Keeping the preparation definitions, headers, and classifier together is therefore part of the system design.

### 3.2.4 Technology stack

Java 17 hosts the backend and the standalone processing programs. Maven manages the build. Weka 3.8.6 supplies learning algorithms, filters, and evaluation facilities. The GSP package supports sequential pattern mining. Spring controllers expose HTTP contracts, services implement application behavior, and repositories handle relational access. A shaded JAR packages the CLI separately from the Spring application.

The web layer uses Next.js, TypeScript, Tailwind CSS, shadcn components, and Recharts. TanStack Query manages retrieval, while zod schemas validate response shapes. Numeric fields remain numeric in transit. Formatting occurs at presentation time. This allows a single default-rate fraction to support a percentage label, a chart reference line, and a comparison with another group. It also avoids comparing percentages that have already lost precision through rounding.

[Table 24](#table-24) identifies the manifests and build artifacts behind the versions below.

**Java 17** is the common runtime for the batch programs, the packaged command-line tool, and the HTTP application [54]. The build sets both source and target to this release. Using the same language lets the team construct each Weka classifier through the same factory. A separate modeling implementation for the dashboard would require another translation of the filter order and class conventions.

**Spring Boot 3.2.5** supplies the application lifecycle [50]. Its web starter handles HTTP requests and JSON responses. Data JPA connects the application model to repositories, validation checks request constraints, and actuator supplies operational endpoints. The separation matters for a prediction request. Structural validity belongs at the boundary, while the fitted model and feature builder belong in the service. Placing both concerns in each controller would duplicate the interpretation of a valid client record.

**Weka 3.8.6** supplies the learning and evaluation objects used in the experiments [3, 4, 27]. The team retained Java serialization and ARFF because those formats preserve the fitted classifier and the structure it expects. Exporting only tree decisions or a score column would leave too little information to evaluate the model on another compatible relation.

**SMOTE 1.0.3** extends Weka with the supervised oversampling filter [7, 59]. Recording the extension separately from the workbench matters because a base installation can open the split relation without having the filter available. The classifier wrapper makes the selection of neighbors part of fitting, where validation clients remain outside the operation.

**generalizedSequentialPatterns 1.0.1** adds the GSP associator and its sequence structures [12]. This package works with grouped, ordered nominal records. The adapter extracts counts for exact patterns and the application translates those patterns into statement language. A flattened basket representation would discard the difference between an event on the same statement and an event later in the sequence.

**PostgreSQL 15** supplies persistent relational storage for the development environment. Compose selects the postgres:15-alpine image. The backend specifies PostgreSQL JDBC driver 42.7.3, which identifies the Java connector independently of the database server. Relational queries support paging and selecting customer records. Storing a large plot as a database query alone would obscure the separate artifact that records its analytical origin [50, 53].

**H2** provides the in-memory demonstration database. The Spring Boot 3.2.5 parent manages its version; the resolved H2 release is [not in artifacts] in the repository manifests. The demo can populate customer and summary views from local artifacts without arranging persistent database access. A persistent store instead serves sessions that require records to outlive a process. Neither storage choice changes which holdout population produced the published metrics.

**OpenCSV 5.9** is the declared CSV parsing dependency. A dependency declaration identifies available software but cannot establish that a particular parser produced an ARFF. The direct call site for the training source uses Weka's CSVLoader. This distinction explains why the evidence for the file format in Section 3.2.1 points to Java source as well as to the build descriptor.

**springdoc OpenAPI 2.5.0** exposes a machine-readable description and an interactive interface for the HTTP application. The contract gives a reviewer an independent way to examine a response before any dashboard formatting. Reading the endpoint specification also identifies required inputs. Inferring these from a chart alone could confuse a display label with a field accepted by the service [50].

**Lombok 1.18.36** runs during Java compilation. Its annotations supply recurring implementation details such as constructor wiring and logging declarations. Keeping Lombok in the compiler configuration also explains why a short service declaration can still require constructor dependencies. The annotation processor has no role in selecting the forest or calculating a test metric.

**JUnit 5** exercises Java behavior through Jupiter and the test starter. The Spring Boot 3.2.5 parent manages the Jupiter version. A successful unit check can confirm a feature boundary or expected validation response. Its scope differs from the predictive experiment. A valid test of a payment-ratio calculation can pass even when a classifier makes a false alert [50].

**Apache Maven** resolves the Java dependencies, invokes compilation and tests, and packages the deliverables [55]. The submission rebuild specifies Maven 3.9 or later. The exact executable version used for the released fit is [not in artifacts]. The Shade plugin at 3.5.0 bundles the standalone CLI. The exec plugin at 3.2.0 runs phase entry points with their dependencies. A single application entry point for all operations would force a model-training run to depend on web startup.

**Next.js 14.2.18** provides the web application framework and its route structure [51]. The dashboard can expose related but distinct views of the same evidence. The print-oriented report and the interactive customer index have different presentation needs while depending on a common API. Maintaining a separate statistical calculation inside each route would make reconciliation harder.

**React 18.3.1** and the matching React DOM version render the views and update them when a user selects a new dimension or page. Reusable components keep labels and formats consistent. Changing the selected bar changes the question shown to the reader. It does not initiate a new model fit or change an account's assignment [51].

**TypeScript 5.6.3** describes request and response shapes during development [58]. A typed field helps distinguish a numeric fraction from a formatted percentage. Type checking operates on program declarations. Incoming JSON also needs a runtime check before code relies on those declarations.

**Tailwind CSS 3.4.14** styles the dashboard using shared utility classes [56]. Layout and typography can differ between a screen for comparison and a printed page without changing the metric values supplied to either. Shared style conventions reduce the risk of making a secondary measure visually indistinguishable from the primary decision metric.

**Radix UI** supplies versioned primitives beneath the interface. The manifest pins Accordion 1.2.1, Dialog 1.1.2, Label 2.1.0, Select 2.1.2, Slot 1.1.0, Tabs 1.1.1, and Tooltip 1.1.4. These are individual packages. A single umbrella version would describe none of their installations accurately. Selection controls and dialogs give readers access to detail while preserving the surrounding analytical context.

**TanStack Query 5.59.16** manages server-state retrieval and caching [57]. A query for a subgroup and a query for an entire portfolio require different parameters even when the response fields have the same types. Keeping retrieval state separate from presentation makes the requested population visible to the application.

**TanStack Table 8.20.5** supports tabular interaction. The customer index organizes individual records, while the report comparison organizes models and metrics. Sorting displayed records is a presentation operation. It does not establish that the first visible account is representative of every client meeting the server-side filter.

**Recharts 2.12.7** turns structured values into plots [52]. A chart of class counts and a chart of conditional default rates can share graphical elements while requiring entirely different labels and scales. Preserving numeric values until rendering allows a chart and its accompanying table to agree at the stated display precision.

**Axios 1.7.7** supports HTTP transport between the web client and Spring. Transport helps identify whether a request succeeded. It cannot establish whether a numeric field represents a count, fraction, or percentage. That meaning comes from the API contract and the view that consumes the response.

**Zod 3.23.8** describes runtime schemas. A response can parse as JSON while still lacking a field required for display. The validation boundary helps catch this mismatch before a chart interprets a missing count as evidence of an empty group. The response samples preserve concrete examples of the intended shapes.

**react-hook-form 7.53.2** manages prediction-form fields. The package manifest pairs it with resolver support at 3.9.1. Form state can retain an account's entries while validation identifies a value requiring correction. The backend remains responsible for validating the submitted history before constructing Weka inputs.

**Playwright 1.48.2** provides browser-level checks, with axe integration at 4.10.1 for accessibility checks. These tests exercise the application as a reader encounters it. An API response alone cannot establish whether the intended label reaches the screen or whether a user can reach a control from the keyboard.

**Lighthouse CI 0.14.0** supports repeatable browser audits. It concerns the web page as delivered, including presentation and loading behavior. The model's elapsed prediction time in Table 22 measures a different workload. A browser performance claim would require its own saved audit and run conditions.

**pnpm** installs frontend dependencies from the lockfile, with Corepack used by the project commands. The manifest requires Node.js 20 or later. It omits `packageManager`, so the pnpm version is [not in artifacts]. A frozen lockfile constrains dependency resolution across installations. It does not timestamp which installation produced a particular screenshot.

**Docker Compose** describes PostgreSQL and the optional administration interface with a named volume, service ports, and initialization scripts [53]. The file declares Compose format 3.9. Its format number identifies the configuration, while the installed Compose executable version is [not in artifacts]. The H2 profile supports a demonstration without starting this stack. The persistent alternative retains database state across process restarts.

The frontend manifest also pins supporting tools. PostCSS 8.4.47 and Autoprefixer 10.4.20 process styles. ESLint 8.57.1 and Prettier 3.3.3 check or format source. Lucide React 0.453.0 supplies icons, next-themes 0.4.3 manages theme selection, and Sonner 1.7.0 supplies notifications. These versions describe the presentation and development environment. None enters the saved Weka classifier options.

### 3.2.5 Data mining pipeline

<a id="table-8"></a>

**Table 8. Offline phase inputs and principal outputs.**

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

### 3.2.6 API implementation

<a id="table-9"></a>

**Table 9. HTTP endpoints listed in the API specification.**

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

Figure 9 identifies the five persistent entities and the cluster identifiers that link customer and prediction records to a persona.

<a id="figure-9"></a>

![Relational data model used by the demo and production profiles.](figures/diagrams/fig-data-model.png)

*Figure 9. Relational data model used by the demo and production profiles.*

EDA routes also require the reader to identify the requested dimension. The distribution route describes counts over a field. The default-by route returns outcomes within each group. A large histogram bar indicates many observations. A high default-rate bar indicates a large proportion within that group. The correlation and PCA routes summarize relationships among measurements. The mining-report route assembles those results alongside methodology and evaluation for the report pages.

### 3.2.7 Dashboard implementation and demonstration

The overview presents the portfolio denominator and class balance. EDA lets the reader change dimensions. The clusters page exposes group profiles and their population shares. Customers provides the record-level drill-down. Rules and sequences use separate views because a conjunction within an account differs from a chronological pattern. Insights connects a finding with its evidence and a suggested review action. Predict submits a statement history to the fitted service.

<a id="figure-10"></a>

![Dashboard overview with portfolio totals and repayment evidence.](images/dashboard-overview.png)

*Figure 10. Dashboard overview with portfolio totals and repayment evidence.*

The pipeline page explains execution order. The mining report collects model comparison, methodology, and evidence in a navigable document. The paper route provides a print-oriented view. Chart captions name the population, measure, or comparison where space permits. Category labels translate status codes into financial terms. Counts beside rates help a reader distinguish a common pattern from a high percentage in a small group.

<a id="figure-11"></a>

![Dashboard pipeline view linking processing stages to their outputs.](images/dashboard-pipeline.png)

*Figure 11. Dashboard pipeline view linking processing stages to their outputs.*

The design uses the portfolio rate as a visible reference for default comparisons. Detailed tables support inspection of values that would be hard to read from chart geometry alone. Report figures retain the numbering inside the original dashboard export. The captions and figure list in this document number those exports in reading order.

The EDA screen displays the distribution of a selected variable and summaries by outcome. A reviewer can see where many accounts occur and compare the scales of the two classes. Moving to the customer page changes the unit from an aggregate bin to an account. The visible page offers examples from the portfolio. The complete population count remains the denominator for portfolio claims.

<a id="figure-12"></a>

![Exploratory dashboard showing a credit-limit distribution split by outcome.](images/dashboard-eda.png)

*Figure 12. Exploratory dashboard showing a credit-limit distribution split by outcome.*

The outcome split in Figure 12 helps distinguish a populous credit-limit band from a band with an unusually high default rate. The reader first checks the selected variable and the bin boundaries. A prevalence comparison then needs the outcome counts within each band. Looking only at the largest group of defaults would favor bands containing many clients of either outcome.

<a id="figure-13"></a>

![Customer index with account attributes, persona labels, and pagination.](images/dashboard-customers.png)

*Figure 13. Customer index with account attributes, persona labels, and pagination.*

Figure 13 gives the reader a route from a portfolio summary to its constituent accounts. The limit, repayment fields, and persona refer to individual clients on the current page. Moving through pages changes the visible records. A claim about an entire persona still requires the persona total and outcomes in Table 14.

The rule view presents the base condition and available combinations. The sequence view instead places events in billing order and contrasts the two outcome groups. Reading them side by side illustrates the difference between the probability of an outcome under a condition and the prevalence of a history among clients with that outcome.

<a id="figure-14"></a>

![Rules dashboard comparing conditions and their refinements.](images/dashboard-rules.png)

*Figure 14. Rules dashboard comparing conditions and their refinements.*

Figure 14 organizes overlapping rules into families. Start at the base condition and then inspect the added restriction. A higher confidence after refinement describes a narrower population. Reading the support beside it prevents a small, high-confidence group from being mistaken for a broad review policy.

<a id="figure-15"></a>

![Sequences dashboard comparing pattern support across outcome groups.](images/dashboard-sequences.png)

*Figure 15. Sequences dashboard comparing pattern support across outcome groups.*

Figure 15 places the repayment story alongside its two outcome-group supports. Read each step in billing order before comparing the bars. An item occurring with a delay has a different meaning from an item occurring after it. The support denominator stays within each outcome group as the selected story changes.

The insights page connects a reported rate to comparison groups and a proposed review action. The prediction form accepts an individual history. Its captured initial state illustrates the inputs a user supplies before requesting a score. It does not document a completed inference or its latency.

<a id="figure-16"></a>

![Insights dashboard with observed group rates and their portfolio reference.](images/dashboard-insights.png)

*Figure 16. Insights dashboard with observed group rates and their portfolio reference.*

Figure 16 exposes the evidence behind an insight and the portfolio comparison used to explain it. A reviewer can check the baseline, subgroup rate, and population before interpreting the recommendation. The card documents an observed difference. Its recommended action would require a separate study to establish a benefit.

<a id="figure-17"></a>

![Prediction form showing account attributes and monthly input fields.](images/dashboard-predict.png)

*Figure 17. Prediction form showing account attributes and monthly input fields.*

Figure 17 shows where the predictor receives the limit and the monthly histories. The status, bill, and payment inputs must refer to the same client in the displayed month order. The saved response sample provides a separate example of the fields returned after submission. It is the response, rather than the empty form, that identifies the classifier used.

### 3.2.8 Prediction service and CLI

The prediction route accepts a client's limit, demographic attributes, six statuses, six bills, and six payments. It validates the request and reconstructs the fitted schema and engineered features. The contract requires a positive limit and nonnegative payments. It permits negative bills because a credit balance is valid. Those distinctions reproduce the financial meaning of the preparation stage at the point of inference.

The response reports the estimated default probability, decision label, engineered risk tier, cluster, feature information, recommendation, and model name. The fields answer different questions. A High tier can follow deterministically from recent arrears, while a model score also reflects other predictors. The feature ranking describes the model's sensitivity to permutation on held-out data. It cannot identify the change that would reverse an individual client's outcome.

The CLI exposes preprocessing, training, prediction, evaluation, and sequence mining. Batch prediction writes row-level outputs from a compatible ARFF file. Evaluation compares predictions with labels and writes aggregate performance. This distinction matters when a user has inputs but no outcomes yet. The user can produce scores immediately and measure actual error only after the corresponding labels exist.

### 3.2.9 Reproducibility

The repository supplies setup and training helpers, phase-specific Maven entry points, and the packaged CLI. Seed 42 fixes the stratified split. The clustering artifact records individual restart seeds and the retained seed. Saved metadata distinguish the date of a model evaluation from the date of a later descriptive artifact. File paths alone cannot guarantee that separately regenerated inputs and models are compatible.

The backend gate runs the Maven tests. Frontend checks cover type checking, lint, a production build, and browser tests. These checks concern implementation behavior. They do not substitute for evaluating discrimination or verifying the counts in a report. Conversely, reproducing a classification score does not test navigation, error presentation, or rendering.

The submission builder packages the academic demonstration. Its normal PDF path renders the web report, stages code, and creates an archive. The Markdown manuscript provides an editable written report for separate conversion. Reproducing the web package and typesetting this manuscript are distinct operations. Appendix A provides commands in working-directory context so a reviewer can choose the intended operation.

### 3.2.10 Challenges faced during implementation

**Class imbalance.** Defaults account for 22.1% of the cleaned cohort. A model can therefore score well on accuracy while missing most clients who default. Section 1.2 defines the problem, and Section 4.1.1 describes the two treatments compared for the minority class.

**Fitting supervised filters.** Applying SMOTE before cross-validation would let the supervised filter see clients reserved for validation. The program puts it inside Weka's `FilteredClassifier` so that each fold fits the filter on its own training cases (Sections 2.3.3 and 3.2.2).

**Undocumented category codes.** An integer in an education or marriage field can be present even when the source provides no meaning for it. The CSV conversion maps these codes to Other. Sections 2.1.3 and 2.2.1 explain what information survives that conversion.

**Ordered payment histories.** The generalizedSequentialPatterns package, version 1.0.1, provides GSP. The project also needs an adapter that accepts the absent April payment item. Section 3.2.2 identifies the package and Java entry point, and Section 4.1.8 explains the mining procedure.

**SMOTE runtime.** Logistic regression took 540 ms to build and 5,456 ms to cross-validate at baseline. With SMOTE, those times rose to 29,976 ms and 247,438 ms. Section 5.1.7 records both operations separately from holdout prediction.

**Tracing anomaly flags.** The phase-6 rule description mentions a Z-score condition. Reproducing the published set requires tracing the client identifiers written by the phase-2 code. Section 4.1.6 gives the implemented rule and explains the difference.

## 3.3 Results

The baseline forest has the highest test accuracy and precision for default among the listed variants. Among the four baseline classifiers, Naive Bayes detects the largest fraction of defaults. The table shows performance before oversampling or cost-sensitive fitting, with precision, recall and F1 measured for the default class.

<a id="table-10"></a>

**Table 10. Initial results of the four baseline classifiers on the holdout.**

| Variant | Test accuracy | Test precision | Test recall | Test F1 | Build (ms) | Holdout predict (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| J48 baseline | 0.805 | 0.603 | 0.349 | 0.442 | 959 | 4 |
| RandomForest baseline | 0.821 | 0.668 | 0.379 | 0.483 | 5,996 | 628 |
| NaiveBayes baseline | 0.759 | 0.465 | 0.594 | 0.521 | 46 | 26 |
| Logistic baseline | 0.815 | 0.654 | 0.346 | 0.453 | 540 | 5 |

Section 4.2.1 compares these starting points with the SMOTE and cost-sensitive variants. Section 5.1 gives the training-fold results used for selection and the full evaluation of the fitted models.

# 4 Improvement of Results

## 4.1 Methodology

### 4.1.1 Handling class imbalance: SMOTE and cost-sensitive learning

Each algorithm has a baseline and a SMOTE variant. SMOTE selects minority neighbors and creates synthetic training examples [7]. The recorded filter uses five neighbors and a 100% oversampling setting. Applying it to the full training set adds 5,304 minority records, producing 29,276 training instances. The validation and holdout clients remain real observations. All test metrics refer to the original class distribution.

J48 and random forest also have cost-sensitive variants. The loss matrix assigns five units to a false negative and one to a false positive. Correct decisions have zero loss. This expresses the experimental preference for identifying missed defaults. It does not estimate a lender's losses in NT$. A real loss calculation would also require exposure, recovery, operational costs, and an account of the action taken.

**Principle of oversampling.** For numeric coordinates, SMOTE constructs a synthetic training observation between a minority instance and one of its minority neighbors [7, 59]:

$$
x_{\mathrm{new}}=x_i+\lambda(x_{\mathrm{nn}}-x_i),\qquad 0\leq\lambda\leq1.
$$

For a payment-ratio coordinate with endpoint values $r$ and $s$, the synthetic coordinate is $r+\lambda(s-r)$. Equal endpoints keep the same value throughout the interval. Distinct endpoints yield an intermediate ratio. The realized neighbor pair and interpolation draw for an individual synthetic row are [not in artifacts]. The example applies to numeric attributes. A nominal category cannot be obtained by taking a fractional step between category labels. The Weka package handles nominal values within the neighbor-based procedure [59]. An engineered numeric summary in a synthetic row can also lose its exact algebraic relation to other fields. The example consequently represents a training construction, not another observed customer.

The filter uses five neighbors and requests 100% additional minority instances. The increase is relative to the minority count. It neither doubles all training records nor guarantees equal numbers in each class. For each validation fold, the fitted wrapper sees only its fitting clients when constructing neighbors. The full-training row count in the split artifact describes the final fitting population after oversampling. Reusing those extra rows as if they were distinct validation cases would allow evidence from a real account to occur on both sides of the assessment [7, 10].

**Principle of cost-sensitive fitting.** With rows denoting actual No and Yes and columns denoting predicted No and Yes, the loss matrix is

$$
C=\begin{pmatrix}0&1\\5&0\end{pmatrix}.
$$

For a missed observed default the applicable entry is the lower left, with loss five. A false alert uses the upper right, with loss one. In binary reweighting the relative class weight derives from the cost of being wrong about that class [17]. Weka can normalize weights while preserving their ratio. The factory sets expected-cost minimization to false. The forest learns from cost-adjusted training instances and supplies its usual classification decision at prediction. Applying the matrix again to the predicted distribution would implement a different decision rule. The observed change in false alerts and misses therefore belongs to this particular training treatment [3, 4, 17].

### 4.1.2 K-means clustering

Figure 18 distinguishes the cluster-count sweep from the retained fit and traces both inputs to the anomaly rule.

<a id="figure-18"></a>

![Clustering and anomaly detection flow with the two conditions that produce the published anomaly set.](figures/diagrams/fig-clustering-anomaly.png)

*Figure 18. Clustering and anomaly detection flow with the two conditions that produce the published anomaly set.*

K-means assigns each client to its nearest center in the normalized feature space [11]. It updates each center from its assigned records. The objective minimizes the within-cluster sum of squared distances (WCSS). The feature set includes latest and average utilization, payment ratio, late-month count, worst delay, bill trend, limit, and age. The fitting stage excludes the next-month outcome. Observed default rates annotate groups after assignment.

**Principle of centroid fitting.** For normalized client vectors $z_i$, assignments $g_i$, and centers $m_h$, the objective is [11, 40]

$$
J=\sum_i\|z_i-m_{g_i}\|_2^2.
$$

Given fixed centers, a client goes to the closest center in Euclidean distance. Given fixed assignments, each center moves to the coordinate means of its clients. For example, a client at its assigned center adds zero to $J$. A client displaced only on average utilization adds the squared difference on that normalized coordinate. The same displacement in original units could carry a different weight because the variables have different ranges. Alternating assignment and center updates seeks a local solution. A low objective describes compactness for the selected representation. It supplies no independent evidence that four natural kinds of borrower exist [42].

For the final refit, K-means++ spreads the initial centers using squared distance [19]. After a center has been placed, let $D_i$ be the distance from client $i$ to its closest chosen center. The probability of drawing that client next is proportional to $D_i^2$. For two candidates at distances $a$ and $b$, their relative weights are $a^2$ and $b^2$. A point already at a center has no additional spacing value while a distinct point remains available. The ten recorded restarts repeat that initialization and fitting at the chosen count. Comparing their final objectives chooses the representative fit without consulting default outcomes.

### 4.1.3 Choosing the number of clusters

The sweep evaluates candidate counts from two through eight with random initialization and seed 42. WCSS summarizes compactness. It generally decreases as the procedure adds centers. Silhouette compares a client's cohesion within its group to its separation from another group. The maximum silhouette and the most interpretable business partition can occur at different counts.

The project selected four personas, then refitted with ten K-means++ restarts and retained the fit with the lowest WCSS. The restart step addresses sensitivity to the initial placement of centers. It does not select a new cluster count. The sweep and final fit have separate scores. Section 4.2.2 presents both to avoid attributing the final result to the initial random fit.

**Principle of choosing a count.** An elbow plot examines the improvement $J(k)-J(k+1)$ as the number of groups increases [41]. For example, the four-center and five-center fits in Table 13 contribute $2020.65-1846.03$ to this comparison. The direction of improvement alone cannot determine a count, since additional centers offer additional flexibility. The reader looks for a reduction in the marginal improvement and examines which distinctions the new centers make possible.

For a client with mean within-cluster distance $a$ and smallest mean distance to another cluster $b$, silhouette is $s=(b-a)/\max(a,b)$ [20]. Equal positive distances give zero. When $a$ is smaller, the assigned group fits better by this criterion. The project uses a sampled distance calculation for the sweep. The best silhouette occurs at two groups, where the larger group combines many distinct accounts. Four centers retain interpretable distinctions among nonlate borrowers and clients with different degrees of delay. This choice is explicit in the saved reason. The score describes the price of that choice in separation without turning a label into a statistical optimum.

### 4.1.4 PCA projection

Principal component analysis projects the eight numeric measurements onto axes of decreasing variance. Weka standardizes the normalized features for its correlation-based PCA. Each exported point retains its client key and cluster assignment. The projection offers a visual check on separation and overlap. The cluster fit uses the full input space. Distance in the two-dimensional display omits variation along the remaining axes.

**Principle of projection.** Standardize each included coordinate as $z_{ij}=(x_{ij}-\bar{x}_j)/s_j$ before correlation-based PCA. A client exactly at the mean utilization has a zero contribution from that standardized coordinate. Let $v_h$ denote an eigenvector of the correlation matrix with eigenvalue $\lambda_h$. The displayed coordinate is $z_i^\top v_h$ and its share of total variance is $\lambda_h/\sum_j\lambda_j$ [21, 43]. For the saved projection, the first coordinate explains 37.6% on this total-space scale. A share calculated using only the displayed components would use a smaller denominator. The saved metadata distinguish those quantities.

### 4.1.5 Association rules

Apriori searches for frequent item combinations in discretized records [8]. Let $A$ denote the antecedent and $Y$ the specified outcome. Support is $n(A,Y)/N$. Confidence is $n(A,Y)/n(A)$. Lift divides confidence by $n(Y)/N$. High confidence is easier to attain for the common non-default outcome. Lift places the result on the appropriate outcome-specific scale.

CreditMiner uses separate passes for default and non-default rules. For default, the recorded minima are 1% support, 30% confidence, and 1.25 lift. For non-default, they are 2% support, 82% confidence, and 1.05 lift. Fixed bands represent delay, utilization, and payments. The rule matrix uses an undefined payment-ratio category when positive original bills supply no denominator. The mining workflow excludes that condition from reported rules.

A family groups a basic condition with rules that add a modifier. For example, an additional utilization band narrows a group defined by its maximum delay. A modifier's percentage-point uplift compares its confidence with the family base confidence. A narrower condition can raise confidence and reduce coverage at the same time. The family display keeps both quantities visible. A family can also contain qualifying combinations without a qualifying base rule.

**Principle of the rule measures.** Take a latest statement at least three months late as the antecedent and default as the consequent. Table 4 gives the required counts. The joint support is $333/29965$, the confidence is $333/463$, and the lift is $(333/463)/(6630/29965)$. Table 16 reports 1.1%, 71.9%, and 3.25 respectively. The same numerator appears in the first two fractions but the questions differ. Support measures the portfolio share both late and in default. Confidence restricts attention to the clients already in the delay band. Lift compares that confidence with default prevalence in the cleaned cohort [8, 45, 46].

Apriori uses the fact that every superset of an infrequent itemset is also infrequent at the same support threshold. For example, a rule requiring both a particular delay and a utilization band cannot match more clients than the delay condition alone. This provides a pruning rule for support, while confidence can increase or decrease under refinement. The service measures qualifying conditions on the original prepared accounts. Its outcome-specific thresholds explain why a rule for the common repayment class needs particularly high confidence before entering the catalogue.

### 4.1.6 Anomaly detection

The multivariate screen measures distance from each client to the assigned center. A mild flag uses the mean distance plus one standard deviation. A strong flag uses the mean plus two standard deviations. The final anomaly requires a strong distance flag and a marginal outlier flag from preparation. This intersection focuses attention on records unusual under both descriptions.

Distance ranks atypical behavior in the selected features. It has no intrinsic direction toward default. An unusually large payment and a prolonged delay can both move a record away from its center. The analyst must inspect the measurements to interpret the flag. Without labeled anomalies, the exercise measures screen coverage and ranking, rather than precision for fraud or error detection.

**Principle of the combined flag.** Let $r_i$ be the distance to the assigned centroid and $M_i$ the recorded phase-2 marginal outlier flag. The published decision is

$$
A_i=\mathbf{1}[r_i>\mu_r+2\sigma_r]\mathbf{1}[M_i].
$$

The published 749 clients (2.5%) meet two conditions, $r_i>\mu_r+2\sigma_r$ and membership in the IQR-based identifier set saved in `phase2_outliers.json`. A client enters that set when any screened numeric value falls outside its column's IQR fences [26, 44]. The phase-6 artifact also names $Z>3$, but the code counts Z exceedances only for the column report. The saved mean is 0.2346 and the standard deviation is 0.1092. The mild and strong cutoffs are 0.3438 and 0.4531 at display precision. The sample customer's distance of 0.2348 falls below the strong cutoff despite its marginal flag. The count measures review volume. Detection accuracy requires labeled anomalies.

### 4.1.7 Sequence construction

The builder reads April first and ends with September. Every month contributes one status item. A status of -2 means no card use, -1 means paid in full, and zero means revolving. Positive values distinguish 1 month late, 2 months late, and 3 or more months late. This preserves the distinction between no card use and repayment in full. Grouping the largest delays limits fragmentation of infrequent histories.

April contains only a status item because the March bill is unavailable. For later months, the builder compares the current payment with the preceding month's bill. If that bill was zero or negative, nothing was due, whatever the client paid. For a positive bill, the three possibilities are no payment, a partial payment, or a payment that covers the bill. These categories express coverage of the observed previous bill.

Figure 19 follows the monthly itemsets into descriptive mining and the fold-local feature experiment.

<a id="figure-19"></a>

![Sequence construction from monthly statements and the GSP mining path that follows it.](figures/diagrams/fig-sequence-construction.png)

*Figure 19. Sequence construction from monthly statements and the GSP mining path that follows it.*

### 4.1.8 GSP pattern mining

GSP searches for ordered subsequences of monthly itemsets [9, 12]. Items within braces belong to one monthly observation. Successive braces impose temporal order and allow intervening observations. A client contributes at most once to the support of a given pattern, even if the pattern occurs repeatedly. Within-class support divides matching clients by clients in that class.

The minimum support is 0.10 separately in each outcome group. The artifact compares exact support in both groups for discovered patterns. A pattern that clears the threshold in one group can have low support in the other. Patterns frequent in both groups appear in both group counts. Adding the group counts therefore does not give the number of distinct patterns.

**Principle of sequence support.** Let $p=(E_1,\ldots,E_l)$ be a pattern of itemsets, and $H_i$ the history in chronological order. A match requires increasing month positions, with every item in $E_j$ present at its matched position. For outcome class $c$ the support is

$$
S_c(p)=\frac{\sum_{i:y_i=c}\mathbf{1}[p\text{ matches }H_i]}{|\{i:y_i=c\}|}.
$$

For example, a single step containing both a two-month delay and a partial payment has default-group support 47.5%. A history with those items in different months fails that same-step test. A pattern containing a delayed statement followed by no payment instead requires distinct positions and permits intervening months. Its default-group support is 42.1%. A second occurrence in the same account contributes no extra unit to the numerator [9, 47]. The class-specific denominator also explains why a pattern frequent among defaulters can still occur in many clients who repaid.

GSP builds longer candidates from frequent shorter patterns. Removing an item or step from a matching sequence leaves a shorter match, which justifies support-based pruning [9, 12]. A configured minimum applies within each class file. Combining discovered patterns requires identifying the same sequence across both searches and measuring its support in each population. The story catalogue groups related strings for readability. The exact encoded representative determines which client histories count. A reader can therefore interpret a story while retaining the ordered matching condition needed for reproduction.

### 4.1.9 Sequence feature experiment

The supervised experiment selects ten discriminative patterns and creates presence indicators. For holdout evaluation it selects patterns from training clients. During cross-validation it repeats selection within each fitting fold. This guards against choosing features because they separate the very outcomes used to validate them. The descriptive lists from the full cohort answer a different question and cannot replace fold-local selection.

The experiment compares baseline J48 and baseline random forest with and without the indicators. Other settings and split membership provide the comparison frame. The tested hypothesis concerns incremental prediction after the original and engineered predictors are present. Strong differences in descriptive support can coexist with small predictive gains if delay measurements already capture the same information.

## 4.2 Comparison of Results

### 4.2.1 Initial versus improved classifiers

<a id="table-11"></a>

**Table 11. Validation and holdout comparison for all classifier variants.**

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

<a id="figure-20"></a>

![Held-out default F1 and PR AUC for the ten classifier variants.](figures/mining-report-model-comparison-chart.png)

*Figure 20. Held-out default F1 and PR AUC for the ten classifier variants.*

The baseline forest has the highest test accuracy and precision for default among the listed variants. Its lower default recall explains why it loses under the selected objective. Naive Bayes with SMOTE finds a larger fraction of defaults but also produces more false alerts. There is no common ordering across all performance measures. The appropriate comparison depends on the consequence of an extra review relative to a missed default.

<a id="table-12"></a>

**Table 12. Holdout performance by class for the selected forest.**

|Class | Support | Precision | Recall | F1|
|--- | --- | --- | --- | ---|
|No | 4,667 | 0.869 | 0.857 | 0.863|
|Yes | 1,326 | 0.521 | 0.547 | 0.533|

The model identifies 54.7% of observed defaults. Of its 1,393 positive decisions, 725 correspond to observed defaults. The difference between these percentages reflects different denominators. For the non-default class, both precision and recall are higher. A support-weighted average would give greater weight to the larger non-default group and obscure the difficulty of the target task.

### 4.2.2 Clustering results

#### Choosing the number of clusters

<a id="table-13"></a>

**Table 13. Cluster-count sweep with random initialization.**

|k | WCSS | Silhouette|
|--- | --- | ---|
|2 | 2,843.49 | 0.4682|
|3 | 2,385.17 | 0.2433|
|4 | 2,020.65 | 0.2594|
|5 | 1,846.03 | 0.2461|
|6 | 1,569.10 | 0.2616|
|7 | 1,388.01 | 0.2611|
|8 | 1,274.03 | 0.2576|

Table 13 gives different answers under the two numerical criteria. The largest candidate count has the smallest squared error and the smallest candidate count has the highest silhouette. The retained count sits between them. This disagreement is informative because compactness rewards an additional center whenever it explains within-group variation. Silhouette also asks whether a client's next closest group remains distinct. The choice recorded in the artifact explicitly adds the requirement of interpretable repayment groups [19, 20, 41].

<a id="figure-21"></a>

![Within-cluster sum of squares across candidate cluster counts.](figures/mining-report-elbow-wcss.png)

*Figure 21. Within-cluster sum of squares across candidate cluster counts.*

Figure 21 shows a continuing decline across the tested counts. The slope between adjacent points gives the reduction in dispersion available from another center. It does not measure the reduction in missed defaults. A reader can ask whether an additional partition reveals a behavior that can be explained from the underlying statements. A decline alone supplies insufficient evidence for that interpretation [41, 42].

<a id="figure-22"></a>

![Silhouette across candidate fits, with the selected count marked.](figures/mining-report-silhouette.png)

*Figure 22. Silhouette across candidate fits, with the selected count marked.*

Two groups give the highest sweep silhouette, 0.4682, but the larger group contains about 82% of clients. The four-group sweep has silhouette 0.2594. It permits a distinction between occasional and persistent delays and between two lower-default behaviors. The final K-means++ refit retained seed 7, WCSS 2,006.95, and silhouette 0.2509. Lower WCSS in the refit does not guarantee higher silhouette, since the criteria summarize different aspects of the geometry.

#### General observations

<a id="table-14"></a>

**Table 14. Persona sizes and observed next-month outcomes, ordered by population share.**

|Persona | Clients | Share | Defaults | Default rate|
|--- | --- | --- | --- | ---|
|Persistent delayers | 2,589 | 8.6% | 1,658 | 64.0%|
|Occasional delayers | 6,555 | 21.9% | 2,420 | 36.9%|
|Transactors | 9,031 | 30.1% | 1,125 | 12.5%|
|Revolvers, never late | 11,790 | 39.3% | 1,427 | 12.1%|

A persona share divides its size by 29,965. For persistent delayers, 2,589 divided by 29,965 gives 8.6%. Its default rate instead divides the 1,658 defaults in that group by 2,589. Its share of portfolio defaults uses 6,630 as the denominator. The difference between these measures explains how a relatively small persona can account for a substantial share of all defaults.

#### Cluster centroids and persona profiles

<a id="table-15"></a>

**Table 15. Original-unit feature means at the four persona centers.**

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

The maximum-delay row averages the signed feature used in fitting. The personas dashboard also presents a human-readable longest delay with negative codes counted as zero before averaging. A negative centroid entry in Table 15 means that paid-full or unused states affected the average. It does not indicate that the typical client was a negative number of months late.

#### Cluster visualization (PCA)

The first component explains 37.6% of total feature variance and the second explains 20.4%. Together they explain 58.1% before rounding the individual shares. The artifact also reports shares relative to just the two exported components. Those shares sum to the full displayed plane by construction. Only the total-space measure answers how much of the original feature variation the plot preserves.

<a id="figure-23"></a>

![Dashboard persona view with cluster evidence and the PCA display.](images/dashboard-clusters.png)

*Figure 23. Dashboard persona view with cluster evidence and the PCA display.*

The point file covers all 29,965 cleaned clients. A viewer can follow a point's cluster identifier back to a persona and its centroid. Apparent overlap in the display is consistent with a moderate final silhouette. Clients can still differ along axes omitted from the plot. The projection supplies a visual interpretation of assignments already made in the larger space.

### 4.2.3 Association rules

The artifact contains 58 rules across 20 families, comprising 37 default and 21 non-default rules. Table 16 shows the condition that defines each family and the statistics of its base rule when present. The family count includes qualifying modifiers. The default family for exactly one late month contains qualifying combinations but lacks a standalone base rule. A dash in its base columns records that structural absence.

<a id="table-16"></a>

**Table 16. Apriori families, rule counts, and standalone base statistics.**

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

### 4.2.4 Anomalies

The marginal screen flags 16,855 clients. The centroid screen records 3,052 mild outliers and 995 strong outliers. Their distance thresholds are 0.3438 and 0.4531, respectively. The intersection of the strong and marginal screens contains 749 clients, or 2.5% of the cohort. The saved distance distribution has mean 0.2346 and standard deviation 0.1092. The threshold fields preserve the values calculated before display rounding.

A reviewer can sort the intersection by distance, then inspect the underlying source amounts and the nearest persona. A large distance in a lower-default persona can still deserve data inspection. Conversely, a typical persistent delayer can be near its own center despite elevated group default. Distance and risk therefore require separate columns and separate interpretations.

### 4.2.5 Sequence patterns

At minimum within-group support 0.10, GSP finds 1,105 patterns in the default group and 822 in the non-default group. The combined artifact contains 1,247 distinct pattern entries. Table 17 follows the dashboard order and gives one representative pattern per story family. Support is the share of clients in each outcome group whose history matches that pattern. Each client counts once, even if the pattern repeats.

<a id="table-17"></a>

**Table 17. Repayment story families, representative patterns, and support by outcome.**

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

Table 17 permits a like-for-like comparison by reading across one row. The two-month-delay and partial-payment combination has the largest displayed prevalence ratio among the default-associated representatives. Within the non-default stories, covering a bill appears more often among clients who repaid, yet some future defaulters also exhibit it. An analyst can use these differences to ask which statements deserve inspection. A within-class frequency cannot identify the individual accounts a classifier would flag.

How items are coded, from April through September:

- Statement status: `NO_USE` - no card use, `PAID_FULL` - paid in full, `REVOLVING` - revolving.
- Late status: `LATE_1` - 1 month late, `LATE_2` - 2 months late, `LATE_3PLUS` - 3+ months late.
- Payment against the preceding bill: `NONE` - no payment, `PARTIAL` - partial payment, `COVERED` - payment covers the bill, `NO_BALANCE` - nothing due. April has no payment item because the March bill is unavailable.
- A plus sign joins events in the same statement. "Then" marks a later statement and allows gaps. A multiplier after a step gives the number of repetitions.

<a id="figure-24"></a>

![Support in each outcome group for the highest-ranked default-associated sequences.](figures/report-paper-paper-sequence-support.png)

*Figure 24. Support in each outcome group for the highest-ranked default-associated sequences.*

2 months late in at least one statement: 58.1% of defaulters vs 19.1% of non-defaulters (3.0x). For the story that pairs a two-month delay with a partial payment, both events occur on the same statement. The story that pairs a two-month delay with a later missed payment depends on their order. Among non-defaulters, the representative patterns include both repeated revolving balances and bills paid in full.

### 4.2.6 Classifiers with and without sequence indicators

<a id="table-18"></a>

**Table 18. Baseline classifiers with and without fold-local sequence indicators.**

|Algorithm | Features | CV F1 | Test F1 | Test ROC AUC | Test PR AUC|
|--- | --- | --- | --- | --- | ---|
|Decision tree (J48) | Baseline predictors | 0.432 | 0.442 | 0.641 | 0.387|
|Decision tree (J48) | Baseline predictors and sequence indicators | 0.430 | 0.434 | 0.623 | 0.375|
|Random forest | Baseline predictors | 0.475 | 0.483 | 0.775 | 0.558|
|Random forest | Baseline predictors and sequence indicators | 0.475 | 0.500 | 0.776 | 0.557|

The forest's holdout F1 rises from 0.483 to 0.500 with sequence indicators, but its validation F1 remains 0.475 at displayed precision. The tree loses holdout F1, from 0.442 to 0.434. Pattern selection itself takes 96,299 ms in the recorded experiment. The evidence supports keeping the sequences for interpretation. It gives limited support for introducing them into the selected production-style prediction path, which uses a different forest variant.

# 5 Model Evaluation

## 5.1 Performance Metrics

### 5.1.1 Evaluation protocol

Ten-fold stratified cross-validation on the training set supplies the selection metrics [10]. The holdout supplies a separate confusion matrix, per-class metrics, ROC coordinates, and precision-recall coordinates. Accuracy divides correct decisions by all decisions. F1 is the harmonic mean of precision and recall. Cohen's kappa adjusts observed agreement for agreement expected from observed and predicted class margins.

ROC AUC measures the ranking of positive versus negative examples across thresholds. The precision-recall curve describes the purity of the positive queue at different levels of coverage. Its prevalence reference uses the default share in the evaluation population. Neither curve fixes the cost of a decision. Neither alone establishes that a reported probability matches the observed frequency at that score.

Permutation importance measures mean holdout ROC AUC loss after shuffling one predictor column five times, with seed 42. The artifact also records F1 changes and the population standard deviation across shuffles. The analysis measures reliance of the fitted model on the recorded feature under that perturbation. Shared information across predictors and implausible shuffled combinations limit causal interpretation.

Runtime evidence separates model construction, cross-validation, and batch holdout prediction. Microseconds per record divide batch prediction time by the number of scored clients. These measurements characterize the saved training experiment. They exclude browser rendering, network transit, database activity, and peak concurrent load. A service latency claim would require a separate request-level benchmark.

**Principle of stratified evaluation.** With ten folds, each training client contributes a prediction from a model that did not fit that client's label [10]. Stratification distributes the two labels across folds to approximate their proportions in training. The seed 42 fixes the shuffling used by the evaluation. For example, when a client appears in the validation fold, the wrapper derives its scaling parameters and any minority neighbors from the other folds. The client enters later full-training fitting only after its validation prediction has served its purpose. The held-out test clients play neither role during model selection.

Let $TP$, $FP$, $FN$, and $TN$ denote counts for the positive class Yes. Precision is $TP/(TP+FP)$, recall is $TP/(TP+FN)$, and their harmonic mean is $2TP/(2TP+FP+FN)$. For the baseline forest these expressions give $502/(502+250)$, $502/(502+824)$, and $2(502)/(2(502)+250+824)$. They round to 0.668, 0.379, and 0.483. Most of its alerts identify defaults, but it leaves most defaults outside the positive queue. A different threshold could produce another confusion matrix for the same scores. Here the example refers to the recorded decisions only [23, 24].

**Principle of chance-corrected agreement.** Write $p_o$ for observed agreement and $p_e$ for agreement expected if actual and predicted labels had their observed margins but were independent [22]. For the same baseline forest, $p_o=(4417+502)/5993=0.8208$ to four decimal places. The two chance-agreement terms are

$$
p_e=\frac{4417+824}{5993}\frac{4417+250}{5993}
+\frac{250+502}{5993}\frac{824+502}{5993}
\approx 0.7088.
$$

The first product pairs the predicted No margin with the actual No margin. The second does the same for Yes. Substituting the unrounded fractions gives $\kappa=(p_o-p_e)/(1-p_e)\approx(0.8208-0.7088)/(1-0.7088)\approx0.385$. This value belongs to the baseline forest. Its large negative-class margin already allows considerable agreement under independence. The selected cost-sensitive forest has different margins and its own kappa in Table 20.

**Principle of the curves.** As a score threshold falls, recall increases whenever another observed default enters the queue. In ROC space the horizontal coordinate is $FP/(FP+TN)$. The vertical coordinate is $TP/(TP+FN)$ [23]. At the baseline operating point the fractions are $250/(250+4417)$ and $502/(502+824)$. The ROC area also estimates the probability that a random default ranks above a random repayment, giving half credit to tied scores. The selected forest's 0.777 refers to that ordering across the held-out clients. It has no immediate interpretation as the fraction of flagged accounts that will default.

In precision-recall space the horizontal coordinate is recall and the vertical coordinate is precision [24]. At the baseline decision point this is the pair $(0.379,0.668)$. For adjacent thresholds $t_k,t_{k+1}$ ordered by increasing $x$, the trapezoid contributes $(x_{k+1}-x_k)(y_k+y_{k+1})/2$. Summing over $k$ gives the area under the line segments. For ROC AUC, sum these contributions with $x$ as FPR and $y$ as TPR [23]. For one classifier, two adjacent points $(x_k,y_k)$ and $(x_{k+1},y_{k+1})$ of its saved rocCurve contribute $(x_{k+1}-x_k)(y_k+y_{k+1})/2$; operating points of different models never combine. For a linearly joined PR plot the same geometry uses recall and precision [24]. Weka's ThresholdCurve computes the reported PR area as $\sum_k(x_{k+1}-x_k)y_{k+1}$ in increasing recall order. The prevalence reference on the figure corresponds to an uninformative ranking in this population.

### 5.1.2 Ten-fold cross-validation metrics for all models

These are the selection-stage measurements from ten stratified folds on the training partition, using seed 42. Accuracy and kappa summarize agreement across both classes. Precision, recall, F1 and ROC AUC use Yes as the positive class. Each row pairs those cross-validation scores with the recorded time to fit once on all training clients, to complete cross-validation, and to score the holdout, respectively.

<a id="table-19"></a>

**Table 19. Ten-fold cross-validation metrics and recorded runtimes for all classifier variants.**

| Variant | CV accuracy | CV precision | CV recall | CV F1 | CV kappa | CV ROC AUC | Build (ms) | CV (ms) | Predict (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| J48 baseline | 0.801 | 0.585 | 0.343 | 0.432 | 0.321 | 0.634 | 959 | 8,979 | 4 |
| J48 SMOTE | 0.776 | 0.493 | 0.410 | 0.448 | 0.309 | 0.656 | 18,743 | 154,027 | 6 |
| RandomForest baseline | 0.816 | 0.644 | 0.376 | 0.475 | 0.372 | 0.766 | 5,996 | 54,526 | 628 |
| RandomForest SMOTE | 0.813 | 0.617 | 0.404 | 0.488 | 0.380 | 0.763 | 25,144 | 205,116 | 617 |
| NaiveBayes baseline | 0.760 | 0.466 | 0.573 | 0.514 | 0.357 | 0.736 | 46 | 622 | 26 |
| NaiveBayes SMOTE | 0.717 | 0.410 | 0.639 | 0.499 | 0.315 | 0.731 | 28,819 | 190,959 | 28 |
| Logistic baseline | 0.810 | 0.637 | 0.328 | 0.433 | 0.332 | 0.761 | 540 | 5,456 | 5 |
| Logistic SMOTE | 0.791 | 0.530 | 0.513 | 0.521 | 0.388 | 0.752 | 29,976 | 247,438 | 10 |
| J48 cost-sensitive | 0.694 | 0.379 | 0.605 | 0.466 | 0.267 | 0.671 | 2,834 | 18,522 | 9 |
| RandomForest cost-sensitive | 0.786 | 0.516 | 0.537 | 0.526 | 0.388 | 0.769 | 10,047 | 76,401 | 704 |

The cost-sensitive forest leads on training-fold default F1. Sections 5.1.3-5.1.7 examine the holdout through error counts, agreement, curves, permutation importance and scoring time. The holdout prediction time shown here measures the batch call after fitting.

### 5.1.3 Confusion matrices

<a id="table-20"></a>

**Table 20. Holdout error counts for all variants.**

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

Table 20 lets the reader compare the absolute costs of a queue. Baseline logistic regression produces the fewest false alerts, 243, but misses 867 defaults. Naive Bayes with SMOTE misses the fewest defaults, 451, while flagging 1,311 clients who repaid. Neither extreme wins the cross-validation F1 comparison. An issuer can inspect these alternatives to see how a preference for a short queue or broad coverage changes the burden of review [17, 24].

<a id="figure-25"></a>

![Selected random forest confusion matrix on the held-out clients.](figures/report-paper-paper-best-confusion.png)

*Figure 25. Selected random forest confusion matrix on the held-out clients.*

Rows in the source matrix denote actual class and columns denote predicted class, both ordered No then Yes. The selected forest correctly identifies 725 defaults and misses 601. Its other 668 positive decisions refer to clients who repaid. Thus a review process that acted on every positive label would inspect 1,393 clients. An observed correct alert establishes detection in this sample. It does not establish that an intervention would avert a default.

The baseline forest identifies 502 defaults with 250 false alerts. Moving to the cost-sensitive forest identifies 223 additional defaults and adds 418 false alerts in aggregate. The difference compares totals from the same test population. A paired analysis of which individual decisions changed would require aligned row-level predictions. Aggregate counts cannot establish that every correctly flagged baseline client remained flagged.

### 5.1.4 Kappa statistic

Cohen's kappa equals the difference between observed and expected agreement divided by the agreement available beyond chance. The expected value comes from the model's predicted margins and the actual class margins. For the selected forest, holdout kappa is 0.397. Table 20 gives kappa alongside the counts used to interpret it. A model that rarely predicts default can achieve substantial accuracy through the large non-default margin. Kappa addresses that aspect of agreement, while default F1 directly measures positive decisions.

### 5.1.5 ROC and PR

<a id="figure-26"></a>

![ROC curves for the four canonical model variants on the holdout.](figures/report-paper-paper-roc-curves.png)

*Figure 26. ROC curves for the four canonical model variants on the holdout.*

In Figure 26 the operating threshold varies along each curve. An analyst with a maximum tolerable false-positive rate would read vertically at that rate and compare the corresponding default recalls [23]. The overall area need not identify the best curve in that particular region. Table 11 gives the cost-sensitive forest the highest holdout ROC area among the candidates. The baseline tree has the lowest area. Neither number determines a feasible alert volume without choosing a threshold.

<a id="figure-27"></a>

![Precision-recall curves with the default prevalence as a reference.](figures/report-paper-paper-pr-curves.png)

*Figure 27. Precision-recall curves with the default prevalence as a reference.*

The selected forest achieves holdout ROC AUC 0.777 and PR AUC 0.550. ROC AUC describes pairwise ranking across classes. PR AUC emphasizes how many true defaults remain among clients above a changing threshold. The no-skill precision reference is approximately 22.1%. The baseline forest achieves PR AUC 0.558 despite identifying fewer defaults at its recorded decision point. A curve describes performance over many thresholds, whereas a confusion matrix describes one decision rule.

The figures show the canonical representative within each algorithm family. Table 11 includes the remaining variants. Reading a plotted curve as the baseline for every family would confuse the comparison. The forest curve corresponds to its cost-sensitive variant, the tree curve to its cost-sensitive variant, and the logistic curve to SMOTE. Naive Bayes contributes its baseline curve.

### 5.1.6 Feature importance

<a id="table-21"></a>

**Table 21. Leading predictors by mean holdout ROC AUC drop under permutation.**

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

<a id="table-22"></a>

**Table 22. Recorded construction, cross-validation, and batch scoring time.**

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

Table 22 separates the cost of producing a model from the cost of applying it again. Baseline Naive Bayes has the shortest recorded build and validation times. Logistic SMOTE has the longest in both columns, yet its batch scoring time is close to that of the much faster-fitting tree. A reviewer assessing repeated portfolio scoring therefore needs the holdout column as well as the training column. None of these measurements includes preparing a response for an individual browser request.

<a id="figure-28"></a>

![Held-out F1 against build time, with point area indicating per-record prediction time.](figures/report-paper-paper-quality-runtime.png)

*Figure 28. Held-out F1 against build time, with point area indicating per-record prediction time.*

The selected forest takes 10,047 ms to build and 704 ms to score the entire holdout. Logistic SMOTE takes 29,976 ms to build and 10 ms to score that same batch. If frequent batch scoring dominates the workload, their similar test F1 makes that distinction relevant. If the model is retrained frequently, the ranking by build cost reverses. The training experiment supplies elapsed times but does not provide hardware-normalized throughput or monetary costs.

## 5.2 Analysis of Results

### 5.2.1 Trade-offs between the models

Timing emerges in several analyses, but each method measures it differently. September status leads the permutation ranking. Repeated delays define the highest-default persona. Partial repayment followed by a two-month delay distinguishes the sequence groups. All three results draw on the same statement history. Their agreement helps explain what the classifier sees. Counting them as independent replications would overstate the evidence.

The distinction matters for model development. A feature can describe a persuasive pattern yet add little beyond existing predictors. The sequence experiment demonstrates this directly. Conversely, a difference in ranking performance need not imply better workload at a specific decision threshold. The baseline and cost-sensitive forests illustrate that point. Choosing a future operating threshold requires estimates of review capacity, expected recovery, and the consequences of false alerts.

Yeh and Lien ask how well a predicted probability approximates default risk when the observed outcome for each account is binary [1]. Their Sorting Smoothing Method orders accounts and smooths the observed outcomes over neighboring positions. They examine the relationship between predicted and smoothed values using regression, including its coefficient of determination. They also examine classification error rates. CreditMiner shares the Taiwanese credit-card setting and a minority default outcome [2]. It asks which candidate best balances precision and recall on that minority class before examining the consequences on held-out clients. A common domain and similar class imbalance support comparison of the questions and methods. They cannot turn an error rate or a smoothing regression into a comparable ROC area.

Consider a transformation that preserves the ordering of every account but changes the numerical distance between adjacent scores. A rank-based measure gives that transformation the same assessment if it preserves ties [23]. The reported probabilities can nevertheless differ markedly from observed frequencies among clients with similar scores. A fixed decision threshold can also move accounts across the decision boundary after such a transformation. These possibilities explain why the published ROC AUC of 0.777 answers a question about ranking. Yeh and Lien's concern about the magnitude of an individual probability remains relevant even when an ordering works reasonably well.

The forest comparison provides a direct test of the chosen selection rule. The unweighted forest obtains 0.4747 on training cross-validation default F1. The cost-sensitive version obtains 0.5263. Changing class influence in fitting makes it easier for a learner to give an account the minority label [17, 35]. The result that matters for selection is the observed improvement in the harmonic mean of precision and recall. A different learner could respond to the same weights by generating many extra false alerts for little gain in detection. The study therefore compares the outcomes of weighting empirically. The recorded ROC AUC tiebreaker was unnecessary.

On holdout the transition has an identifiable operational meaning. Missed defaults fall from 824 to 601, while false alerts rise from 250 to 668. Precision falls from 0.668 to 0.521 and recall rises from 0.379 to 0.547. A reviewer with capacity for the baseline queue cannot simply adopt the new decisions and inspect every positive account on the same schedule. Conversely, a process that improves precision by dropping difficult cases can leave many of the actual defaults untouched. Which queue produces a better financial result depends on the benefits of early contact and the consequences of an unnecessary review. The five-to-one training cost encodes a preference. The study has no measured account-level recoveries with which to convert it to money.

The baseline model also achieves the greater PR area of the two forests. This result is compatible with the second model achieving the greater F1 at its recorded decision point [24]. Selecting a threshold to maximize an operational criterion would be a separate training decision. Varying that threshold until test performance looks favorable would use the test labels in the selection process. A useful operational comparison would specify the queue capacity first, choose a threshold using development outcomes, and reserve a later period for assessment. The present evidence establishes the consequences of the released decisions and leaves the threshold experiment open.

The personas add context to an ordinary scorecard because a similar balance can accompany quite different behavior. Transactors and revolvers with no late months both show relatively low rates of default in the cleaned population. Their centers differ in average utilization and payment coverage. A reviewer can ask whether a high balance reflects repeated delinquency or a history of revolving without recorded lateness. The two delaying groups likewise distinguish occasional arrears from persistence across the window. A group rate gives the frequency among assigned clients. It cannot determine the proper action on an account near the boundary between two centers [11, 42].

Sequences add information about order that a count of late months cannot express. The relation between a partial payment and an earlier bill can persist even as status changes. Matching a story requires both the coded events and their order [9, 47]. This gives a reviewer a concrete way to inspect the statements underlying a score. Predictive redundancy is a separate empirical matter. The tree loses holdout F1 after the sequence indicators enter, and the baseline forest's displayed validation F1 is unchanged. A clear account history can aid interpretation even when adding its indicator to a fitted learner gives little consistent advantage.

Internal validity depends on which accounts each fitting step can see. The wrapper controls oversampling during cross-validation, and the phase-10 comparison selects patterns within each training fold [7, 10]. The full-cohort descriptive search has a different role. Feeding its outcome-selected stories directly into training would compromise the interpretation of a later test score. Construct validity depends on whether recorded default, queue yield, and financial loss adequately represent the intended decision. Only the first two have direct evidence here. External validity depends on correspondence between this historical cohort and the clients of a later issuer. Another lender can use the same definitions and still encounter a different mix of payment histories [13, 37].

An issuer reading these results can identify which accounts would enter a queue and which repayment histories characterize a group. Establishing whether acting on those findings changes an outcome requires a comparison with a defined alternative action.

### 5.2.2 Key insights and recommendations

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

### 5.2.3 Limitations

The dataset follows a single historical cohort for one labeled outcome after a short observation window. Random holdout estimates same-cohort performance. It cannot measure temporal drift, cross-lender transfer, or the impact of a change in collections practice. The records provide no randomized intervention, account-level loss, or counterfactual outcome under another credit limit.

The descriptive analyses use the full cleaned population. Searching many conditions can produce apparently strong subgroups, particularly near the support threshold. Correlated features limit attribution. Anomaly counts lack external adjudication, and the cluster choice involves judgment. The classification comparison supplies one holdout rather than a distribution across independent cohorts. The study also lacks a calibrated probability assessment and a subgroup error audit. These gaps constrain individual decisions even where group-level patterns are clear.

An important internal limitation concerns how precisely the candidate comparison resolves small differences [10, 14]. All candidates share the test population, which controls variation in the accounts being scored. Their errors on those clients are correspondingly related. Aggregate confusion matrices do not preserve which pairs of decisions disagreed. A small difference in F1 therefore has no associated paired uncertainty estimate in the published tables. The selection rule is repeatable on the released evidence, even though the size of the lead in another training sample remains unknown.

A second limitation concerns the meaning of payment coverage. The sequence builder compares a payment with the preceding observed bill. It cannot reconstruct contractual minimums, due dates, transactions outside the statement snapshot, or the reason for a credit balance. April lacks a preceding bill altogether. The item mapping explicitly preserves that absence, so an artificial missed payment does not enter every April history. Nevertheless, two clients with the same encoded sequence can differ substantially in exposure or circumstances. Any recommendation based on the shared pattern requires inspection of the supporting amounts and the obligations actually due.

The descriptive screens also depend on researcher choices. Changing the scale of a clustering coordinate changes its contribution to distance. Altering a bin boundary can move a client between rule antecedents even when the raw amount barely changes [26, 42]. The package labels and saved cutoffs make these choices visible. They do not quantify the stability of the memberships or the sampling uncertainty of a rule confidence. In particular, many rule families share the same clients. Counting each qualifying rule as independent corroboration would exaggerate the strength of the descriptive evidence.

External transfer poses an additional difficulty for class-sensitive measures. If the fraction of defaults changes in a later cohort, the positive queue can have a different yield at the same detection rate [24, 35]. A later portfolio can also differ in the kinds of repayment difficulty that lead to default. Reproducing a chart on the released accounts does not measure either shift. An independent cohort with comparable definitions and a genuinely later outcome window is needed to examine both.

Finally, the system demonstrates how to expose scores and evidence, but the dataset supplies no observations of reviewer behavior. The interface cannot establish that a reader understands a score as intended or that showing a persona changes a decision beneficially. The archived batch timings similarly exclude the human time needed to investigate an alert. Operational adoption would require measuring these additional outcomes alongside errors and checking whether the burden falls unevenly across groups.

# 6 Conclusions

## 6.1 Key findings and objectives

CreditMiner links six observed statements to a reproducible next-month classification experiment. The cost-sensitive forest achieved default F1 0.533 and ROC AUC 0.777 on the held-out clients. The observed errors qualify that result. The model missed 601 defaults and flagged 668 clients who repaid. These counts give a more concrete account of its operating point than the ranking statistic alone.

The descriptive analysis explains why a single utilization or balance threshold cannot capture all risk. Revolvers with no late months differ from persistent delayers even when both groups carry balances. The latest delay, its persistence, and the relation between payments and bills provide complementary views of that difference. The strongest contribution of the sequence analysis is the ability to express order. Its incremental classification benefit depends on the learner and validation partition.

The first objective concerned the meaning of the inputs. The project preserves signed balances, distinguishes a paid-in-full status from inactivity, and links each payment to the appropriate observed statement for the task at hand. The saved customer in Section 1.9.1 illustrates the consequence. Low average utilization can coexist with repeated delay and a High tier. The reader can reconstruct that assignment directly from the account history. In the sequence analysis the absent March bill also remains visible through the absence of an April payment item. These choices preserve distinctions that would disappear in a general category of low payment.

The second objective concerned selection and errors. Cross-validation default F1 identifies the cost-sensitive forest without using the tiebreaker. Competing models still matter for interpreting the result. The baseline forest offers a smaller queue with higher precision, while the selected forest reaches a larger fraction of observed defaults. That gain requires additional reviews of clients who repaid. The saved matrix makes the tradeoff open to inspection even for a reader who gives the two errors different weights. The ranking statistic alone could not support that comparison [17, 23, 24].

The third objective concerned patterns supported by counts. The persona summaries distinguish a group's share of clients from the frequency of default within it. The rule catalogue identifies which conditions define the denominator. The sequence comparison instead conditions on outcome and asks which histories occur within each class. A reader can now distinguish a statement about the yield of a review group from one about the prevalence of a history among defaulters. The anomaly intersection adds a reason to inspect exceptional records even when the question concerns data quality rather than repayment [8, 9, 44].

The educational objective has a corresponding path through the implementation. Start with the split ARFF, locate the class attribute, construct the wrapper, and read the positive-class row under the documented evaluation settings. The same candidate can be traced to its Java factory, saved option string, comparison row, and confusion matrix. A score or chart therefore has a reproducible origin. The descriptive exports also show where a standard Weka algorithm ends and project-specific interpretation begins. This distinction is essential for understanding which parts a reviewer can reproduce in Explorer [3, 4, 27, 28].

## 6.2 Lessons learned

- Choose the model on training folds before examining holdout errors. Choosing a threshold after seeing the test labels would make those labels part of model selection (Section 5.2.1).
- Keep supervised transformations inside the fitting partition. The classifier wrapper fits oversampling within each fold, and the sequence experiment likewise selects its patterns using the fold's training cases (Section 5.2.1).
- Count false alerts alongside missed defaults. The weighted forest found more clients who defaulted, but the added reviews also included clients who repaid (Section 6.1).
- Evaluate a pattern's predictive contribution separately from its descriptive value. Sequence order helps a reader interpret payment history even when the indicator gives the learner little additional information (Sections 5.2.1 and 6.1).
- Reserve later billing periods for a test of transfer. A same-period holdout leaves open how changes in default prevalence will affect the yield of a review queue (Sections 5.2.3 and 6.3).

## 6.3 Future work

The next evaluation requires later labeled billing periods. Freeze the schema, model, and decision rule before scoring each period. Then compare default recall, precision, ranking, calibration, and review volume against the saved baseline. Record prevalence alongside those measures so a population shift remains distinguishable from a change in model behavior.

A separate study could compare observed error rates across demographic groups at the same operating threshold. It would need adequate group support and uncertainty estimates. For clustering, repeated resampling could measure assignment stability and test whether the four persona descriptions persist. For sequence features, repeat the fold-local experiment with the selected cost-sensitive learner. Account for selection time as well as scoring time.

Finally, any proposal to contact a group of clients requires a prospective evaluation with a defined comparison and outcome. An intervention could change both repayment and the labels later used for training. Recording eligibility, decisions, and observed outcomes would allow a future study to distinguish prediction quality from the effect of the intervention itself.

1. **Measure temporal transfer.** Apply the frozen classifier and initial decision rule to a later cohort with the same statement definitions. Record changes in ranking, default precision, recall, and the distribution of accepted inputs. The benefit would be evidence about the size and direction of drift beyond the original holdout.
2. **Evaluate probability calibration and review capacity.** Compare average predicted risk with observed default across sufficiently supported score bands. Choose any capacity-based threshold on development data, then count later false alerts and misses. This would connect the displayed score to expected queue yield without selecting a threshold on the final test set.
3. **Audit group errors.** Record both actual class supports and predicted queue sizes for each eligible group. Examine uncertainty when support is small and review financial-history differences before interpreting disparities. The expected benefit is an account of who bears the cost of missed defaults and unnecessary reviews.
4. **Test stability and incremental information.** Repeat the cluster assessment across resamples and compare assignments using the underlying measurements. Separately repeat fold-local sequence selection with the selected forest. This would distinguish stable descriptive patterns from features that add repeatable predictive value after their selection cost.
5. **Evaluate the review itself.** Define the proposed action, comparison group, outcome horizon, and expected operational cost in advance. Track both recovery and consequences for clients who would have repaid. Such evidence could support a decision about intervention that historical prediction accuracy cannot resolve.

# 7 References

Entries [1] and [2] identify the original credit study and the UCI dataset. Entries [3], [4], [12], [27], [28] and [59] cover the Weka workbench, its documentation and tutorials, and the packages used here. Entries [5]-[11], [13]-[26] and [29]-[58] provide the additional literature and implementation tools.

[1] I.-C. Yeh and C.-H. Lien, "The comparisons of data mining techniques for the predictive accuracy of probability of default of credit card clients," *Expert Syst. Appl.*, vol. 36, no. 2, pp. 2473-2480, 2009.

[2] UCI Machine Learning Repository, "Default of Credit Card Clients," dataset 350, CC BY 4.0. [Online]. Available: https://archive.ics.uci.edu/dataset/350/default+of+credit+card+clients (accessed Sep. 26, 2026).

[3] I. H. Witten, E. Frank, M. A. Hall, and C. J. Pal, *Data Mining: Practical Machine Learning Tools and Techniques*, 4th ed. Morgan Kaufmann, 2016.

[4] E. Frank, M. A. Hall, and I. H. Witten, *The WEKA Workbench*, online appendix to [3], University of Waikato, 2016. Software used: Weka 3.8.6.

[5] J. R. Quinlan, *C4.5: Programs for Machine Learning*. Morgan Kaufmann, 1993.

[6] L. Breiman, "Random forests," *Mach. Learn.*, vol. 45, no. 1, pp. 5-32, 2001.

[7] N. V. Chawla, K. W. Bowyer, L. O. Hall, and W. P. Kegelmeyer, "SMOTE: synthetic minority over-sampling technique," *J. Artif. Intell. Res.*, vol. 16, pp. 321-357, 2002.

[8] R. Agrawal and R. Srikant, "Fast algorithms for mining association rules," in *Proc. 20th Int. Conf. Very Large Data Bases*, 1994, pp. 487-499.

[9] R. Srikant and R. Agrawal, "Mining sequential patterns: generalizations and performance improvements," in *Proc. Int. Conf. Extending Database Technology (EDBT '96)*, Springer, 1996, pp. 3-17.

[10] R. Kohavi, "A study of cross-validation and bootstrap for accuracy estimation and model selection," in *Proc. Int. Joint Conf. Artificial Intelligence*, 1995, pp. 1137-1143.

[11] J. MacQueen, "Some methods for classification and analysis of multivariate observations," in *Proc. 5th Berkeley Symp. Mathematical Statistics and Probability*, 1967, pp. 281-297.

[12] S. Beer, "generalizedSequentialPatterns," version 1.0.1, University of Waikato Weka package repository, 2012. [Online]. Available: https://weka.sourceforge.io/packageMetaData/generalizedSequentialPatterns/index.html.

[13] D. J. Hand and W. E. Henley, "Statistical classification methods in consumer credit scoring: a review," *J. Roy. Stat. Soc. A*, vol. 160, no. 3, pp. 523-541, 1997.

[14] S. Lessmann, B. Baesens, H.-V. Seow, and L. C. Thomas, "Benchmarking state-of-the-art classification algorithms for credit scoring: an update of research," *Eur. J. Oper. Res.*, vol. 247, no. 1, pp. 124-136, 2015.

[15] G. H. John and P. Langley, "Estimating continuous distributions in Bayesian classifiers," in *Proc. 11th Conf. Uncertainty in Artificial Intelligence*, 1995, pp. 338-345.

[16] S. le Cessie and J. C. van Houwelingen, "Ridge estimators in logistic regression," *Appl. Stat.*, vol. 41, no. 1, pp. 191-201, 1992.

[17] C. Elkan, "The foundations of cost-sensitive learning," in *Proc. 17th Int. Joint Conf. Artificial Intelligence*, 2001, pp. 973-978.

[18] P. Domingos, "MetaCost: a general method for making classifiers cost-sensitive," in *Proc. 5th ACM SIGKDD Int. Conf. Knowledge Discovery and Data Mining*, 1999, pp. 155-164.

[19] D. Arthur and S. Vassilvitskii, "k-means++: the advantages of careful seeding," in *Proc. 18th ACM-SIAM Symp. Discrete Algorithms*, 2007, pp. 1027-1035.

[20] P. J. Rousseeuw, "Silhouettes: a graphical aid to the interpretation and validation of cluster analysis," *J. Comput. Appl. Math.*, vol. 20, pp. 53-65, 1987.

[21] I. T. Jolliffe, *Principal Component Analysis*, 2nd ed. Springer, 2002.

[22] J. Cohen, "A coefficient of agreement for nominal scales," *Educ. Psychol. Meas.*, vol. 20, no. 1, pp. 37-46, 1960.

[23] T. Fawcett, "An introduction to ROC analysis," *Pattern Recognit. Lett.*, vol. 27, no. 8, pp. 861-874, 2006.

[24] J. Davis and M. Goadrich, "The relationship between precision-recall and ROC curves," in *Proc. 23rd Int. Conf. Machine Learning*, 2006, pp. 233-240.

[25] P. Chapman et al., *CRISP-DM 1.0: Step-by-Step Data Mining Guide*. SPSS Inc., 2000.

[26] J. W. Tukey, *Exploratory Data Analysis*. Addison-Wesley, 1977.

[27] M. Hall, E. Frank, G. Holmes, B. Pfahringer, P. Reutemann, and I. H. Witten, "The WEKA data mining software: an update," *ACM SIGKDD Explor.*, vol. 11, no. 1, pp. 10-18, 2009.

[28] R. R. Bouckaert, E. Frank, M. Hall, R. Kirkby, P. Reutemann, A. Seewald, and D. Scuse, *WEKA Manual for Version 3-8-3*, University of Waikato, Manual, 2018.

[29] J. Han, M. Kamber, and J. Pei, *Data Mining: Concepts and Techniques*, 3rd ed. Morgan Kaufmann, 2011.

[30] P.-N. Tan, M. Steinbach, A. Karpatne, and V. Kumar, *Introduction to Data Mining*, 2nd ed. Pearson, 2019.

[31] T. Hastie, R. Tibshirani, and J. Friedman, *The Elements of Statistical Learning*, 2nd ed. Springer, 2009.

[32] C. E. Shannon, "A mathematical theory of communication," *Bell Syst. Tech. J.*, vol. 27, pp. 379-423 and 623-656, 1948.

[33] L. Breiman, "Bagging predictors," *Mach. Learn.*, vol. 24, no. 2, pp. 123-140, 1996.

[34] C. Strobl, A.-L. Boulesteix, A. Zeileis, and T. Hothorn, "Bias in random forest variable importance measures: illustrations, sources and a solution," *BMC Bioinformatics*, vol. 8, art. 25, 2007.

[35] H. He and E. A. Garcia, "Learning from imbalanced data," *IEEE Trans. Knowl. Data Eng.*, vol. 21, no. 9, pp. 1263-1284, 2009.

[36] N. Japkowicz and S. Stephen, "The class imbalance problem: a systematic study," *Intell. Data Anal.*, vol. 6, no. 5, pp. 429-449, 2002.

[37] L. C. Thomas, "A survey of credit and behavioural scoring: forecasting financial risk of lending to consumers," *Int. J. Forecast.*, vol. 16, no. 2, pp. 149-172, 2000.

[38] B. Baesens, T. Van Gestel, S. Viaene, M. Stepanova, J. Suykens, and J. Vanthienen, "Benchmarking state-of-the-art classification algorithms for credit scoring," *J. Oper. Res. Soc.*, vol. 54, no. 6, pp. 627-635, 2003.

[39] A. E. Khandani, A. J. Kim, and A. W. Lo, "Consumer credit-risk models via machine-learning algorithms," *J. Bank. Finance*, vol. 34, no. 11, pp. 2767-2787, 2010.

[40] S. P. Lloyd, "Least squares quantization in PCM," *IEEE Trans. Inf. Theory*, vol. 28, no. 2, pp. 129-137, 1982.

[41] R. L. Thorndike, "Who belongs in the family?," *Psychometrika*, vol. 18, no. 4, pp. 267-276, 1953.

[42] A. K. Jain, "Data clustering: 50 years beyond K-means," *Pattern Recognit. Lett.*, vol. 31, no. 8, pp. 651-666, 2010.

[43] K. Pearson, "On lines and planes of closest fit to systems of points in space," *Philos. Mag.*, vol. 2, no. 11, pp. 559-572, 1901.

[44] V. Chandola, A. Banerjee, and V. Kumar, "Anomaly detection: a survey," *ACM Comput. Surv.*, vol. 41, no. 3, art. 15, 2009.

[45] R. Agrawal, T. Imielinski, and A. Swami, "Mining association rules between sets of items in large databases," in *Proc. ACM SIGMOD Int. Conf. Management of Data*, 1993, pp. 207-216.

[46] S. Brin, R. Motwani, J. D. Ullman, and S. Tsur, "Dynamic itemset counting and implication rules for market basket data," in *Proc. ACM SIGMOD Int. Conf. Management of Data*, 1997, pp. 255-264.

[47] R. Agrawal and R. Srikant, "Mining sequential patterns," in *Proc. 11th Int. Conf. Data Engineering*, 1995, pp. 3-14.

[48] U. Fayyad, G. Piatetsky-Shapiro, and P. Smyth, "From data mining to knowledge discovery in databases," *AI Mag.*, vol. 17, no. 3, pp. 37-54, 1996.

[49] R. Wirth and J. Hipp, "CRISP-DM: towards a standard process model for data mining," in *Proc. 4th Int. Conf. Practical Applications of Knowledge Discovery and Data Mining*, 2000, pp. 29-39.

[50] Broadcom, "Spring Boot Reference Documentation, 3.2.x." [Online]. Available: https://docs.spring.io/spring-boot/docs/3.2.x/reference/html/ (accessed Dec. 01, 2026).

[51] Vercel, "Next.js 14 Documentation." [Online]. Available: https://nextjs.org/docs (accessed Dec. 01, 2026).

[52] Recharts, "Recharts API Reference." [Online]. Available: https://recharts.org/en-US/api (accessed Dec. 01, 2026).

[53] Docker Inc., "Docker Compose Documentation." [Online]. Available: https://docs.docker.com/compose/ (accessed Dec. 01, 2026).

[54] Oracle, "Java Platform, Standard Edition 17 API Specification." [Online]. Available: https://docs.oracle.com/en/java/javase/17/docs/api/ (accessed Dec. 01, 2026).

[55] Apache Software Foundation, "Apache Maven Project." [Online]. Available: https://maven.apache.org/ (accessed Dec. 01, 2026).

[56] Tailwind Labs, "Tailwind CSS Documentation." [Online]. Available: https://tailwindcss.com/docs (accessed Dec. 01, 2026).

[57] TanStack, "TanStack Query v5 Documentation." [Online]. Available: https://tanstack.com/query/latest (accessed Dec. 01, 2026).

[58] Microsoft, "TypeScript Documentation." [Online]. Available: https://www.typescriptlang.org/docs/ (accessed Dec. 01, 2026).

[59] R. Lichtenwalter, "SMOTE," version 1.0.3, University of Waikato Weka package repository, 2013. [Online]. Available: https://weka.sourceforge.io/packageMetaData/SMOTE/1.0.3.html (accessed Dec. 01, 2026).

# Appendix A Run commands

These are the instructions for running the program from the repository checkout.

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

<a id="table-23"></a>

**Table 23. Recorded Weka option strings for the ten fitted variants.**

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

<a id="table-24"></a>

**Table 24. Numerical evidence and figure provenance.**

|Measure or figure | File | Field or calculation|
|--- | --- | ---|
|Course, instructors, identifiers, team roles (Table 1) | `.handoff/report/draft.md` and Line's task packet | Cover and team rows. IDs and contributions supplied by Line, 2026-12-05|
|Study year, months, source identifiers, bibliographic details | `web/src/components/report/ReferencesSection.tsx`, P `phase1_describe.json`, P `phase10_sequences.json` | REFERENCES, source, itemMapping.order|
|Table 3, raw labels, widths and demographic code counts | P `phase1_describe.json` | totalRows, totalColumns, columns, schemaTransformations including renamedColumns and source code counts|
|Raw and prepared populations, duplicates, signed entries and fences | P `phase2_report.json`, P `phase2_outliers.json` | totalRowsIn, totalRowsOut, duplicatesDropped, negativeBillTotal, outlierByColumn, outlierCount|
|Undocumented categories and missingness | W `mining-report.json` | methodology.preprocessing.unknownRewritten, numericMedianImputed, dataset.totalMissingValues|
|Distribution and September amounts | P `phase2_report.json` | outlierByColumn for LIMIT_BAL, BILL_AMT1 and PAY_AMT1, fields mean, q1, q3|
|Tables 4-5, base rates, majority accuracy | P `phase9_insight_facts.json`, W `insight-visuals.json` | overall, defaultByBucket.AVG_UTILIZATION, defaultByBucket.PAY_1 (pool codes at least 3 and divide summed defaults by summed count), first visual's bars. Majority = nonDefaults/rows|
|Tables 2, 6 and 8, feature formulas, tiers and clipping | `docs/PIPELINE.md`, P `phase3_report.json`, W `mining-report.json` | Phase contracts, derivedFeatures, riskTierRule, clipping, methodology.featureEngineering.derivedFeatures[].formula|
|Split sizes, folds, oversampling and selection | P `phase5_evaluation.json`, `web/src/components/report/EvaluationSection.tsx` | split including classDistributionTrain/Test and smoteTrainRows, bestVariant.selectionRule|
|Stack, routes, CLI, tests, packaging (Table 9 and Appendix A) | `README.md`, `Architecture.md`, `docs/API.md`, `docs/PIPELINE.md`, `scripts/build-submission.ps1` | Prerequisites, build, endpoint summary, request limits, phase commands, builder parameters and render/archive calls|
|Table 11, main model metrics | P `phase5_comparison.csv` | algo, variant, cv_f1_default, test_accuracy, test_precision_default, test_recall_default, test_f1_default, test_roc_auc, test_pr_auc|
|Tables 12 and 20, queue volume and differences | P `phase5_evaluation.json` | variants[].test.perClass, confusionMatrix.matrix, kappa. Queue = TP + FP. Compare TP and FP against baseline forest|
|Curves and precision reference | P `phase5_evaluation.json` | variants[].isCanonical, rocCurve, prCurve, split.classDistributionTest.Yes/testRows.|
|Table 21, permutation protocol | P `phase5_feature_importance.json` | method, aucDropStdDefinition, ranking[].name, aucDrop, aucDropStd, importance|
|Tables 22 and 23, elapsed times and settings | P `phase5_evaluation.json` | variants[].buildTimeMs, cvTimeMs, testPredictTimeMs, predictMicrosPerRecord, hyperparameters.options|
|Table 13, seeds and final refit | P `phase6_elbow.json` | scores[].k/wcss/silhouette, chosenReason, restartSeeds, chosenSeed, chosenWcss, finalSilhouette|
|Tables 14-15, persona names, shares, counts, means | P `phase6_clusters.json`, P `phase9_insight_facts.json`, W `clusters.json` | size/overall.rows, centroid, byCluster[].defaults/defaultRate, personaFacts, longestDelayMonths|
|PCA points and variance | P `phase6_pca_2d.json` | totalRows, points, meta.explainedVarianceOfTotal, sum of retained shares|
|Table 16, thresholds, totals and modifiers | W `mining-report.json`, W `rules-families-default.json`, W `rules-families-nondefault.json` | methodology.associationRules, rules.totalRules/defaultRules/nonDefaultRules/topRules, families[].familyId/memberCount/baseRule/modifiers|
|Anomaly counts, cutoffs, and rate | P `phase6_anomalies.json`, P `phase2_outliers.json`, Java `service/Preprocessor.java:141-146` | phase2OutlierCount, clusterMildOutlierCount, clusterStrongOutlierCount, combinedAnomalyCount/Pct, clusterDistanceMu/Sigma, mildThreshold, strongThreshold. Intersect strong-distance flags with saved IQR-based outlierClientIds.|
|Tables 17-18, GSP results and selection time | P `phase10_sequences.json`, W `sequences.json` | itemMapping, groups, minSupport, count(patterns), stories.defaultStories and stories.nonDefaultStories (familyStory, displayText, supportDefault, supportNonDefault, groupPrevalenceRatio), featureExperiment.k/results/patternSelection.selectionTimeMs|
|All ten insights and their recommendations | P `phase9_insight_facts.json`, W `facts.json`, W/R `insights.json`, W/R `insight-visuals.json`, W `overview.json` | overall, repaymentFacts, personaFacts, byCluster, defaultByBucket by named feature. Match priority, headline.factId, facts[].factId/value/n/source, bars and riskTierBreakdown|
|Structural diagrams (Figures 1, 5, 6, 7, 8, 9, 18 and 19) | `scripts/diagrams/build-diagrams.mjs`; Tables 2, 6 and 8, Sections 1.6, 2.2-2.4, 3.1-3.2 and 4.1; P `phase2_report.json`, `phase2_outliers.json`, `phase3_report.json`, `phase5_comparison.csv`, `phase6_elbow.json`, `phase6_clusters.json`, `phase6_anomalies.json`, `phase10_sequences.json`; Java service, pipeline, sequence, controller, entity and demo initializer classes; `backend/pom.xml`, `web/package.json`, `web/src/app` | Phase outputs, filter order, split and fit settings, item vocabulary, call sites, routes and identifier fields.|
|Figure files and original chart captions | D `figures/manifest.json` | Match embedded basename to file. route, captionId and caption identify each chart. Source fields by figure follow below|
|Dashboard captures | D `images/dashboard-*.png` | Byte-identical Wave 8 screenshots. The verification record gives their original paths|
|Worked client, all seven derived values and flags | W `customer-1.json` | limitBal, billAmt1 through billAmt6, payAmt1 through payAmt6, pay1 through pay6, utilization1, avgUtilization, payRatio, monthsDelayed, maxDelay, billTrend, riskTier, centroidDistance, isOutlier, isAnomaly.|
|Baseline forest arithmetic | P `phase5_evaluation.json`, P `phase5_comparison.csv` | RandomForest baseline test matrix. Divide diagonal sum by 5993 for observed agreement. Sum products of matching row and column margins divided by squared population for expected agreement. Apply Cohen's formula before rounding.|
|Selection at export precision | P `phase5_comparison.csv`, P `phase5_evaluation.json` | RandomForest cost and baseline, cv_f1_default. bestVariant.selectionRule gives the comparison order.|
|Tree width, split class position, nested options, sample sizes and priors | P `train.arff`, P `test.arff`, P `phase5_evaluation.json` | Attribute headers, split, variants[].hyperparameters.options. Count predictors excluding Default. Appendix B reproduces the fitted strings.|
|Gaussian, logistic, tree, geometric and evaluation notation | References [3], [5], [6], [7], [10], [15], [16], [19], [20], [21], [22], [23], [24], [32], [33] | Numeric constants in identities define operations. Worked substitutions use the split, options, matrix, feature and projection rows above.|
|GSP settings, April exception and association thresholds | P `phase10_sequences.json`, W `mining-report.json`, Java `sequence/SequenceMiner.java`, `sequence/GspRunner.java`, `service/AssociationService.java` | itemMapping, minSupport, methodology.associationRules, GSP capability override and mineCARs settings.|
|Final cluster, control seeds, iteration cap and projection options | P `phase6_elbow.json`, Java `service/ClusteringService.java`, `pipeline/Phase6Pipeline.java` | restartSeeds, chosenSeed, constants and train settings, computePca2d. Published anomaly cutoffs use P `phase6_anomalies.json`. Compare its rule text with P `phase2_report.json` outlierRule and Java `service/Preprocessor.java` flag assignment.|
|Java class locations and filter settings in Sections 3.2.1 and 3.2.2 | Java `service/DataLoader.java`, `service/Preprocessor.java`, `service/FeatureEngineer.java`, `service/ModelFactory.java`, `pipeline/Phase5Pipeline.java`, `cli/CreditMinerCli.java` | Source line numbers identify constructors, setters, evaluation and serialization. Java paths start at `backend/src/main/java/com/creditminer/`.|
|Backend library and plugin versions | `backend/pom.xml` | Parent, properties, dependencies and plugins. Spring Boot 3.2.5 manages H2 and JUnit Jupiter.|
|Web library and tool versions | `web/package.json` | dependencies, devDependencies and engines. No packageManager field.|
|Compose format, database server and Maven prerequisite | `docker-compose.yml`, `docs/submission-README.md` | version, postgres.image and optional source rebuild requirements.|
|Bibliographic volumes, dates, pages and software versions | `.handoff/report/packet-11D.md`, `.handoff/report/REPORT.11C.md` | Fixed reference list and prior bibliography. Historical access dates follow the supplied records. Entry [59] year 2013 from the package metadata page (accessed Dec. 01, 2026).|
|Table 7, stages A-C | P `phase2_report.json`, W `mining-report.json`, P `phase5_evaluation.json` | totalRowsIn, totalRowsOut, duplicatesDropped, outputArff, dataset.totalRows/totalColumns/defaultRate and split.classDistributionTrain/Test. ARFF widths count the attributes in each header.|
|Tables 10 and 19, baseline and cross-validation results | P `phase5_evaluation.json` | Match algo and variant. Read the baseline holdout measures from test and the selection measures from cv. Build, validation and batch scoring use buildTimeMs, cvTimeMs and testPredictTimeMs.|
|Table 25, required layout, packaging and path tests | `docs/SUBMISSION.md`, `scripts/build-submission.ps1`, `scripts/render-report.mjs`, `README.md`, `dist/ITDSIU23030_TranNamAnh.build.log` | Compare the required tree with the builder destinations. The transcript records the absolute-path prediction and the relative-path evaluation.|

Figures 2-4 use the class breakdown, September status groups, and undocumented code counts. Figures 10-11 show the overview and processing-stage screens. Figures 20, 25, 26, 27 and 28 use the variant comparisons, selected error matrix, canonical curves, and timing fields. Figures 21-22 use the cluster sweep scores. Figure 23 shows the persona dashboard. Figure 24 uses topDefaultPatterns. Figures 12-17 reproduce the EDA, customer, rule, sequence, insight, and prediction screens in that order.

# Appendix D Reproducing the models in the Weka Explorer

1. Open Weka 3.8.6 and make the matching SMOTE and generalizedSequentialPatterns packages available in its package manager [4, 12, 28, 59]. Launch Explorer. Under **Preprocess > Open file**, load `backend/data/processed/train.arff`. Check that the relation contains 23,972 instances and has no client identifier. Select the nominal **Default** attribute in **Classify**. It has levels No and Yes. The final column in this relation is the engineered risk tier.
2. Reproduce each Appendix B row as a separate run. Under **Classify > Choose**, select J48 or RandomForest directly for their unwrapped baselines. Open the selected classifier's property editor and set the options recorded after the learner name or listed for its baseline. For the Bayesian and logistic baselines choose FilteredClassifier. Select the appropriate base learner under classifier and configure Standardize, followed by NominalToBinary for logistic regression. Put a sequence of filters inside MultiFilter.
3. For each SMOTE variant choose FilteredClassifier and place the SMOTE filter first. Enter its class choice, neighbor count, percentage, and seed from Appendix B. Add the remaining transforms in their recorded order. For the selected forest, enter the following settings exactly in the CostSensitiveClassifier editor: `-cost-matrix "[0.0 1.0; 5.0 0.0]" -S 42 -W weka.classifiers.trees.RandomForest -- -P 100 -attribute-importance -I 100 -num-slots 1 -K 0 -M 1.0 -V 0.001 -S 42`. Set the wrapper seed to 42, enter the matrix as one property, and set the base forest's seed to 42. Leave expected-cost minimization disabled for both cost-sensitive trees.
4. Choose **Cross-validation**, enter ten folds, and set the random seed to 42 under **More options**. Enable detailed per-class statistics and the confusion matrix. Click **Start** and identify the candidate in the result list. Compare the Yes F-measure with the CV F1 column in Table 11. Use the Yes ROC area only for a tie. The default-class row and the weighted-average row answer different questions.
5. Keep the training relation open. Change the test option to **Supplied test set**, select `backend/data/processed/test.arff`, and confirm the same nominal class and header. Start the run with the chosen wrapper. Check the 5,993 evaluated clients, then read the matrix by actual row and predicted column. For the selected forest the comparison targets are default F1 0.533 and ROC AUC 0.777. Inspect precision, recall, and PR area on the same Yes row.
6. Right-click the holdout result and open **Visualize threshold curve** for Yes. Switch axes to compare the ROC and precision-recall views. Use **Save model** to retain a fitted classifier. The results list distinguishes the training-fold comparison from the supplied-test evaluation. For the project-specific sequence adapter, rule-family assembly, and cluster restart selection, follow Section 3.2.2 and the phase commands in Appendix A.

# Appendix E Code snippets

File: backend/src/main/java/com/creditminer/service/DataLoader.java, lines 63-71

```java
    public void saveArff(Instances data, String outPath) throws Exception {
        log.info("Saving ARFF: {} ({} instances)", outPath, data.numInstances());
        File out = new File(outPath);
        if (out.getParentFile() != null) out.getParentFile().mkdirs();
        ArffSaver saver = new ArffSaver();
        saver.setInstances(data);
        saver.setFile(out);
        saver.writeBatch();
    }
```

File: backend/src/main/java/com/creditminer/service/ModelFactory.java, lines 95-107

```java
    public CostSensitiveClassifier costSensitive(Classifier base, int seed) {
        CostSensitiveClassifier classifier = new CostSensitiveClassifier();
        setSeed(classifier, seed);
        classifier.setClassifier(base);
        CostMatrix costs = new CostMatrix(2);
        costs.setCell(0, 0, 0.0);
        costs.setCell(0, 1, 1.0);
        costs.setCell(1, 0, 5.0);
        costs.setCell(1, 1, 0.0);
        classifier.setCostMatrix(costs);
        classifier.setMinimizeExpectedCost(false);
        return classifier;
    }
```

File: backend/src/main/java/com/creditminer/pipeline/Phase5Pipeline.java, lines 248-256

```java
        Classifier cvClassifier = cloneClassifier(clf);
        Evaluation cv = new Evaluation(train);
        // cvTimeMs wraps only the 10-fold run: classifier copy and Evaluation setup sit outside the timer.
        long cvStart = System.nanoTime();
        cv.crossValidateModel(cvClassifier, train, CV_FOLDS, new Random(SEED));
        long cvTimeMs = elapsedMillis(cvStart);
        long trainStart = System.nanoTime();
        clf.buildClassifier(train);
        long trainTimeMs = elapsedMillis(trainStart);
```

File: backend/src/main/java/com/creditminer/pipeline/Phase5Pipeline.java, lines 273-278

```java
        Evaluation testEvaluation = new Evaluation(train);
        long predictStart = System.nanoTime();
        testEvaluation.evaluateModel(candidate.classifier(), test);
        long predictNanos = System.nanoTime() - predictStart;
        long predictTimeMs = Math.max(1, Math.round(predictNanos / 1_000_000.0));
        double microsPerRecord = predictMicrosPerRecord(predictTimeMs, test.numInstances());
```

File: backend/src/main/java/com/creditminer/cli/CreditMinerCli.java, lines 447-450

```java
    static Path resolve(String value, Path cwd) {
        Path path = Path.of(value);
        return (path.isAbsolute() ? path : cwd.resolve(path)).toAbsolutePath().normalize();
    }
```

# Submission Checklist

<a id="table-25"></a>

**Table 25. Assignment submission checklist.**

| Item | Required by the assignment | Where the repository provides it | Evidence |
| --- | --- | --- | --- |
| 1. Report | `yourMemberIDs_Names\report.pdf` (`docs/SUBMISSION.md:8-10`). | The submitted PDF renders the web paper page at `/report/paper`. `docs/report/REPORT.md` is the detailed version. The builder also copies `docs/report/` (this Markdown file with its figures and images) into `code/docs/report/` (`scripts/build-submission.ps1:183`); the ZIP built on 2026-10-20 predates that step and holds only `web-report.pdf` and `predictions.csv` under `code/docs/`, so the package must be rebuilt before submission. | `scripts/render-report.mjs:28` maps the web page to `report.pdf`. `scripts/build-submission.ps1:211-222` invokes the renderer and checks the page count and blank pages. |
| 2. Code | `code\` with scripts, datasets and executables. The specified layout places `README.md`, `backend\`, `web\`, `docs\` and `scripts\` directly under `code\` (`docs/SUBMISSION.md:10-16`). | The package nests backend, web, db and scripts under `code\source\`. Its `bin\`, `datasets\`, `models\`, `docs\` and `README.md` sit directly under `code\`. | `scripts/build-submission.ps1:166-192` creates the directories and copies the JARs, sources, README, datasets and models. |
| 3. Structure | A team folder named for member IDs and names with two top-level entries, `report.pdf` and `code\` (`docs/SUBMISSION.md:5-10`). | The builder defaults to `ITDSIU23030_TranNamAnh`, creates the team directory under the output directory and names the ZIP after that folder. | `scripts/build-submission.ps1:5,27-28,166-170,211-222` and `scripts/render-report.mjs:28` identify the default name, package paths and PDF destination. |
| 4. Testing | The program handles relative and absolute file paths. | `backend/src/main/java/com/creditminer/cli/CreditMinerCli.java:447-450` resolves a relative path against the working directory and preserves an absolute path. `README.md:213` gives `java -jar backend/target/creditminer-cli.jar preprocess --input backend/data/raw/default_credit_card_clients.csv --out backend/data/processed --seed 42 --train-ratio 0.8`. `README.md:219-225` gives `java -jar D:\01_Workspaces\CreditMiner\backend\target\creditminer-cli.jar predict --model D:\01_Workspaces\CreditMiner\backend\models\RANDOMFOREST_COST.model --test D:\01_Workspaces\CreditMiner\backend\data\processed\test.arff --out D:\01_Workspaces\CreditMiner\backend\data\processed\predictions.csv`. | Recorded run (local build log of 2026-10-20; `dist/` is git-ignored, so the transcript stays on the build machine): `dist/ITDSIU23030_TranNamAnh.build.log:40-49` records absolute-path prediction and `dist/ITDSIU23030_TranNamAnh.build.log:50-69` records relative-path evaluation. Both commands exited with code 0. |
