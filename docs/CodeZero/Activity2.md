# Activity 2: Code Graph and File Dependency Analysis

## 1. Objective
To understand the relationships and dependencies between backend files using CodeZero's Code Graph.

## 2. Tool Used
- Visual Studio Code
- CodeZero Extension
- Code Graph

## 3. Prompt Given to CodeZero
Analyze my JobTrack backend using CodeZero's Code Graph. Explain the relationships between server.js, db.js, jobRoutes.js, jobController.js and Job.js.

Also explain the complete execution flow for creating and updating a job application.

Do not modify any project files or display environment credentials.

## 4. Analysis and Results

CodeZero identified five important backend files and four import relationships.

### Backend Dependency Structure

```text
backend/server.js
│
├── backend/config/db.js
│
└── backend/routes/jobRoutes.js
       │
       └── backend/controllers/jobController.js
                  │
                  └── backend/models/Job.js
```

### File Relationships

1. server.js imports the database connection and job routes.
2. db.js establishes the MongoDB connection.
3. jobRoutes.js connects API endpoints with controller functions.
4. jobController.js contains business logic and interacts with the Job model.
5. Job.js defines the MongoDB document structure using Mongoose.

### Create Operation Flow

1. Client sends a POST request.
2. Express receives and processes the request.
3. The router forwards it to createJob.
4. Controller validates the submitted data.
5. Job.create() saves the record.
6. MongoDB stores the job application.
7. Server returns HTTP 201 with the created record.

### Update Operation Flow

1. Client sends a PUT request with a job ID.
2. Express forwards it to the update route.
3. Controller validates the ID and request body.
4. Job.findByIdAndUpdate() updates the record.
5. MongoDB saves the changes.
6. Server returns the updated record or an appropriate error.

## 5. Learning Outcomes

Through this activity, I learned:

- How backend files depend on each other.
- How Code Graph visualizes import relationships.
- How Express routes connect to controllers.
- How controllers communicate with Mongoose models.
- How a job application is created and updated.
- The difference between static code dependencies and runtime execution.

## 6. Conclusion

CodeZero's Code Graph helped me understand the internal connections between backend files. I also learned how requests travel through the application from the server to the routes, controllers, models and MongoDB database.

## 7. Screenshot Evidence

Insert screenshots of:
- CodeZero Activity 2 prompt.
- Backend Code Graph dependency map.
- Create operation execution flow.
- Update operation execution flow.