window.lessons = [
  {
    id: "store",
    group: "Meet the Shop",
    title: "What is retail data?",
    subtitle: "One receipt from one real order opens the whole story.",
    steps: [
      {
        title: "One receipt",
        body: "Look at the shop picture and its three floating tags: Sales, Profit and Discount. Then read one real receipt from 8 November 2016. One customer bought two kinds of products in one order. Row 1: 2 bookcases, sales $261.96, profit $41.91. Row 2: 3 chairs, sales $731.94, profit $219.58. Together this order brought in $993.90 of sales and $261.50 of profit. Sales is the money the shop received; profit is what is left after costs.",
        insight: "A row is one product line, not one whole order."
      },
      {
        title: "One shop, many receipts",
        body: "The whole shop dataset covers 3 Jan 2014 to 30 Dec 2017. It has 9,994 rows, but only 5,009 orders and 793 customers. Do not confuse these: a row is one product line, while an order is the whole receipt. Each order is like one receipt; each row is one item line on that receipt. The average receipt has 1.995 rows, and the largest has 14 rows.",
        insight: "Always ask: are we counting rows or orders?"
      },
      {
        title: "What each row records",
        body: "A row has 21 original facts: order and ship dates, ship mode, customer and segment, city, state and region, product and category, sales, quantity, discount and profit. A segment is just a customer type, such as Consumer, Corporate or Home Office. Cleaning added 11 helper columns, such as Order Year, Profit Margin, Discounted and Is Loss. That makes 32 columns, but the number of rows stays 9,994. Exploring these tables and charts before formal tests is called EDA, short for Exploratory Data Analysis: looking first, testing second.",
        insight: "Features are just useful numbers or labels built from the columns."
      },
      {
        title: "The whole shop in one breath",
        body: "Over four years the shop had $2,297,200.86 in sales, $286,397.02 in profit and 37,873 units sold. Discounts were common: 5,196 of the 9,994 rows had a discount. In the data, a row is called an order in many tables, but here we will keep the wording clear: say row for a line-item and order for the whole receipt.",
        insight: "Big totals come from thousands of small receipts."
      }
    ],
    quiz: {
      question: "The dataset has 9,994 rows. How many whole orders is that?",
      options: ["5,009 orders", "9,994 orders", "793 orders", "37,873 orders"],
      answer: 0,
      why: "There are 9,994 rows but 5,009 unique Order IDs. Rows are product lines; orders are whole receipts."
    }
  },
  {
    id: "center",
    group: "Meet the Shop",
    title: "Mean vs. median",
    subtitle: "What is typical, and how one big value can bend it.",
    steps: [
      {
        title: "Start with a typical row",
        body: "Picture 10 order rows: $10, $20, $30, $40, $50, $60, $70, $80, $90 and $100. The mean, or average, is the total ($550) split evenly: $55. The median is the middle when sorted: also $55. The mean is the balance point; the median is literally the middle number.",
        insight: "Mean and median answer two versions of 'typical'."
      },
      {
        title: "One giant row bends the mean",
        body: "Now change the $100 row to $1,000. The mean jumps to $145, but the median stays $55, because the middle never moved. In the real shop, Sales has mean $229.86 but median $54.49, and one row reaches $22,638.48. The mean is pulled upward by a few huge rows; the median describes the usual row better.",
        insight: "When mean > median, the right tail is pulling the mean."
      },
      {
        title: "Spread: how far apart are the rows?",
        body: "Standard deviation, written SD, is a typical distance of a row from the mean. It is the main spread number: small SD means rows sit close to the mean, large SD means they are far away. Sales has SD $623.25, so a typical row is hundreds of dollars from the mean $229.86. Profit has SD $234.26. A second, simpler view: the range from smallest to largest Sales is $0.44 to $22,638.48.",
        insight: "Centre tells you the middle; spread tells you how much rows disagree."
      },
      {
        title: "Look at the picture",
        body: "A histogram is a chart that stacks rows into dollar bins. Sales piles up below $100 with a long thin right tail; that shape is called right-skewed. Profit piles up near zero with a left tail of losses and a right tail of gains; it is heavy-tailed. The box plot shows the middle half as a box and the tails as whiskers and dots.",
        insight: "Always look at the shape before trusting a mean alone."
      }
    ],
    quiz: {
      question: "Sales has mean $229.86 and median $54.49. What does the gap tell you?",
      options: [
        "A few very large rows pull the mean above the typical row",
        "Most rows are close to $230",
        "The median was calculated wrongly",
        "Profit must also be negative"
      ],
      answer: 0,
      why: "Mean is sensitive to extreme values. Median stays near the middle, so mean > median signals a right-skewed tail."
    }
  },
  {
    id: "spread",
    group: "Meet the Shop",
    title: "The middle 50%",
    subtitle: "Quartiles and fences: a simple way to spot unusual rows.",
    steps: [
      {
        title: "Cut the queue into four",
        body: "Sort 100 row-values from smallest to largest and split at the 25th, 50th and 75th positions. The 25th value is Q1, the 50th is Q2, and the 75th is Q3. These cut-points are called quartiles. They only care about order, not on the size of the dollars.",
        insight: "Quartiles split the rows into four equal-sized groups."
      },
      {
        title: "From cut-points to IQR",
        body: "IQR means interquartile range: IQR = Q3 - Q1. It is the width of the box holding the middle 50% of rows. The same idea gives quartiles for any column, one column at a time. IQR ignores the extreme tails, so it stays calm even when a few rows are giant.",
        insight: "IQR is a spread measure that resists outliers."
      },
      {
        title: "Real quartiles",
        body: "For Sales, Q1 is $17.28 and Q3 is $209.94, so IQR = $192.66. For Profit, Q1 is $1.73 and Q3 is $29.36, so IQR = $27.64. The middle half of rows is very small in dollars, while a tiny number of rows go far beyond.",
        insight: "Most rows are small; the big rows are rare."
      },
      {
        title: "Fences and outliers",
        body: "A common fence is Q1 - 1.5 x IQR on the low side and Q3 + 1.5 x IQR on the high side. For Sales, the high fence is $498.93, and 1,167 rows (11.68%) sit above it. For Profit, fences are -$39.72 and $70.82, flagging 1,881 rows (18.82%). A flagged row is a clue, not a mistake to delete.",
        insight: "Outliers can be genuine big transactions, so investigate before removing."
      }
    ],
    quiz: {
      question: "Sales Q1 is $17.28 and Q3 is $209.94. What is the IQR?",
      options: ["$192.66", "$54.49", "$209.94", "$17.28"],
      answer: 0,
      why: "IQR = Q3 - Q1 = 209.94 - 17.28 = $192.66. It is the width of the middle 50% box."
    }
  },
  {
    id: "iqr",
    group: "Meet the Shop",
    title: "Outliers: z vs IQR",
    subtitle: "Two different spotlights on an unusual row.",
    steps: [
      {
        title: "The z-score ruler",
        body: "A z-score says how many standard deviations a row sits from the mean. Formula: z = (row - mean) / SD. For Sales, mean $229.86 and SD $623.25 give z = 0.43 for a $500 row. A row far beyond 3 SD is often flagged as unusual; Sales has 127 rows (1.27%) with |z| > 3, and Profit has 107 rows (1.07%).",
        insight: "z is measured in SD units, so signs and distance matter."
      },
      {
        title: "Why two rules disagree",
        body: "For Sales, the z rule flags 127 rows and the IQR rule flags 1,167. Both are allowed to be right: z is sensitive to the shape and SD of the whole column, while IQR uses the middle box and ignores tails. A highly skewed column like Sales makes IQR flag more modestly-high rows, while z waits until a row is truly huge.",
        insight: "Outlier rules are conventions, not laws of nature."
      },
      {
        title: "What to do with a flag",
        body: "An outlier is still a real transaction, so never delete it just because a rule flagged it. Check it: is it a typo? wrong units? a bulk order? an extreme loss? Record the decision. The two genuine stars here are a +$8,399.98 copier row and a -$6,599.98 machine row; both stay in the analysis and are tested later with Cook's distance.",
        insight: "A flag starts a conversation; it does not automatically mean 'remove'."
      },
      {
        title: "IQR fences in practice",
        body: "Using the fences, Sales flags $0.44 to $498.93 as inside and values above $498.93 as flags; Profit uses -$39.72 and $70.82. A negative profit fence means losses below about -$40 are unusual. Fences are descriptive; they do not prove that a row is bad data.",
        insight: "A flagged row is a question: who, what, and why?"
      }
    ],
    quiz: {
      question: "Sales fence high is Q3 + 1.5 x IQR. With Q3 $209.94 and IQR $192.66, what is it?",
      options: ["$498.93", "$402.60", "$209.94", "$17.28"],
      answer: 0,
      why: "209.94 + 1.5 x 192.66 = 209.94 + 288.99 = $498.93. Rows above this are flagged by the IQR rule."
    }
  },
  {
    id: "zscore",
    group: "Shape and Normality",
    title: "A score you can compare",
    subtitle: "Standardizing turns different units into the same ruler.",
    steps: [
      {
        title: "Standardize one value",
        body: "Suppose a row has Sales $500. With mean $229.86 and SD $623.25: z = (500 - 229.86) / 623.25 = 0.43. Later we will compare that with the giant $22,638 row, which is far away. That means the row is 0.43 SD above the mean. Standardizing is the process; z is the number. Formula: z = (value - mean) / SD.",
        insight: "Subtract the mean, then divide by SD; units cancel."
      },
      {
        title: "Why 0.43 is useful",
        body: "A z of 0 means exactly average; z of 2 means two SD above; z of -2 means two SD below. In a roughly bell-shaped column, about 68% of rows lie between z = -1 and +1, and about 95% between -2 and +2. For Sales this is approximate because the shape is skewed, so treat those percentages as a guide, not a promise.",
        insight: "z puts every column on one comparable scale."
      },
      {
        title: "A very large z",
        body: "The biggest Sales row is $22,638.48, which has z = (22,638.48 - 229.86) / 623.25 = 35.95. That is not a rounding quirk; it says this row is enormous compared with a typical Sales row. For Profit, the worst row is -$6,599.98, giving z = -28.30. These are real transactions.",
        insight: "Large |z| means 'far from the mean', not 'wrong'."
      },
      {
        title: "z and probability",
        body: "For a normal bell curve, z maps to a tail probability using a standard normal table or software. Example: monthly sales mean $47,858 and SD $25,196; for a $60,000 month, z = (60,000 - 47,858) / 25,196 = 0.48. A normal model says about 31.5% of months exceed $60,000. But whether monthly sales are normal is exactly what we must check next.",
        insight: "z is a bridge to probability only after the shape check."
      }
    ],
    quiz: {
      question: "A $500 Sales row has z = 0.43. What does that say?",
      options: [
        "It is 0.43 SD above the mean",
        "It is 0.43 dollars above the mean",
        "It is in the top 0.43%",
        "It is 43% of the mean"
      ],
      answer: 0,
      why: "z is in standard-deviation units. z = (500 - 229.86) / 623.25 = 0.43, so it is 0.43 SD above the mean."
    }
  },
  {
    id: "normal",
    group: "Shape and Normality",
    title: "The bell curve",
    subtitle: "A symmetric ideal; reality rarely matches it perfectly.",
    steps: [
      {
        title: "What a normal curve looks like",
        body: "A normal distribution is a smooth, symmetric bell centred at its mean. Its spread is set by SD: narrow bells have small SD, wide bells have large SD. About 68% of values lie within one SD of the mean, and about 95% within two. The curve is fixed by just two numbers: mean and SD.",
        insight: "Normal is a shape, not a requirement for every dataset."
      },
      {
        title: "Does Sales look normal?",
        body: "No. Sales is right-skewed: most rows are small and a few are huge. Its skewness is 12.97, and the mean $229.86 is far above the median $54.49. A bell curve would be symmetric around one centre; these data have a long right tail.",
        insight: "Mean > median and a long tail are strong clues of skew."
      },
      {
        title: "Does Profit look normal?",
        body: "No. Profit piles up near $0 to $30, with a heavy left tail of losses and a heavy right tail of gains. It has extreme skew (7.56) and 397.2 kurtosis; kurtosis measures how heavy the tails are compared with a normal bell. So a normal model would badly misrepresent typical Profit.",
        insight: "Heavy tails mean extremes happen more often than a bell predicts."
      },
      {
        title: "Why it still matters",
        body: "Many tests assume normal residuals or use large-sample approximations. We do not need raw Sales to be normal; we check residuals and also use Welch tests, rank tests, and robust checks. 'Not normal' is not a failure; it tells us which tools are safer.",
        insight: "Normality is a check-box to verify, not a box to force."
      }
    ],
    quiz: {
      question: "Which pair of numbers defines a normal curve?",
      options: ["Mean and SD", "Median and IQR", "Q1 and Q3", "Min and max"],
      answer: 0,
      why: "A normal curve is symmetric and fixed by its mean (centre) and standard deviation (spread)."
    }
  },
  {
    id: "qq",
    group: "Shape and Normality",
    title: "Reading a Q-Q plot",
    subtitle: "Three panels: sales, profit, monthly totals.",
    steps: [
      {
        title: "How to read any Q-Q plot",
        body: "A normal Q-Q plot sorts your data from smallest to largest and compares each value with what a normal distribution would predict at the same rank. Q-Q stands for Quantile-Quantile: it matches low with low, middle with middle and high with high. The blue dots are your data; the orange straight line is the normal reference. If the shape were normal, dots would hug the line. Always read three things: the middle, the ends, and the slope.",
        insight: "Dots on the line mean 'looks normal'; bends mean 'shape differs'."
      },
      {
        title: "Panel A: Order Sales (n = 500 sample)",
        body: "The dots are flat near the left, then curve far above the line on the right. That upward curve is a right tail much longer than normal: a few sales are huge. The sample mean is $224.14 and SD $509.35; the largest sampled value is $4,548.81, about z = 8.49. Shapiro W = 0.4438, p < 0.001. Read it as: not normal, strongly right-skewed.",
        insight: "An upward bend at the right end means a heavy right tail."
      },
      {
        title: "Panel B: Order Profit (n = 500 sample)",
        body: "The line is flat through the middle, then dives down at the left and shoots up at the right. That classic S with both tails far from the line means many extreme losses and gains. The lowest sampled Profit is -$1,850.95, about z = -12.39. Shapiro W = 0.4311, p < 0.001. Read it as: not normal, heavy-tailed on both sides.",
        insight: "Dots below the line on the left mean more negative extremes than normal."
      },
      {
        title: "Panel C: Monthly Total Sales (n = 48)",
        body: "Dots sit close to the orange line for most months, with small wiggles at the ends. The lowest month is Feb 2014 at $4,519.89; the highest is Nov 2017 at $118,447.82; mean $47,858, SD $25,196. Shapiro W = 0.9553, p = 0.0653. With alpha 0.05 we fail to reject normality: this is not proof that months are normal. With only 48 months, a test has low power to detect mild non-normality.",
        insight: "Failing to reject normality is not the same as proving normality."
      }
    ],
    quiz: {
      question: "Panel C has Shapiro p = 0.0653 at alpha 0.05. What is the correct reading?",
      options: [
        "Fail to reject normality; this is not proof that monthly sales are normal",
        "Prove monthly sales are exactly normal",
        "Reject normality and prove monthly sales are skewed",
        "The test is invalid because n is 48"
      ],
      answer: 0,
      why: "p = 0.0653 is above 0.05, so we lack evidence against normality. That is not proof of normality, especially with only 48 months."
    }
  },
  {
    id: "shapiro",
    group: "Shape and Normality",
    title: "Shapiro-Wilk and the p-value",
    subtitle: "A formal check with a clear null and a clear limit.",
    steps: [
      {
        title: "What the test asks",
        body: "Shapiro-Wilk compares your sorted values with a normal bell. Its null hypothesis H0 is 'the data come from a normal distribution'; the alternative is 'they do not'. Its statistic W runs from near 0 to 1: 1 means perfect agreement with a normal shape. The p-value is the chance of seeing a W this far from 1 if H0 were true.",
        insight: "H0 is the boring default; the test looks for evidence to doubt it."
      },
      {
        title: "p-value and alpha, plainly",
        body: "A p-value is a probability under H0; it is not the probability that H0 is true. Alpha is your decision line chosen before seeing data, here 0.05. If p < 0.05, reject H0; if p >= 0.05, fail to reject H0. Rejecting does not tell you how big or important the departure is.",
        insight: "Small p = evidence against H0, not proof of a big effect."
      },
      {
        title: "The real results",
        body: "Order Sales sample: W = 0.4438, p < 0.001, reject normality. Order Profit sample: W = 0.4311, p < 0.001, reject normality. Monthly Sales: W = 0.9553, p = 0.0653, fail to reject normality at alpha 0.05. Remember: 'fail to reject' only means not enough evidence in this sample.",
        insight: "Report the test, the decision, and the caveat together."
      },
      {
        title: "Why n = 500?",
        body: "Shapiro-Wilk is designed for small-to-moderate samples; for n > 5,000 it is overly sensitive and can flag trivial departures. The notebook therefore drew a fixed random sample of 500 rows from each order column, and used all 48 monthly totals. That is why the numbers above say n = 500 and n = 48.",
        insight: "Sample size changes what a test can detect."
      }
    ],
    quiz: {
      question: "What does a p-value of 0.0653 at alpha 0.05 mean?",
      options: [
        "Not enough evidence to reject H0",
        "H0 is true",
        "Monthly sales are perfectly normal",
        "The probability that H0 is true is 0.0653"
      ],
      answer: 0,
      why: "p is above alpha, so we fail to reject H0. Failure to reject is not proof that H0 is true."
    }
  },
  {
    id: "clt",
    group: "Chance and Sampling",
    title: "CLT: averages settle down",
    subtitle: "How messy individual rows become predictable averages.",
    steps: [
      {
        title: "The central limit theorem in one line",
        body: "The central limit theorem, or CLT, says: take independent observations with a finite mean and variance; the distribution of their sample mean gets closer to a normal bell as the sample size n grows. It is the mean that becomes normal, not the raw rows. A larger n makes the bell narrower and the mean less wobbly.",
        insight: "CLT is about averages, not about individual receipts."
      },
      {
        title: "A concrete new-order example",
        body: "Sales is far from normal, yet if you averaged the Sales of 100 new independent rows, the CLT predicts that average is approximately normal with mean $229.86 and SD equal to $623.25 / sqrt(100) = $62.33. So a sample mean near $230 is expected, and a mean of $500 would be about 4.3 SD away, very surprising.",
        insight: "The SD of an average shrinks by the square root of n."
      },
      {
        title: "But there are conditions",
        body: "The CLT is a large-sample promise, not a guarantee for every dataset. Rows that are tied together in the same order or month are not independent, heavy tails make convergence slow, and n = 48 is small for a heavily skewed monthly series. Practically: check n, check dependence, and prefer exact or robust tests when the data are not simple random samples.",
        insight: "No CLT guarantee means check the assumptions every time."
      },
      {
        title: "Where this project uses it",
        body: "The 18.72% loss rate uses a normal approximation for a single proportion only after checking n x p0 and n x (1 - p0) are large (1,499 and 8,495). The t-tests on mean profit use large n and also run Welch; the tests that do not rely on normality (Mann-Whitney, Kruskal-Wallis) back up the conclusions. The forecast is not a CLT use at all.",
        insight: "CLT justifies some tests; it is not a universal excuse."
      }
    ],
    quiz: {
      question: "Which statement is a correct CLT claim?",
      options: [
        "Sample means tend to a normal bell as n grows, under assumptions",
        "Every raw row becomes normal in a large dataset",
        "48 monthly values must be normal",
        "The CLT proves the forecast is accurate"
      ],
      answer: 0,
      why: "The CLT is about the sampling distribution of the mean, not about raw rows, and it needs independent observations and finite variance."
    }
  },
  {
    id: "binomial",
    group: "Chance and Sampling",
    title: "Counting successes: binomial",
    subtitle: "Ten discounted rows, each a win or a loss.",
    steps: [
      {
        title: "The binomial setup",
        body: "A binomial model needs: a fixed number n of trials, two outcomes (success or failure), the same success probability p each time, and independent trials. Example: 10 discounted order rows, each either a loss (Profit < 0) or not. Let X be the number of losses. The binomial probability formula is C(n, x) x p^x x (1 - p)^(n - x), where C(n, x) counts the number of ways to choose x losses among n trials.",
        insight: "Binomial counts successes in independent yes/no trials."
      },
      {
        title: "The real p",
        body: "Among all 5,196 discounted rows, 1,871 had a loss. So p-hat = 1,871 / 5,196 = 0.3601. On average, 10 discounted rows would give n x p-hat = 3.60 losses. Note this is a row-level rate, not a rate per whole order.",
        insight: "p-hat is an observed proportion; it is our estimate of p."
      },
      {
        title: "Calculate P(X >= 5)",
        body: "We want the chance of 5 or more losses in 10 discounted rows. Use the upper tail: P(X = 5) through P(X = 10), or 1 - P(X <= 4). With p-hat = 0.3601, the answer is 27.10%. In symbols: P(X >= 5 | n = 10, p = 0.3601) = 0.2710. Doing all 10 rows one by one is slow; software adds the tail.",
        insight: "Tail probability answers 'at least this many?'."
      },
      {
        title: "What it means, and what it does not",
        body: "If the true loss rate for discounted rows were exactly 36.01% and rows were independent, about 27% of batches of 10 would show 5 or more losses. This is not evidence that the rate is 36.01%; it is a model-based what-if. It also assumes independence: rows in the same order are linked, so interpret it as a teaching calculation, not a proof.",
        insight: "Probability models shine when assumptions are named out loud."
      }
    ],
    quiz: {
      question: "What is the observed loss rate among discounted rows?",
      options: ["1,871 / 5,196 = 36.01%", "1,871 / 9,994 = 18.72%", "4,798 / 9,994 = 48.0%", "1,348 / 1,393 = 96.8%"],
      answer: 0,
      why: "Filter to Discounted == 1 first: 5,196 eligible rows, of which 1,871 are losses, giving 36.01%. The 18.72% figure uses all rows."
    }
  },
  {
    id: "target",
    group: "Chance and Sampling",
    title: "What is a target?",
    subtitle: "The question we choose to answer, made precise.",
    steps: [
      {
        title: "Target means the quantity",
        body: "In inference, a target is the unknown quantity about the whole population that you want to learn. Example: the true mean Profit of all discounted order rows. We cannot see all future rows, so we estimate it from a sample, a selected set of rows used to represent the whole. In this project the main targets are: mean profit difference (discounted vs full price), overall loss rate, profit differences across category and region, loss association with category or region, and the sales forecast.",
        insight: "Say the target in words before choosing a test."
      },
      {
        title: "Null and alternative",
        body: "A null hypothesis H0 is the default claim, usually 'no difference' or 'no association'. The alternative H1 is what you want evidence for. For the loss rate: H0 says p = 0.15; H1 says p > 0.15. You use the data to see whether evidence is strong enough to reject H0. H0 is never 'proven' true.",
        insight: "H0 is a target for evidence, not a factual belief."
      },
      {
        title: "Uncertainty is not error",
        body: "Uncertainty means our number would change if we saw another sample. A 95% confidence interval gives a range of plausible values for the target: for the loss rate, [17.97%, 19.50%]. A p-value measures evidence against H0; a confidence interval measures plausible size. Report both whenever possible; they answer different questions.",
        insight: "A p-value says 'is it real?'; an interval says 'how big could it be?'."
      },
      {
        title: "One target, one decision",
        body: "Choose the test to match the target: difference in means across two groups uses Welch t; one proportion vs a benchmark uses a z-test; three or more means uses ANOVA; two categorical variables use chi-square; a numeric prediction uses regression. Never shop for a test after seeing the answer; write down H0, alpha and the direction first.",
        insight: "Write the target and H0 before looking at p."
      }
    ],
    quiz: {
      question: "For the loss-rate benchmark test, what is H0?",
      options: ["The true loss rate is 15%", "The true loss rate is above 15%", "The sample loss rate is 18.72%", "Profit is normally distributed"],
      answer: 0,
      why: "The benchmark is the null: H0: p = 0.15, with H1: p > 0.15. The sample 18.72% is used as evidence, not as the hypothesis."
    }
  },
  {
    id: "inference",
    group: "Claims and Tests",
    title: "From sample to claim",
    subtitle: "The t-test, the z-test, and why Welch is the safe default.",
    steps: [
      {
        title: "A p-value in one breath",
        body: "A p-value answers: if H0 were true, how likely is a result at least this extreme? It is not the probability that H0 is true. When p is below alpha (usually 0.05), the data are unusual under H0, so we reject H0. When p is above alpha, we do not reject H0; that does not prove H0.",
        insight: "p is a surprise-o-meter under a fixed null story."
      },
      {
        title: "Welch t-test: discounted vs full price",
        body: "Target: difference in mean Profit, discounted rows minus non-discounted rows. H0: difference = 0. Results: discounted mean -$6.66 (n = 5,196), non-discounted mean $66.90 (n = 4,798), difference -$73.56, 95% CI [-$82.72, -$64.40]. Welch t with 9,162.2 df = -15.74, p < 0.001; Cohen's d = -0.318 (a small-to-moderate effect). Reject H0: mean profit is lower for discounted rows.",
        insight: "Welch keeps the difference in means while allowing unequal SDs."
      },
      {
        title: "Why not just the pooled t-test?",
        body: "The pooled t-test assumes both groups have the same variance. A Levene test checks that: here p = 0.135, so it did not reject equal variances, yet Welch is still the safe default because it remains valid when variances differ. Levene not rejecting is not proof of equal spread; Welch does not require that assumption at all.",
        insight: "Be safe by default: use Welch unless the pooled model is clearly justified."
      },
      {
        title: "Backup and a second target",
        body: "Because Profit is heavy-tailed, the notebook also ran Mann-Whitney U (6,266,805.5, p < 0.001), a rank test that does not assume normality; it agrees with the conclusion. For the loss-rate target, 1,871 / 9,994 = 18.72% vs a 15% benchmark: z = 10.42, one-sided p < 0.001, rejected. The normal approximation is valid here because n x p0 = 1,499 and n x (1 - p0) = 8,495 are both large.",
        insight: "When one test relies on shape, a rank test is a useful second opinion."
      }
    ],
    quiz: {
      question: "Why use Welch's t-test instead of the pooled t-test?",
      options: [
        "It does not assume the two groups have equal variance",
        "It guarantees normality",
        "It tests proportions instead of means",
        "It only works for scaled data"
      ],
      answer: 0,
      why: "Welch adjusts the degrees of freedom and SE for unequal group variances, so it is safer and still works when variances are similar."
    }
  },
  {
    id: "anova",
    group: "Claims and Tests",
    title: "Three or more groups",
    subtitle: "ANOVA, Tukey, Welch and Kruskal-Wallis side by side.",
    steps: [
      {
        title: "Why not many t-tests?",
        body: "With 3 categories you would need 3 pairwise t-tests; with 4 regions, 6. Running many tests inflates the chance of at least one false alarm. ANOVA compares all group means at once. H0: all group means are equal. F is the ratio of between-group variation to within-group variation; a large F means the means sit farther apart than noise alone would explain.",
        insight: "ANOVA answers 'does any group differ?', then Tukey says which."
      },
      {
        title: "Profit by category",
        body: "Group means: Furniture $8.70 (n = 2,121), Office Supplies $20.33 (n = 6,026), Technology $78.75 (n = 1,847). Classic ANOVA: F(2, 9991) = 54.31, p < 0.001, eta-squared = 0.0108 (about 1.1% of profit variation). Welch ANOVA F = 24.08, p < 0.001; Kruskal-Wallis H = 445.90, p < 0.001. Reject H0. Tukey: Technology differs from both Furniture and Office Supplies; Furniture vs Office Supplies is not significant (p = 0.118).",
        insight: "A tiny eta-squared means the group difference is real but explains little variation."
      },
      {
        title: "Profit by region — the classic p = 0.0489 trap",
        body: "Means: Central $17.09, East $32.14, South $28.86, West $33.85. Classic ANOVA F(3, 9990) = 2.62, p = 0.0489 would reject 0.05, but Central's SD is huge ($291.49) so Levene p < 0.001 (unequal variances). Welch ANOVA F = 2.10, p = 0.0974 fails to reject; Kruskal-Wallis H = 227.90, p < 0.001 rejects on rank distributions. Tukey only flags Central vs West (p = 0.043).",
        insight: "Do not trust one p-value when the assumptions are shaky; report the disagreement."
      },
      {
        title: "Category x Region interaction",
        body: "Two-way ANOVA tests whether the category effect changes by region. Interaction: F(6, 9982) = 0.89, p = 0.5042, fail to reject H0. So the category effect is roughly additive across regions; you can talk about a main category effect without one region flipping the story. Main category effect F(2, 9982) = 54.21, p < 0.001; region p = 0.0528.",
        insight: "Check interaction first; if it is not significant, main effects are simpler to picture."
      }
    ],
    quiz: {
      question: "Classic ANOVA on region gives p = 0.0489, Welch gives p = 0.0974. What is the honest report?",
      options: [
        "The result depends on the test; Welch and Kruskal-Wallis disagree, so the region claim is fragile",
        "Report 0.0489 only; the others do not matter",
        "Region is proven to have no effect",
        "Use t-tests until one is significant"
      ],
      answer: 0,
      why: "Unequal variances (Central SD is high; Levene p < 0.001) make the classic ANOVA fragile. Report both results and the rank test, not the most convenient p."
    }
  },
  {
    id: "risk",
    group: "Into the Business",
    title: "Risk in a table",
    subtitle: "Chi-square, relative risk, odds ratio and the discount cliff.",
    steps: [
      {
        title: "Chi-square: are two labels linked?",
        body: "A chi-square test compares observed counts in a table with counts expected if the two labels were independent. H0: no association. On a Contingency table, chi-square = sum over cells of (observed - expected)^2 / expected. Category x Is_Loss: chi-square(2) = 395.05, p < 0.001; Cramer's V = 0.199 (a weak-to-moderate association). Region x Is_Loss: chi-square(3) = 436.70, p < 0.001; V = 0.209.",
        insight: "Large chi-square means counts are far from the no-association table."
      },
      {
        title: "The huge 2x2 table",
        body: "Split rows by discount tier: high discount (> 20%) vs 20% or less, and by loss vs no loss. For high discount: 1,348 losses out of 1,393 = 96.77%; for 20% or less: 523 out of 8,601 = 6.08%. chi-square(1) = 6,479.73, p < 0.001, phi = 0.805. This is the core risk finding: deep discounts and losses go together in this data.",
        insight: "A 2x2 table turns a relationship into two simple percentages."
      },
      {
        title: "Relative risk and odds ratio",
        body: "Relative risk RR = risk when exposed / risk when not exposed = 96.77% / 6.08% = 15.91 (95% CI 14.64 to 17.30). So high-discount rows are about 16 times as likely to be losses. Odds ratio OR = odds(exposed) / odds(unexposed) = (1,348 / 45) / (523 / 8,078) = 462.68. OR is much bigger than RR because the event is common; in a 2x2 table it is the cross-product, and its size is not a direct risk multiplier.",
        insight: "RR compares risks; OR compares odds. Say which one you are quoting."
      },
      {
        title: "Do not confuse link with cause",
        body: "This is observational data: high discounts co-occur with losses. A discount might cause the loss, or managers might discount items already losing money. The notebook's what-if simulation (capping discounts) is a model-based scenario, not a randomized experiment. The honest claim: association is very strong; the causal claim needs a controlled test or stronger design. Also note discount was applied to 13.9% of rows at > 20%, and 88.7% of loss dollars came from those rows.",
        insight: "Strong association narrows the suspects; it does not convict."
      }
    ],
    quiz: {
      question: "High-discount loss risk is 96.77%, low-discount risk is 6.08%. What is the relative risk?",
      options: ["15.91", "462.68", "0.805", "6,479.73"],
      answer: 0,
      why: "RR = 96.77% / 6.08% = 15.91. The odds ratio is 462.68; the phi coefficient is 0.805; 6,479.73 is the chi-square statistic."
    }
  },
  {
    id: "regression",
    group: "Into the Business",
    title: "Predicting profit",
    subtitle: "OLS, R-squared, diagnostics and Cook's distance.",
    steps: [
      {
        title: "What an OLS model is",
        body: "Ordinary least squares (OLS) fits a formula like Profit = intercept + b1 x Sales + b2 x Discount + ... by choosing numbers that make squared prediction errors as small as possible. Each slope says: if this input rises by 1 unit and others stay fixed, predicted profit changes by roughly b dollars. It fits patterns in this historical data; it does not prove cause.",
        insight: "Regression is a forecast formula built by minimizing squared errors."
      },
      {
        title: "Two models",
        body: "Model 1 uses Sales, Discount, Quantity, Category and Region: R-squared 0.280, adjusted R-squared 0.280, residual SD $198.78. Model 2 adds Sales x Discount: adjusted R-squared 0.723, F(9, 9984) = 2,898.4, p < 0.001, residual SD $123.30. R-squared is the share of profit variation explained; adjusted R-squared penalizes extra inputs. The interaction matters: the profit per sales dollar depends on discount level.",
        insight: "A high R-squared is not proof of a good or causal model."
      },
      {
        title: "Reading the coefficients",
        body: "In Model 2, Sales slope is $0.386 and Sales x Discount is -$1.239 (both p < 0.001). Roughly: at 0% discount, $1 more sales predicts about $0.39 more profit; at 50% discount, the extra sales effect is $0.39 + 0.5 x (-$1.239) = -$0.23, i.e. more sales can hurt. Region and Quantity terms should be read with care; HC3 robust standard errors confirm the interaction and category stay significant.",
        insight: "With an interaction, never read the main slope alone."
      },
      {
        title: "Diagnostics and influence",
        body: "VIF values are at most 1.043, so multicollinearity is not a problem (VIF < 5 is a common rule). Breusch-Pagan p < 0.001 flags unequal variance, so HC3 robust standard errors were also checked. Durbin-Watson = 2.020 (near 2 suggests no autocorrelation). Residual Shapiro W = 0.4885, p < 0.001, so residuals are heavy-tailed; slopes can still be useful, but prediction intervals are wide. A $500 Technology West row with 10% discount predicts $124.11 profit (95% mean CI $117.39 to $130.82, 95% prediction interval -$117.69 to $365.90).",
        insight: "Diagnostics tell you which uncertainty to trust: mean intervals are tight, individual predictions are wide."
      },
      {
        title: "Cook's distance",
        body: "Cook's distance measures how much a single row changes the fitted model; a common flag is D > 4/n (about 0.00040 here, flagging 249 rows). The big Copier and Machine rows do matter, but refitting without the top 10 influential rows changes adjusted R-squared from 0.723 to 0.756 and keeps slopes close; without all flagged rows it goes to 0.791. The main story survives, which is why the full data were retained.",
        insight: "Influence analysis asks 'would the conclusion change without this row?'"
      }
    ],
    quiz: {
      question: "What does adjusted R-squared = 0.723 mean?",
      options: [
        "About 72.3% of Profit variation is explained, after penalizing extra inputs",
        "The model is 72.3% likely to be true",
        "72.3% of predictions are exactly right",
        "Profit will rise 72.3% next year"
      ],
      answer: 0,
      why: "R-squared measures explained variation in the sample. Adjusted R-squared is the version penalized for extra predictor terms, not a truth probability."
    }
  },
  {
    id: "forecast",
    group: "Into the Business",
    title: "Monthly sales forecast",
    subtitle: "Patterns in time, tested honestly, with limits.",
    steps: [
      {
        title: "Build a monthly series",
        body: "Group all rows by Order Date month and add Sales. That gives 48 monthly totals, Jan 2014 to Dec 2017. The mean month is $47,858, SD $25,196, and the range is huge: Feb 2014 was $4,520; Nov 2017 was $118,448. Now each point is a month, not a row.",
        insight: "Aggregation changes the unit; always name it."
      },
      {
        title: "Decompose the pattern",
        body: "An additive decomposition splits each month into trend + seasonal + residual. The trend rose from about $40,518 to $61,650 across the window. Seasonal effects are large: December adds about $34,995, November adds about $33,053, September adds about $28,869, while February subtracts about $28,142 and January about $19,010. Residuals range about -$11,055 to +$13,460.",
        insight: "Trend is the slow drift; season is the repeating calendar shape."
      },
      {
        title: "Test like it is real forecasting",
        body: "Train on 2014-2016 (36 months) and score on 2017 (12 unseen months). RMSE and MAE are average prediction errors in dollars (lower is better). Holt-Winters additive had RMSE $12,541 and MAE $11,453, better than SARIMA ($15,392 RMSE), multiplicative Holt-Winters ($16,384), seasonal naive ($18,986) and 3-month moving average ($31,209). This holdout test is evidence for model choice, not proof of future accuracy.",
        insight: "A model earns trust on data it has not seen."
      },
      {
        title: "The forecast",
        body: "Refit Holt-Winters additive on all 48 months and forecast Jan-Jun 2018: Jan $49,693, Feb $41,840, Mar $74,871, Apr $61,537, May $68,508, Jun $65,393; total $361,842. The notebook's 95% band is roughly forecast +/- 1.96 x $12,541, so about +/- $24,580. Treat it as a scenario: only 48 months, no evidence monthly sales are normal, and a forecast is not a test of normality.",
        insight: "A forecast is a qualified guess; state its error range and its limits."
      }
    ],
    quiz: {
      question: "What does RMSE measure in the 2017 holdout?",
      options: [
        "Typical dollar size of forecast errors on unseen months",
        "The probability the forecast is correct",
        "The percentage of explained sales",
        "The number of months in the data"
      ],
      answer: 0,
      why: "RMSE is the square root of average squared prediction error, in dollars. Lower is better; it says how far forecast guesses missed, not how likely the model is to be true."
    }
  }
];

window.glossary = {
  "retail data": "Records of a shop's transactions, usually one row per product line, with dates, products, sales, quantity, discount and profit.",
  "row": "One product line inside an order, also called a line-item. Here there are 9,994 rows.",
  "order": "One whole receipt, identified by an Order ID. There are 5,009 orders, so one order can contain several rows.",
  "line-item": "Another name for a row: one product line inside a receipt or order.",
  "distribution": "The pattern of how often values occur, usually shown as a histogram or described by its centre and spread.",
  "tail": "The far end of a distribution or probability calculation, such as the very large Sales rows or the chance of 5 or more losses.",
  "proportion": "A part divided by the whole, written between 0 and 1 or as a percent. The loss rate 18.72% is a proportion.",
  "normal approximation": "Using a normal bell curve to estimate a probability, valid only when its conditions are checked. The loss-rate z-test is one example.",
  "rank test": "A test that works with the order of values instead of the raw numbers, so it does not require normality. Mann-Whitney and Kruskal-Wallis are rank tests.",
  "holdout": "The part of the data kept aside to score a model, here the 12 months of 2017 used to compare forecast models.",
  "dummy variable": "A 0/1 column that turns a category such as Region into numbers a regression can use.",
  "feature": "A column or calculated value used to describe or predict, for example Profit Margin or Is Loss.",
  "EDA": "Exploratory Data Analysis: looking at tables, charts and summaries to understand a dataset before formal testing. It is the descriptive step before inference.",
  "mean": "The arithmetic average: add all values and divide by how many values there are.",
  "median": "The middle value when all values are sorted from smallest to largest.",
  "standard deviation (SD)": "A typical distance of a value from the mean; a larger SD means the column is more spread out. Same units as the data.",
  "skewness": "A number describing lack of symmetry. A positive skew means a long right tail; 12.97 for Sales is strongly right-skewed.",
  "kurtosis": "A measure of how heavy the tails are compared with a normal bell; high kurtosis for Profit (397.2) means many extreme values.",
  "quartiles": "The cut-points that divide sorted values into four equal-sized parts: Q1 at 25%, Q2 (median) at 50%, Q3 at 75%.",
  "Q1": "The first quartile: 25% of values are at or below it. For Sales here, Q1 = $17.28.",
  "Q3": "The third quartile: 75% of values are at or below it. For Sales here, Q3 = $209.94.",
  "IQR": "Interquartile range = Q3 minus Q1. It is the width of the middle 50% and ignores extreme tails.",
  "outlier": "A value far from the rest of a column. It is a flag for investigation, not automatically a mistake or a reason to delete a row.",
  "z-score": "The number of standard deviations a value sits from the mean: z = (value - mean) / SD. z = 0 means exactly at the mean.",
  "standardizing": "Converting a value to a z-score by subtracting the mean and dividing by the SD.",
  "normality": "The condition of following a normal bell-shaped distribution. It is checked with a histogram, a Q-Q plot and a Shapiro-Wilk test, not assumed.",
  "normal distribution": "A smooth symmetric bell curve fixed by its mean and SD; about 68% of values fall within one SD of the mean and about 95% within two.",
  "bell curve": "A friendly name for the normal distribution's symmetric shape.",
  "Q-Q plot": "Quantile-Quantile plot. It plots sorted data against the values a normal distribution would predict at the same positions; points on the straight line suggest a normal shape.",
  "Shapiro-Wilk test": "A formal normality test: H0 says the data are normally distributed. W near 1 means close to normal; a small p-value rejects normality.",
  "p-value": "The probability of seeing a result at least this extreme if H0 were true. It is not the probability that H0 is true.",
  "probability": "A number from 0 to 1 saying how likely an event is; 0.2710 means 27.10%.",
  "histogram": "A chart that puts values into bins and shows how many rows fall in each bin; the shape shows skew and tails at a glance.",
  "box plot": "A chart of five numbers: minimum, Q1, median, Q3 and maximum. The box spans Q1 to Q3 and holds the middle 50% of rows.",
  "right-skewed": "A distribution with a long right tail: most values are small and a few are very large. Sales here is strongly right-skewed.",
  "heavy-tailed": "A distribution where extreme values are much more common than a normal bell would predict; Profit here has heavy tails on both sides.",
  "multicollinearity": "When predictor columns are strongly related to each other, making their separate slopes hard to interpret. VIF is the usual check.",
  "autocorrelation": "When leftover errors are related to each other over time or row order. Durbin-Watson checks for it.",
  "heteroscedasticity": "When the spread of residuals changes across predicted values. Breusch-Pagan checks it; HC3 adjusts standard errors.",
  "post-hoc test": "A follow-up test after ANOVA that compares specific pairs of groups, such as Tukey HSD.",
  "one-sided test": "A test that looks for a difference in one chosen direction only; here, is the loss rate above 15%?",
  "SARIMA": "A seasonal time-series forecasting model. Here it was a comparison model with RMSE $15,392, worse than Holt-Winters additive.",
  "seasonal naive": "A simple baseline that repeats last year's value for the same month. Here its 2017 RMSE was $18,986.",
  "p-hat": "The observed proportion in a sample, written with a little hat over p. Here p-hat = 1,871 / 5,196 = 0.3601 for losses among discounted rows.",
  "trials": "One yes/no attempt in a binomial model, for example one discounted row checked for a loss.",
  "population mean": "The true average for the whole population, usually unknown and estimated by a sample mean.",
  "alpha": "The decision threshold chosen before testing, commonly 0.05. Reject H0 if p < alpha; otherwise fail to reject H0.",
  "null hypothesis (H0)": "The default statement of no difference or no association, for example 'the true loss rate is 15%' or 'group means are equal'.",
  "alternative hypothesis (H1)": "The statement of a difference or association that the test looks for evidence to support.",
  "inference": "Using a sample to make a claim, with quantified uncertainty, about a broader population.",
  "population": "The whole group you want to understand, for example all future discounted orders. The data are a sample of it.",
  "sample": "The rows used to calculate a statistic. The n = 500 random sample here was used for Shapiro-Wilk because the test is unreliable on all 9,994 rows.",
  "sampling distribution": "The pattern of a statistic (such as a mean) if you repeated the sampling many times. The CLT says the sample mean's sampling distribution approaches a normal bell.",
  "central limit theorem (CLT)": "For independent observations with finite mean and variance, the sample mean becomes closer to a normal bell as n grows. It applies to averages, not to raw rows, and has assumptions.",
  "uncertainty": "How much a result could change with another sample. It is reported as a confidence interval or standard error, not as a sign of a mistake.",
  "confidence interval": "A range of plausible values for a population quantity. A 95% interval would contain the true value in about 95% of repeated samples if assumptions hold.",
  "standard error (SE)": "The SD of an estimate's sampling distribution; it shrinks as sample size grows.",
  "t-test": "A test about a mean or difference in means, using the t distribution when SD is estimated from data.",
  "Welch t-test": "The safe two-group t-test for a difference in means. It does not assume the two groups have equal variance and adjusts degrees of freedom.",
  "pooled t-test": "A two-group t-test that assumes equal variances. Use only when that assumption is credible; Welch is the safer default.",
  "Levene test": "A test for whether group variances are equal. A small p-value suggests unequal variances.",
  "Mann-Whitney U": "A rank-based test for whether two groups differ in their distribution, not requiring normality.",
  "Cohen's d": "A standardized effect size for a mean difference: the difference divided by a pooled SD. Here -0.318 is small-to-moderate.",
  "ANOVA": "Analysis of Variance. It tests whether three or more group means are all equal by comparing between-group and within-group variation.",
  "F-statistic": "The ANOVA test statistic: between-group variation divided by within-group variation. Larger F means group means are more separated than noise.",
  "eta-squared": "The share of total variation explained by a grouping factor in ANOVA. Here 0.0108 means about 1.1%, so the category effect is real but small.",
  "Tukey HSD": "A post-hoc test that compares every pair of group means while controlling the overall chance of false alarms.",
  "Welch ANOVA": "An ANOVA version that does not assume equal variances across groups; it is safer when Levene flags unequal spreads.",
  "Kruskal-Wallis": "A rank-based test comparing three or more groups; it does not require normally distributed data.",
  "interaction": "When the effect of one factor depends on the level of another. A two-way ANOVA tests this before reading main effects.",
  "two-way ANOVA": "An ANOVA with two grouping factors, here Category and Region, including their interaction.",
  "chi-square test": "A test for association between two categorical variables. It compares observed cell counts with counts expected if the variables are independent.",
  "Cramer's V": "An effect size for a chi-square test, between 0 and 1. Here 0.199 and 0.209 are weak-to-moderate associations.",
  "relative risk (RR)": "The risk of an outcome in an exposed group divided by the risk in an unexposed group. Here 96.77% / 6.08% = 15.91.",
  "odds ratio (OR)": "The odds of an outcome in one group divided by the odds in another. Here 462.68; it is not the same as a risk multiplier.",
  "phi coefficient": "An effect size for a 2x2 chi-square table, between -1 and 1. Here 0.805 indicates a very strong association.",
  "binomial distribution": "A probability model for the number of successes in n independent yes/no trials with the same success probability p. Formula: C(n, x) x p^x x (1-p)^(n-x).",
  "binomial probability": "The chance of exactly x successes in n binomial trials. For X >= 5 losses in 10 discounted rows with p-hat 0.3601, the upper-tail probability is 27.10%.",
  "OLS (ordinary least squares)": "A regression method that chooses coefficients to minimize the sum of squared prediction errors.",
  "R-squared": "The share of the outcome's variation explained by the model in the sample. Model 1 here gives 0.280; Model 2 gives 0.723.",
  "adjusted R-squared": "R-squared penalized for the number of predictors, so adding useless variables does not automatically raise it.",
  "residual": "The difference between an observed value and the model's prediction. Residual checks test the model's assumptions.",
  "VIF": "Variance Inflation Factor. It flags multicollinearity between predictors; values below about 5 are usually considered acceptable.",
  "Durbin-Watson": "A diagnostic for autocorrelation in residuals. A value near 2 suggests little autocorrelation; here 2.020.",
  "Breusch-Pagan": "A test for heteroscedasticity (unequal residual variance). A small p-value means standard errors may need a robust fix such as HC3.",
  "HC3": "A heteroscedasticity-consistent standard error correction; it keeps coefficient estimates but adjusts uncertainty when variance is unequal.",
  "prediction interval": "A range for one future observation. It is much wider than a confidence interval for the mean because it includes individual variation.",
  "leverage": "How unusual a row's predictor values are; high leverage means the row can pull the fitted line.",
  "Cook's distance": "A measure of how much one row changes the fitted model. A common flag is D > 4/n; here that is about 0.00040.",
  "time series": "A sequence of values ordered by time, here 48 monthly total-sales values.",
  "decomposition": "Splitting a time series into trend, seasonal and residual parts. Additive means the parts add: value = trend + seasonal + residual.",
  "trend": "The slow, long-run movement in a time series after removing seasonal ups and downs.",
  "seasonal": "A repeating pattern tied to the calendar, such as December being high and February low.",
  "RMSE": "Root Mean Squared Error: the square root of average squared forecast errors, in the same units as the data. Lower is better.",
  "MAE": "Mean Absolute Error: the average absolute forecast error, in dollars. Lower is better and it is less sensitive to big misses than RMSE.",
  "Holt-Winters additive": "A forecasting model that adds a level, a trend and a repeating seasonal term. Here it had the lowest 2017 holdout RMSE, $12,541.",
  "forecast": "A prediction for future values from a fitted time-series model. It is a scenario with error, not a guarantee."
};

window.speech = [
  {
    title: "90-second slide 4 talk",
    body: "Slide 4 is our shape check and two probability questions. Start with the three Q-Q panels: the blue dots are our actual data, and the orange straight line is what a perfect normal distribution would predict. Panel A shows order sales: the blue dots bend up on the right, so sales is right-skewed and the normality test rejects. Panel B shows order profit, with both tails far from the orange line, and the test rejects again, confirming heavy tails. Panel C shows 48 monthly totals: they sit close to the orange line and the test does not reject, but that is not proof that monthly sales are normal.\n\nBefore trusting these tests we checked outliers. Profit has 1,881 rows flagged by the IQR fence and 107 rows beyond three standard deviations. So we also ran rank tests, like Mann-Whitney and Kruskal-Wallis, which do not assume normality, and they agree with our conclusions.\n\nThen two probability checks. 36 percent of discounted order lines are losses; if ten discounted lines were independent, the chance of five or more losses is 27.1 percent. Finally, a normal model for monthly sales predicts 31.5 percent of months above sixty thousand dollars, while the actual data shows 29.2 percent. That is close, but the model is still only a what-if, not a guarantee."
  },
  {
    title: "Opening — point at the receipt",
    body: "Start on the shop diagram and the first receipt. Say: This is one real order from 8 November 2016. It has two rows, two products. Sales is money in, profit is money kept. Point to the 2 bookcases and 3 chairs. Ask the room: if I said 'this shop had 9,994 orders', would that be right? Let them answer; then reveal 5,009 orders and explain rows vs orders."
  },
  {
    title: "Opening — show the whole shop",
    body: "Point at the little shop's three floating features: sales, profit and discount. Say: every row in the dataset describes one line on a receipt like this. The data has 9,994 rows, about 5,009 receipts, 793 customers, four years, 21 original columns and 11 helper columns. Keep it concrete: total sales $2.3 million, total profit $286 thousand."
  },
  {
    title: "Center and spread — use the $55 example",
    body: "Show the ten values 10 to 100. Ask: what is the typical value? Both mean and median are 55. Then change 100 to 1,000 and show the mean jumping to 145 while the median stays 55. Point at the Sales histogram: the tall pile near zero and the long right tail. Say the mean ($229.86) is pulled up; the median ($54.49) is the normal row."
  },
  {
    title: "Quartiles and IQR — walk the box",
    body: "On the box plot, point to the left edge (Q1 $17.28) and right edge (Q3 $209.94). Say: the box holds the middle half of rows; its width $192.66 is the IQR. Draw the fences in the air: 209.94 + 1.5 x 192.66 = $498.93. Rows above that are flags, 1,167 of them, but many are real big rows."
  },
  {
    title: "z-score — point to the $500 row",
    body: "Say: z is a ruler made of standard deviations. Point at $500 on the Sales axis and compare with the mean $229.86 and SD $623.25. z = 0.43 means it is less than half an SD above average. Then point at the $22,638 row: z about 36, far far away. Stress: a big z is not a data error."
  },
  {
    title: "Normal — point at the histogram shape",
    body: "Show the bell curve as an ideal, then overlay the real histograms. Ask: does Sales look like this? No: pile near zero, long right tail. Does Profit? No: both tails, heavy losses. Say a bell curve is defined by mean and SD, and most real money data are not bell-shaped."
  },
  {
    title: "Q-Q — read panels A, B, C in order",
    body: "Panel A: point to the right end curving above the orange line. Say that is a long right tail; Shapiro W 0.4438, p < 0.001, reject. Panel B: point to the left end diving below the line and the right end rising; both tails are heavy; W 0.4311, p < 0.001. Panel C: dots hug the line with mild wiggles; W 0.9553, p 0.0653; fail to reject. Say clearly: that is not proof that months are normal."
  },
  {
    title: "Shapiro and p-values — handle the questions",
    body: "If someone asks 'what does p < 0.001 mean?', answer: if monthly sales really came from a normal bell with the same mean and SD, seeing a W this low would be very rare; so we doubt normality for order Sales and Profit. If they ask 'so monthly is normal?', answer: no, we just lack evidence against it, especially with n = 48. If they ask about alpha: alpha 0.05 is the line we set first; p below it means reject H0."
  },
  {
    title: "CLT — use the average of 100 rows",
    body: "Say: CLT talks about averages. Individual Sales rows are messy, but an average of 100 independent rows is approximately normal, mean $229.86 and SD 623.25 / 10 = $62.33. Point: the average is much less variable. Caution: rows in one order are not independent; 48 months are few; no CLT guarantee."
  },
  {
    title: "Binomial — count ten discounted rows",
    body: "Ask the room to imagine 10 discounted rows. Each is a loss or not. The observed loss rate among discounted rows is 1,871 / 5,196 = 36.01%. So on average 3.6 losses in 10. Ask: what is the chance of 5 or more? Show the calculation result: 27.1%. Remind them: this is a model, assuming independent rows with the same p."
  },
  {
    title: "Inference — the Welch slide",
    body: "Point at the two means: discounted -$6.66, non-discounted +$66.90. The gap is -$73.56. Welch t = -15.74, df about 9,162, p < 0.001. Say: the gap is real, and the 95% CI [-$82.72, -$64.40] excludes zero. Why Welch? It makes no equal-variance assumption. Mention Mann-Whitney agrees, because Profit is heavy-tailed."
  },
  {
    title: "Inference — the 15% loss benchmark",
    body: "Point at the 18.72% bar against the 15% line. z = 10.42, one-sided p < 0.001. Say: this is a z-test for one proportion, not a CLT for raw rows. We checked n x p0 = 1,499 and n x (1-p0) = 8,495 are large. Decision: reject the 15% claim; the interval [17.97%, 19.50%] sits above 15%."
  },
  {
    title: "ANOVA — categories",
    body: "Show three category means: Furniture $8.70, Office Supplies $20.33, Technology $78.75. F = 54.31, p < 0.001. Point out eta-squared 0.0108: the difference is real but tiny relative to all the variation. Tukey: Technology is different; Furniture and Office Supplies are not (p = 0.118). Emphasize: significant does not mean big."
  },
  {
    title: "ANOVA — the region trap",
    body: "This is the question the teacher may ask. Classic ANOVA p = 0.0489, Welch p = 0.0974, Kruskal-Wallis p < 0.001. Why? Levene p < 0.001: Central is extremely variable (SD $291.49). Say honestly: classic just barely rejects, Welch does not, the rank test does. The region effect is fragile; do not oversell it."
  },
  {
    title: "Interaction — check first",
    body: "Point at the interaction plot: category lines are roughly parallel. Test: F(6, 9982) = 0.89, p = 0.5042. Say: since the interaction is not significant, the category effect is consistent across regions; we can talk about main effects. Do not claim a region-specific category story."
  },
  {
    title: "Risk — the 96.77% vs 6.08% bar",
    body: "Point at the two risk bars. High discount (> 20%): 96.77% losses. 20% or less: 6.08%. Relative risk 15.91, odds ratio 462.68. Say: RR is the natural business sentence, 'about 16 times the risk'; OR looks huge because losses are common. Then warn: this is association, not proof that discount caused the loss."
  },
  {
    title: "Regression — the R-squared jump",
    body: "Compare Model 1 and Model 2: adjusted R-squared 0.280 to 0.723 after adding Sales x Discount. That interaction is the key: at 0% discount a $1 sale adds about $0.39 profit; at 50% discount the slope turns negative. Mention diagnostics: VIF low, DW 2.02, BP says use HC3, residuals heavy-tailed. Keep prediction intervals wide."
  },
  {
    title: "Cook's distance — does one row change the story?",
    body: "Point at the copier row (+$8,399.98 profit) and the machine row (-$6,599.98 profit). Cook's D flags them. Say: we refit without the top 10; adjusted R-squared rises to 0.756 and slopes are close. Without all flagged rows it is 0.791. Conclusion survives, so we keep the real transactions."
  },
  {
    title: "Forecast — the 48 monthly points",
    body: "Point at the time plot: 48 monthly totals, holiday peaks. Decomposition: trend rises, December adds about $35,000, February subtracts about $28,000. Explain the holdout: train 2014-2016, test 2017; Holt-Winters additive RMSE $12,541, better than SARIMA and baselines. Forecast Jan-Jun 2018 totals $361,842, with roughly +/- $24,580 uncertainty."
  },
  {
    title: "Closing — three sentences to remember",
    body: "One: rows are product lines; orders are receipts. Two: look at the shape before asking any test; mean and SD can mislead when the tail is long. Three: a small p-value is evidence against a null, not proof of importance or truth. If asked what we would do next: test the discount cap with a controlled experiment, and collect more months before trusting any seasonal forecast."
  },
  {
    title: "Quick Q&A prompts for the teacher",
    body: "Ask: Why is z-score not a data-cleaning rule? (Because real extremes exist.) Why use Welch? (Unequal variance safe.) Why did classic ANOVA reject region but Welch did not? (Central's high variance and lower Welch degrees of freedom.) Why is p = 0.0653 not proof? (Failure to reject is not proof.) Why not use raw rows to test normality? (n > 5,000 makes Shapiro over-sensitive; sample 500.) Why is a forecast not evidence of normality? (It is a fitted model, not a probability check.)"
  },
  {
    title: "If someone asks about the project lectures",
    body: "Map it quickly: Notebook 01 is data cleaning (L02); Notebook 02 is EDA, distributions, sampling, normality and probability (L01-L03); Notebook 03 is hypothesis tests, ANOVA and chi-square (L04-L06); Notebook 04 is correlation, regression, diagnostics and forecasting (L07-L08). Point at the same data: 9,994 rows, 5,009 orders, 32 columns after cleaning."
  }
];
