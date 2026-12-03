# LO4 - Evaluating the Limitations of the Testing Process
## Summary of Tests Added

| Existing Tests                                                                                           | After Changes                                                                                                                                                                                                                                                                        | Comments                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Test Suites: 6 total<br>Tests: 42 total<br>Time: 2.052 s                                                 | Test Suites: 11 total<br>Tests: 51 total<br>Time:  9.338 s                                                                                                                                                                                                                                   | Added 5 new test suites and 9 new tests.                                                                                                                                                                                                                                                                                                                                                                          |
| performance.yaml ran 100 requests with 39% valid responses (200), p95 of 1ms and bytes per response of 99 | Load test: `performance-getorders.yml` (normal) ran 1250 requests with 100% valid responses (200), p95 of 10.1 ms and bytes per response of 2541. See full results in `performance-normal.json`                                                                                              | The performance test was replaced as the original had a high number of errors from calling the non existent branches and not registering an non-existing user before running the tests. The new test directly checks the response time of the system at 20 requests/s over 60 seconds. The new test also has a warm up of 10 secs to get a accurate value of response times that isn't dependent on start-up time |
| No comparable test                                                                                       | Load stress test: `performance-getorders.yml` (heavy) ran a simulation of ramp increase of the requests from 20 requests per second to 400 requests per second over 180 seconds. This created 37,850 users with 59% of vaild responses. See full results in `performance-heavy-20to400.json` | This performance test was introduced to better understand the limits of the system and showed that the system is stable up until 240 request/second and after that there were client side errors                                                                                                                                                                                                                  |
| No comparable test                                                                                                         | `app.large-orders-perf.test.js` shows that the test can return a get request for a user with 10,000 order with a p95 less than 1000ms                                                                                                                                                                                                                                                                                             | This test was introduced to provide evidence that the system can cope with a large order                                                                                                                                                                                                                                                                                                                                                                                                                  |
|                                                                                        |                                                                                                                                                         |                                                                                                                                                                                                                                                                                                                           |

## Gaps and Omissions
### Gaps in test coverage
Using c8 package, the coverage of the tests using the Jest framework can be calculated (see table below). Note: this table doesn't include the coverage from the in process db failure test as c8 can only measure the server processes while the in-process runs inside of Jest's own process.

| File                  | Statements | **Branches** | Functions |
| --------------------- | ---------- | ------------ | --------- |
| `server.js`           | 84.3%      | 75.0%        | 100%      |
| `endpoints/auth.js`   | 90.9%      | 86.7%        | 100%      |
| `endpoints/users.js`  | 81.5%      | 75.0%        | 100%      |
| `endpoints/orders.js` | **67.6%**  | **57.7%**    | 100%      |
| `models/*.js`         | 100%       | 100%         | 100%      |
| **All endpoints**     | **77.9%**  | **71.4%**    | **100%**  
 
The coverage is 77.9% for statements, 71% for branches and 100% for functions. The 100% function coverage means each route has ran at least once. The uncovered statements and branches are mostly error branches that haven't been fully asserted.

However, coverage metrics must be used in conjunction with the code. The coverage can be misleading as it verifies that lines of code have run but they don't validate that the lines of code are doing what you expect it to do. Some developers may try to write tests just to improve test coverage but it may not add any beneficial checks that the code meets requirements. 

The worries with code coverage not being enough can be remedied by doing different types of testing. Mutation testing is a way of changing some parts of the code and seeing if the mutant still passes. It allows the developer to write tests that check that the tests themselves are applying logic correctly.

### No realistic usage data 
As this is an imaginary food shop, I have no details on what the expected usage of the site would be. The performance tests are using a selection of requests rate that I assumed would be useful for production use. However, these are just assumptions and the system may be running in an entirely different environment with. The performance targets I set as based on industry standards, but maybe the targets could be changed based on the target audience.

The testing scenarios are all generated by hand and may not be a realistic dataset. This was due to lack of time to develop a large dataset. Given more time, it would need a larger dataset with varied data sizes and possibly random user inputs. Tests on the varied dataset are more representative of reality and they may find more errors that are more boundary or edge case errors.

To mitigate the lack of a realistic dataset, a deeper analysis of the code can be done. A state model for the code would clearly show all the branches of logic. Instead of guessing the common ways the app is used, the entire code logic can be mapped out and tests written for each logic branch. 

### No mocking of database dependencies 
The database dependency is tested using fault injection. It doesn't test if the database goes down mid-request. This requires separating the app and the database in the server. 

### No CI pipeline 
The tests are manual and require human input to set up the server and run the tests. The tests are split between the main tests and the performance tests and need a human to run them separately and combine the results. A developer could push code changes while forgetting to run the tests which would fail to catch errors early. For long-term development of the app, it is better to periodically run tests instead of depending on manually running tests. The periodic runs are particularly useful to catch bugs in dependencies. For example, one of the packages may become deprecated and stop working. You would only find this bug when the system runs into bugs in production but periodic tests could provide early detection. To run tests, they need to be automated using a CI pipeline.

### Limited resources
The performance tests are dependent on the user's compute resources and the time they have to run tests. The metrics aren't reproducible as they can give different response times if the device's CPU is occupied during a run. To improve the confidence in the performance tests, multiple performance tests need to be run on multiple devices. The aggregate values across many runs and devices would be a more realistic metric for performance.

## Target Levels for Tests
Functional targets:
- 100% of tests should pass in a stable environment and flaky tests should be justified. The tests can only be relied upon if they reliably pass and are stable. If they do not pass, the test is not meeting a requirement. Flaky tests are allowed but minimised because tests are not fully representative of their production system, especially when networks and servers are involved. A test may sometimes fail due to its testing environment and it may be impractical to fix the test. In these cases, a flaky test is allowed if provided a justified explanation
- 100% of test should check the status code and resulting data. There were some tests that only checked status codes and it allowed errors to go unnoticed. For a test to be good, it must check other states to verify that the requirement is being met
- A decision table of type of user and actions should be made and a test written for each combination. The decision table allows for a systematic method for checking that every API is functioning correctly given it's user type.
- Similarly a state machine should be used to identify every logic branch and transition and each branch should be tested.

Structural targets:
- 100% function coverage to ensure every route is executed once
- 90% test coverage of branches is a common benchmark for code to ensure that it is well tested
- Tests should be automated

Performance targets:
- At normal load, mean value for response time < 200ms. The p95 <500 ms and error rate <1%
- No server errors up to 100 requests/s
- For a request of 10,000 orders, p95 < 1s
- Acceptance testing completed

The functional and structural targets were easier to evaluate as they are based in the code logic and can be met with writing of tests. The performance targets are harder to set as I don't have realistic data or computing resources to get a larger sample size of results to justify that targets are met. The coverage target uses a standard benchmark but this value can depend on a project's relative risk.  

## Comparing Target Levels with Tests

| Target                                                         | Comparison                                                                                                                                                                                                                                           |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 100% of tests pass, flaky tests minimised                      | Achieved -  All tests pass without any flaky tests                                                                                                                                                                                                   |
| 100% of tests check status and resulting data                  | Achieved. All 9 added tests check the status and some form of resulting data. The 10,000 orders test checks timing and is a performance test so it is ignored for this target.                                                                       |
| Decision table of user type vs action, one test per combination | Not achieved - The user story was only checking admin and user interactions but a production setting would require all the entries in the decision table to be checked. Especially because authorisation type issues are high security and high risk |
| State machine with every transition tested                     | Not achieved - Only a few state transitions were tested according to the user stories but all transitions should be tested                                                                                                                           |
| 100% function coverage                                         | Acheived - 100%                                                                                                                                                                                                                                      |
| 90% branch coverage                                            | Not achieved - Branches 71.4% overall.                                                                                                                                                                                                               |
| Automate tests                                                 | Not achieved - no CI pipeline so tests are manually run                                                                                                                                                                                                                      |
| Normal load: mean < 200 ms, p95 < 500 ms, errors < 1%          | Achieved - 6.8 ms / 10.1 ms / 0% (1,250 requests). Although there is variation on different runs                                                                                                                                                     |
| 10,000 orders: p95 < 1 s                                       | Achieved - 222 ms. Although there is variation on different runs                                                                                                                                                                                     |
| No errors for up to 200 requests/s                             | Achieved                                                                                                                                                                                                                                             |
| Acceptance test                                                | Not achieved due to limited resources                                                                                                                                                                                                                |

## How to Reach Targets

- Decision table: Create a decision table for each user type vs all the available actions. The entries of the table will be the expected output. These test will then need to be implemented using the existing Jest and axios framework
- State machine: Model the order and user lifecycles using a state machine. Follow the branches and test each of the branches
- 90% branch coverage: using jest coverage, the developer can see which branches of code haven't been tested. The branches need to be identified and test written to execute the branch of logic
- Automate tests: set up the gitlab CI pipeline to automate testing workflow
- Acceptance test: Need to find a group of beta users to act as admin or users. They will be asked to complete common tasks on the imaginary food store and give feedback on the usability
