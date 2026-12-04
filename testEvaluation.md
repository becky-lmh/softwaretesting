# LO3 - Test Evaluation
## Test Logs
See the `testlogs.md` document for details on the development.

The test logs are a clear indicator that the code quality has been improved by adding 9 extra tests. The defects in the code were found by implementing tests and not just by code inspection. There were around 12 defects in either the code of the tests that were found during the testing phase that were unplanned. The plan was able to identify the deficiencies and improve confidence in the software. 

## Implemented Testing Techniques 
Please see the table below for the breakdown of all the testing techniques. 

There are a range of levels from unit tests, integration tests, system level and load testing. In addition, there is a diverse approach to these tests that included automated systematic tests, fault based tests as well as statistical performance tests. 

The scaffolding and instrumentation varied across the tests as some required middleware such as validateJson function, while others required using supertest to separate the app from the database. Artillery was also used to run the performance tests to get metrics for the response times and error rate of the app. 

There was some deviation from the plan for US2: handle db going down. It was complex to mock the database connection failing without disrupting the other tests in the suite. Instead of the initial plan to separate the database, an app was created without linking it to a database so the branch of logic could be mocked. This allowed me to find a bug in the code because the database connection would buffer until timeout instead of raising an error like I expected. 

| Requirement                                                      | Test Technique                                                                                      | Level       | Evidence                                                                        |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------- |
| US1: Deleting a user with existing order data should raise error | Functional partition testing where the branch for DELETE orders where user has orders was selected. | Integration | `api.users-admin-data.test.js`                                                  |
| US1: Admin can delete another user’s order                       | Functional partition test                                                                           | System      | `api.users-admin-data.test.js`                                                  |
| US1: Admin can update other users order                          | Functional partition test                                                                           | System      | `api.users-admin-data.test.js`                                                  |
| US2: orderSchema only allows the specified enum values for type  | Boundary testing using invalid input                                                                | Unit        | `model.order.test.js`                                                           |
| US2: API can handle db going down gracefully                     | Fault injection into the app                                                                        | Integration | `inprocess.db-failure.test.js`                                                  |
| US2: Incorrect JSON body for API requests are handled gracefully | Robustness partition test                                                                           | System      | `api.input-validation.test.js`                                                  |
| US3: Average response time for APIs                              | Statistical load testing and checks to ensure that response code is 200                             | System      | `performance-getorders.yml with evidence` in the `logs/performance-normal.json` |
| US3: Response times for large db request (10,000 orders)         | Large volume testing to understand the p95 response times.                                          | System      | `app.large-orders-perf.test.js`                                                 |
| US3: Response times under heavy load                             | Ramp testing to understand the limits under heavy loads                                             | System      | `performance-getorders.yml` with evidence in the `logs/performance-heavy.json`  |

## Evaluate the Adequacy of Tests
The functional tests written for US1 gives reasonable confidence of the correctness of the admin tools as they are testing the DELETE and PUT APIs. They show that the admins can delete and edit data from the database without adverse effects. The results of the tests will check that the database persists the expected changes. The approach is optimistic as it doesn't cover all the paths. This tests can be improved by using state machine diagrams to identify all the potential paths for order and user data. This would allow the developer to understand which branches of logic are missed and still need to be tested.

The fault injection test for US2 shows that given that the db goes down, the app can return an error code of 503 within 3s. This is good evidence to show that the app won't breakdown if it's dependencies go down. This test is a simplification and can be improved by extending the test to other api calls as only /login was tested.

The robustness of the system was tested via the JSON body requests and enum validation for the order type. The results of the tests will give good confidence that the app can parse the inputs and if not, it will handle the bad requests clearly.

The load and stress tests are useful to identify metrics for performance including mean response times and error rates. This is helpful for understanding the system latency. The tests aren't completely realistic as they use a rate of 20 requests/second from one user but the production usage would have multiple users with network latency and concurrent requests. Future work would be to create a live health dashboard to visualise CPU, memory, latency and network delays in real time.

| Requirement                                                      | Adequeacy and Why                                                                                                                                                         | Improvements                                                                  |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| US1: Deleting a user with existing order data should raise error | Optimistic - this test shows that this partition of the logic branch works but does not prove that the entire DELETE logic is correct. This was only using the admin user | Test this DELETE logic branch with a normal user logged in.                   |
| US1: Admin can delete another user’s order                       | Optimistic - as only covers this branch of logic                                                                                                                          | Test with normal user                                                         |
| US1: Admin can update other users order                          | Optimistic - as only checks the logic of a valid update                                                                                                                   | Test edge case where the normal user doesn't have an existing order to update |
| US2: orderSchema only allows the specified enum values for type  | Simplification - it just checks the mongoose schema without any other dependencies                                                                                        | Test other input values on the mongoose order schema                          |
| US2: API can handle db going down gracefully                     | Simplification - database is never actually connected                                                                                                                     | Model the connection dropping mid-request by mocking the app database.        |
| US2: Incorrect JSON body for API requests are handled gracefully | Pessimistic - the validateJson function rejects all requests if they don't have a JSON body                                                                               | Test other invalid input types                                                |
| US3: Average response time for APIs                              | Simplification - only 1 user inputting 20 orders                                                                                                                          | Run multiple times to remove randomness from laptop's own CPU processes       |
| US3: Response times for large db request (10,000 orders)         | Simplification - only one user with 10,000 orders                                                                                                                         | Run with more concurrent users                                                |
| US3: Response times under heavy load                             | Simplification - only 1 user inputting orders                                                                                                                             | Run multiple times                                                            |

## Testing Results
The tests all now pass in every run but this table details the initial running of the tests and what defects were found when the tests failed

| Requirement                                                      | Result of initial test runs                                                                                                                                           | Defects Found |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| US1: Deleting a user with existing order data should raise error | This test failed the check as no error was raised. Instead the user was deleted. This was not the desired outcome and required fixing                                          | Yes           |
| US1: Admin can delete another user’s order                       | This test passed which gives good confidence of the behaviour                                                                                                         | No            |
| US1: Admin can update other users order                          | This passed which provides good evidence of functionality                                                                                                             | No            |
| US2: orderSchema only allows the specified enum values for type  | This test passed but the error message didn't explain that it was due to an enum type. The error handling was fixed. Test provides good evidence for robustness                               | Yes           |
| US2: API can handle db going down gracefully                     | When running the test, it buffered instead of returning an error message. This was something that required setting up the middleware to check db connection. I didn't mock the database as expected, so it doesn't cover the case where the database fails mid request | Yes           |
| US2: Incorrect JSON body for API requests are handled gracefully | The test failed as the non-json body still created a default error                                                                                                   | Yes           |

### Results from Performance Tests
#### Normal Test
Profile: 10s warm up at 5 requests/s and then 60s of 20 requests/s calling GET /orders/user/:id
Results: 
- Request: 1250
- Error Rate: 0%
- Mean response time: 6.8ms
- p95: 10.1ms

#### Heavy Load Test
Profile: 10s warm up at 5 requests/s, and then 180s ramp from 20 to 400 requests/s calling GET /orders/user/:userId
Results:
- Valid region is below 240 requests/s. Here there are 0 errors and p95 ranges from 6ms-10.1ms
- After ~240 requests, there are errors and the successful requests had a p95 of 12.1ms
- Overall had 37,850 requests with 41% error rate.

#### 10,000 Orders Volume Test
Profile: 10,000 orders were inserted for one user and GET orders/user/:id was called 20 times.
Result: p95 was 222ms

The performance metrics suggest that the app is able to handle high loads and large requests.

### Results from Code Coverage
Using c8 package, the coverage of the tests using the Jest framework can be calculated (see table below). Note: this table doesn't include the coverage from the in process db failure test as c8 can only measure the server processes while the in-process runs inside of Jest's own process.

| File                  | Statements | **Branches** | Functions |
| --------------------- | ---------- | ------------ | --------- |
| `server.js`           | 84.3%      | 75.0%        | 100%      |
| `endpoints/auth.js`   | 90.9%      | 86.7%        | 100%      |
| `endpoints/users.js`  | 81.5%      | 75.0%        | 100%      |
| `endpoints/orders.js` | **67.6%**  | **57.7%**    | 100%      |
| `models/*.js`         | 100%       | 100%         | 100%      |
| **All endpoints**     | **77.9%**  | **71.4%**    | **100%**  
 

## Evaluation of Results
After the tests were implemented, 4 of the 9 tests  were failing. This suggests that there were either defects in the code of the tests were not well defined. As a a developer, I looked into the failing tests and fixed the related code to ensure that the user story requirements were being met.

With the newly added tests, the results give good evidence that the requirements are met. The functional tests show that the app is behaving as expected and the integration tests show good robustness. The performance metrics are able to show that we meet key metrics but this could be improved with more runs of the performance tests to get more accurate values. In addition, performance metrics will be different on different machines so they may not be reproducible. 

Most of my tests were either optmistic or simplifications which means that I could still miss real defects. The  functional tests are optimistic by nature as I selected a finite number of test cases that I assume will catch all the bugs. While developing the tests, it was clear that some real defects were missed as the test cases weren't defined for every edge case. Increasing the number of optimistic tests and simplification tests would help improve confidence that the requirement were met. Another way to improve confidence in the testing is to add pessimistic tests such as mutation testing that would flag code patterns that could cause issues.  Mutation would have likely caught the issues where the catch portion of the try catch in the tests weren't being implemented. These issues could then be verified if they were real defects or just a false alarm. The middleware I added for 'validateJson' and 'requireDb' are pessimistic in their logic as they are very conservative in their checks. If the body is not a JSON type or the db is down, it would raise an error. 

The coverage is 77.9% for statements, 71% for branches and 100% for functions. The 100% function coverage means each route has ran at least once. The uncovered statements and branches are mostly error branches that haven't been fully asserted. However, coverage metrics must be used in conjunction with the code. The coverage can be misleading as it verifies that lines of code have run but they don't validate that the lines of code are doing what you expect it to do. Some developers may try to write tests just to improve test coverage but it may not add any beneficial checks that the code meets requirements. The worries with code coverage not being enough can be remedied by doing different types of testing. Mutation testing is a way of changing some parts of the code and seeing if the mutant still passes. It allows the developer to write tests that check that the tests themselves are applying logic correctly.


