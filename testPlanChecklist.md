
# LO5 - Conduct review and inspection of code

| Feature                     | Checklist item                                                        | Yes/No | Comments                                                                                                                  |
| --------------------------- | --------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------- |
| Code Comprehensibility      | Can you clearly understand what the code is doing?                    | Yes    | Code is clearly laid out in files and functions                                                                           |
|                             | Are there appropriate comments explaining complex logic or decisions? | Yes    | If there is complex logic, there is always a comment to explain                                                           |
| Coding Standards            | No hardcoded values.                                                  | Yes     | No hardcoded values |
|                             | No commented out code.                                                | Yes    | Commented out code without a todo is removed                                                                              |
|                             | Add meaningful comments.                                              | Yes    | Comments are helpful to explain complex functions or tests. Some comments on tests were removed as the test name was just saying the expected output which is clear from the assert statement                                                                |
|                             | Avoid deeply nested if/else blocks                                    | Yes    |                                                                                                                           |
|                             | Use TODO comments for pending tasks                                   | Yes    | Some tasks were commented out and required me to add a TODO comment                                                             |
|                             | Remove all console.log() statements                                   | Yes    | I had forgotten a console.log when I was debugging tests so this was removed during this check                            |
|                             | Remove unused variables                                               | Yes    |                                                                                                                           |
| Naming Convetions           | Use const over let                                                    | No     | There are some instances of let where the variable is not a constant so const could not be substituted                                                  |
|                             | Use PascalCase for constants                                          | Yes    |                                                                                                                           |
|                             | Clear naming conventions                                              | Yes    |                                                                                                                           |
| Duplication & Reusability   | Is any code redundant or duplicate                                    | Yes    | GET /user/:userID function in users.js was duplicated but this was removed during development. see .testLogs.md file      |
| Consistency with codebase   | Is code consistent with project's existing styles and tech            | Yes    | I reused the Jest, axios and artillery for extending the tests to keep consistency                                        |
| Non-functional requirements | Readability                                                           | Yes    |                                                                                                                           |
|                             | Scalability                                                           | Yes    | Performance metrics can support this                                                                                      |
|                             | Performance                                                           | Yes    | Performance metrics can be used to confirm this                                                                           |
|                             | Usability                                                             | Yes/No | I tested this as a developer but would ideally have acceptance testing                                                    |


