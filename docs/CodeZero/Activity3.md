# Activity 3: CRUD Operations Analysis

## 1. Objective
To analyze the Create, Read, Update and Delete (CRUD) operations implemented in the JobTrack backend using CodeZero.

## 2. Tool Used
- Visual Studio Code
- CodeZero Extension
- Postman

## 3. Prompt Given to CodeZero
Analyze the actual backend source code and examine all CRUD operations.

Explain Create, Read All, Read Single, Update and Delete operations, their HTTP methods, API endpoints, Mongoose methods, validation, error handling and Postman testing procedures.

Do not modify project files or display environment credentials.

## 4. Analysis and Results

CodeZero analyzed five CRUD operations.

| Operation | HTTP Method | Endpoint | Mongoose Method |
|---|---|---|---|
| Create | POST | /api/jobs | Job.create() |
| Read All | GET | /api/jobs | Job.find() |
| Read Single | GET | /api/jobs/:id | Job.findById() |
| Update | PUT | /api/jobs/:id | Job.findByIdAndUpdate() |
| Delete | DELETE | /api/jobs/:id | Job.findByIdAndDelete() |

### Create Operation
Creates a new job application after validating the submitted information.

### Read Operation
Retrieves all job applications or a specific application using its MongoDB ID. Supports search, filtering, sorting and pagination.

### Update Operation
Updates an existing job application after validating its ID and submitted fields.

### Delete Operation
Deletes a job application using its MongoDB ID.

## 5. Validation and Error Handling

The backend includes:
- Required field validation.
- Enum validation for job status and type.
- MongoDB ObjectId validation.
- Request body validation.
- Invalid JSON handling.
- HTTP 400, 404 and 500 error responses.

## 6. Postman Testing

CodeZero explained how to test all five CRUD operations using Postman.

The tests include:
- Creating a job application.
- Retrieving all applications.
- Retrieving a single application.
- Updating an application.
- Deleting an application.

## 7. Suggested Improvements

CodeZero identified possible improvements:
- Authentication and authorization.
- User-specific data access.
- Restricted CORS configuration.
- API rate limiting.
- Field-length and URL validation.
- Clearer use of PUT and PATCH methods.

## 8. Learning Outcomes

Through this activity, I learned:

1. How CRUD operations work in a REST API.
2. How HTTP methods connect to backend controller functions.
3. How Mongoose methods interact with MongoDB.
4. How to validate API requests.
5. How to test APIs using Postman.
6. How to identify possible backend improvements.

## 9. Conclusion

CodeZero helped me understand the complete CRUD functionality of JobTrack. This activity improved my understanding of REST APIs, MongoDB operations, validation and API testing.

## 10. Screenshot Evidence

Insert screenshots of:
- CodeZero Activity 3 prompt.
- CRUD operations summary table.
- Create and Read analysis.
- Update and Delete analysis.
- Postman testing explanation.