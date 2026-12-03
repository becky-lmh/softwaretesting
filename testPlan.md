# LO2 - Test Plan
## Introduction
The plan implements a Test-Driven Design (TDD) approach in combination with the Extreme Programming (XP) lifecycle. This approach works because XP methodology works as an iterative process with continuous testing of a project. 

![XP Diagram](attachments/XPDiagram.png)
XP diagram from Ch 20 of Y&P

## Schedule
This test plan fits into the XP lifecycle as one of its iterations. This plan is specifying an iteration of the XP methodology where new requirements are selected for the next version of the project.
The software development lifecycle begins with generating User Stories. I used the subset of requirements from 'Selected Requirements for Test Approach' from [.requirements.md](requirements.md) to generate three user stories that I thought were most important and gave a variety of test approaches. Then, the user stories are used to create unit tests and a new version before finally going through acceptance testing.
For a comprehensive testing plan,  each iteration of the test plan would select more requirments until the final product is completed and released in production.

## Scope of Testing: User Stories

### User Story 1: Admins can manage others' data while ensuring that the database keeps data consistent (High priority)
This requirement is key for the functionality of admins using the food store APIs. The tests will ensure that vital data will not be lost when admin are handling the data. The requirement focuses on admin instead of users as admins have more tools available to them. For example, they can delete and update other orders. This is a core but high-risk usage of the admin powers so it needs to be adequately tested.

### User Story 2: The API can handle invalid inputs and failures gracefully (High priority)
This requirement is about the robustness and security of the system. In production use, a system may get unexpected scenarios such as bad inputs or dependencies going down. It is important that the system can stay stable and produce clear error responses.

### User Story 3: The API has reasonable response times under normal and heavy loads (Medium priority)
This requirement is about the performance and measurable qualities of the system that ensure that the system can perform it's required tasks during a range of use. Even if the load and throughput of the system is not known, it is important to have an idea of the limits of the system under different loads. This is given a medium priority as the core functionality and security of the system is more critical in early development.

Note: The acceptance testing is a key step of XP but given resource and time constraints, it is out of scope for this testing plan.

## Test Strategy & Setup
**Setup**: The setup.js file already registers two admins and two users that can be used in the Jest tests. Each user story has three tests that will ensure confidenc that the user story requirement has been met.
**When is testing possible:** The tests should be run when the server is not live as they use the same database as the production system. 

### US1
| Test                                                        | Test Approach                                                                                                                                                                                                                          | Inputs                                                                          | Expected Output                                |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------- |
| Deleting a user with existing order data should raise error | Integration test with Jest and axios. Register, log in, create an order, then login as admin and call delete. This is part of the partition approach to testing as we are selecting a single logic branch and validating that it works | DELETE /user/:userid with a userid of an existing user with orders              | Return error code and user still exists in db  |
| Admin can delete another user’s order                       | System level test with Jest and axios. Create normal user order and use admin to delete order.                                                                                                                                         | DELETE /order/:orderID with an orderID from another user                        | Success response and order doesn't exist in db |
| Admin can update other users order                          | System level test with Jest and axios. Create normal user order and use admin to update the order                                                                                                                                      | PUT /order with another user's order but the type has changed from box1 to box2 | Success response and order has changed in db   |

- **Scaffolding**: Need to create the dummy order data for the users.
- **Instrumentation**: The metrics for software analysis would be the status codes responses and the printing of the errors in the console when there are failures

### US2

| Test                                                        | Test Approach                                                                                                                                                                                                                             | Inputs                                                                    | Expected Output                     |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------- |
| orderSchema only allows the specified enum values for type  | Unit test with Jest and Mongoose validation. The unit test is part of the restriction approach to simplify testing by only verifying one part of the orderSchema                                                                    | new Order({type:"Box3"})                                                  | Error message for 'Enum Error'      |
| API can handle db going down gracefully                     | Integration test with Jest to ensure that errors can be seen.                                                                                                                                                                             | Stop the mongodb server while the api is running                          | Error message that 'server is down' |
| Incorrect JSON body for API requests are handled gracefully | Integration test with Jest and axois. Make sure that the JSON body formatting is explicit and can be understood by the server. This uses the redundancy approach to make intentions explicit so code is less likely to get runtime errors | POST /order where the body of the JSON has trailing {. {"type":"Box1", "" | Error message for 'malformed JSON'  |

- **Scaffolding**: Need to isolate the database server so that it can be failed during the test.
- **Instrumentation**: Status code responses and error messages in the console.

### US3 
| Test                                | Test Approach                                                                                            | Inputs                                                                 | Expected Output                                                          |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Average response time for APIs      | Automated load test with Artillery, this requires statistical testing to get average values.             | Use 20 req/s for 60s of GET /orders/user/:userID                       | Mean value for response time < 200ms. The p95 <500 ms and error rate <1% |
| Response times for large db request | System level test with Jest and axios. System has real time requirements so response times are important | Create a user with 10,000 orders and then run GET /orders/user/:userID | p95 < 1s                                                                 |
| Response times under heavy load                                    | Using Artillery, can increase the throughoutput over time to check response times                                                                                                         | Increase throughput per second over a period of a couple of minutes                                                                       | Error rates,  p95 response times                                                                         |

- **Scaffolding**: There is existing performance testing in the performance-test.yml file but this needs to be extended to get statistical values over multiple runs. Need to create the 10,000 orders for a single user.
- **Instrumentation**: Artillery provides performance metrics that can be extracted

## Test Plan Evaluation
A strength of the testing plan is that the tests for each user story is varied. They include a mixture of system level, unit and integration tests to catch a range of failures. In addition, the tests build on existing scaffolding with the jest and artillery packages that are already installed and running. This means that it is easier to add new tests and compare the changes. 

One of the vulnerabilities of the plan is that they all share a live server and a live database. There could be side effects from running tests if tests were to run in parallel or if there isn't appropriate cleanup between tests. In addition, the teardown test will remove any users that have test in their email. This could be dangerous if the teardown runs on the live database that stores all the users' data. To mitigate this vulnerability, there should a dedicated test database that is used for test purposes. This will be implemented if there is time.

Another weakness of the tests is that the input space is large and these tests only specify a small subset of inputs. It would be impossible to test every single input and edge case so the most important ones are selected for this plan. The tests are written by a human who identifies what statements to assert. Thus, the test is only as good as it's instrumentation/assertions. An extension to this plan would be to create more user stories to use more edge case inputs.

The table identifies and explains how project risk can be managed in a quality plan:

| Project Risk                                                                                                   | Control Tactic                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Personnel risk - developer becomes ill or is underqualified for the task                                       | Build in extra buffer time for illness. If the tests are too difficult to implement in the given time, they can be simplified.                                                                                                                                                                                                                                                                    |
| Technology risks - the packages and tools aren't able to test the code in the ways set out in the requirements | I am using common testing packages like Jest and Artillery that have a lot of support online so they should be able to run the tests                                                                                                                                                                                                                                                              |
| Schedule risk - delays in testing                                                                              | Track the time spent on each test for better time management. It will help to know how much time I've spent on each section and if I spend too much time on a test requirement, I will know to move on                                                                                                                                                                                            |
| Development risk - poor quality software                                                                       | The code was given to us and upon inspection, there were some areas where code could be improved. However, as here is limited time, I will not be fixing all existing code unless it falls under my software testing requirements. |

## Instrumentation Evaluation
The current instrumentation is the error codes and the console log messages that indicate the type of failures. This is useful for debugging purposes but it can be improved. The errors could use more specific error codes that are relevant to the cause of failure as often it will return 400 bad request. This would provide developers with a better understanding of what has gone wrong. In addition, if the requests and responses are logged and timestamped, they can be stored in a database. Developers can use the log history in Orthogonal Defect Classification (ODC) for statistical analysis of the errors. This would allow the developer to create user stories based on the most common failures to be used in the next iteration of development.

 To improve the instrumentation, there should be better visibility on the performance of the system. A live dashboard that stores key metrics like response time, CPU and memory of the system would give a more realistic understanding how the system performs under stress.

## Test Deliverables
The deliverables for this test plan would be an overview of the test cases and their pass/fail rate before and after development. If this project was part of a wider team's work, the test plan would include a code review and merge request that a senior developer could use to understand the changes made.
