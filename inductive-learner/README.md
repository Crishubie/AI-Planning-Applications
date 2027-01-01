# ARDAFW AI Inductive Learner Business Process ROI Optimization Applications

The ARDAFW AI Inductive Learner helps you see which business process signals tend to come before a good or a missed return on investment (ROI). Bring your own data, find the patterns that come before an outcome, and test them on data the learner has not seen. A named person approves a finding before it is put to use.

This page is a client guide with sample data. The source code is maintained privately by ARDAFW AI and is not published here.

## What you can use it for

| Domain | Question it answers |
| --- | --- |
| Enterprise processes | Which process paths and resources lead to late payment or delivery? |
| Predictive maintenance | Which observable conditions come before a component failure? |
| Telecom network | Which alarm and topology patterns come before a service outage? |

The sample data uses the Enterprise processes domain for a different question: which early signals come before an investment misses its ROI target?

## Business process ROI optimization

The learner's findings can support decisions about where to put capital, for a project, a business unit or a portfolio.

1. **Set your goal:** target ROI, budget, time horizon and minimum cash.
2. **Learn the signals** that come before a missed target in your own process data.
3. **Compare investment options** against your goal under different market conditions.
4. **Release capital in stages,** and review the plan when new evidence arrives.

Every plan is checked against two requirements: the business must stay solvent, and it must be planned to make a profit. This is a planning check, not a guarantee. A named person approves every release.

**Status:** the learner runs today. The ROI optimizer is at the design stage, and these steps are done with a person, not automatically.

## How to use the learner

1. **Choose a domain.**
2. **Upload your learning data** as CSV, JSON or JSONL. Press **Check the file** first, then **Upload into the graph**.
3. **Discover patterns**, then **State hypotheses**.
4. **Test on unseen data.** Select a file you kept back and press **Compare models**.
5. **Record and approve** the winning explanation under a person's name.
6. **Keep learning** by adding each new batch of data.

Your graph is stored in your browser only. Press **Save graph to file** before you close the page.

## Try it with the sample data

All units and figures in these files are fictional, and the patterns were planted on purpose.

| File | Use it for | Cases | Events |
| --- | --- | --- | --- |
| [learn_investments.csv](sample-data/learn_investments.csv) | Step 2, learning | 120 | 347 |
| [test_investments.csv](sample-data/test_investments.csv) | Step 4, testing | 40 | 128 |

In these files, `late` means the case missed its ROI target and `on_time` means it met the target. The Enterprise processes domain recognizes exactly these two words.

What to expect:

| Signal in the quarter | Missed target, learning file | Missed target, test file |
| --- | --- | --- |
| Rival price cut | 34 of 55 | 13 of 20 |
| Project delayed | 20 of 26 | 9 of 12 |
| Key hire (no planted effect) | 19 of 51 | 9 of 20 |

In our test run, the learner reported the price cut and the project delay as significant patterns, and did not report the key hire. On the test file it kept the price cut as the best explanation, with a balanced accuracy of 68%.

## Columns for the Enterprise processes domain

| Record type | Required columns | Optional columns |
| --- | --- | --- |
| case | case_id, customer_id | order_value, outcome, segment |
| event | activity, case_id, event_id, resource | timestamp |

Put both record types in one file with a `record_type` column, as in the samples.

In your own data, write `late` in the `outcome` column for the result you want to explain. **Check the file** tests the columns, not this word. With any other word, the learner finds no patterns.

## Good to know

- A pattern shows what tends to come before an outcome. It does not prove the cause.
- Small data sets give weak evidence. Always test on data you kept back.
- Results support a decision. They are not financial advice or a promise of returns.
- Leave out personal data that the question does not need.

## Access

The learner is not open to the public yet. Please contact ARDAFW AI for access.
