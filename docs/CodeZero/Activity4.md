# Activity 4 – Security Analysis of HireTrack MERN Application

## 1. Objective

The objective of this activity was to perform a comprehensive security analysis of the HireTrack MERN application using CodeZero.

The analysis focused on identifying security vulnerabilities, evaluating existing security practices, understanding potential risks, and recommending improvements for both frontend and backend components.

## 2. Tool Used

**Tool:** CodeZero – VS Code Extension

**Analysis Type:** Read-only Security Analysis

**Project:** HireTrack – Job Application Tracker

**Technology Stack:**
- MongoDB
- Express.js
- React.js
- Node.js

## 3. Prompt Used

```text
Perform a comprehensive security analysis of my HireTrack MERN project.

Analyze both backend and frontend source code.

Focus on:

1. Environment variable and credential management.
2. MongoDB connection security.
3. CORS configuration.
4. API authentication and authorization.
5. Input validation and sanitization.
6. MongoDB injection risks.
7. Cross-site scripting (XSS).
8. HTTP security headers.
9. Rate limiting.
10. Error handling and information disclosure.
11. External URL validation.
12. GitHub repository security.

For every finding, provide:
- File name and relevant code location.
- Security issue.
- Risk level: Critical, High, Medium, or Low.
- Explanation of the potential impact.
- Recommended solution.

Important:
- Do not modify any project files.
- Do not expose .env contents or credentials.
- Do not assume a security feature exists without verifying the source code.
- Clearly distinguish confirmed vulnerabilities from recommendations.
- Provide a final security assessment.

This is a read-only analysis.
```

## 4. Security Analysis Results

CodeZero examined the backend and frontend source code. No project files were modified, and no environment files or credential values were accessed.

### 4.1 Confirmed Security Findings

| Risk Level | Security Issue | File Location |
|---|---|---|
| High | Missing authentication and authorization | `backend/routes/jobRoutes.js`, `backend/server.js` |
| Medium | Unrestricted CORS configuration | `backend/server.js` |
| Medium | Missing API rate limiting | `backend/server.js`, `backend/controllers/jobController.js` |
| Low | Missing HTTP security headers | `backend/server.js` |
| Low | Hardcoded DNS resolver | `backend/config/db.js` |

### 4.2 Detailed Findings

#### 1. Missing Authentication and Authorization – High Risk

The job management API exposes create, read, update, delete, and statistics operations without authentication or authorization.

The Job model also does not contain an owner field.

**Potential Impact:**
- Unauthorized users may access application records.
- Anyone who can reach the API may modify or delete records.
- There is no separation between different users' data.

**Recommended Solution:**
- Implement user authentication.
- Use JWT-based authentication.
- Add an owner/user reference to job records.
- Verify ownership before accessing or modifying records.

#### 2. Unrestricted CORS – Medium Risk

The backend uses `cors()` without specifying trusted origins.

**Potential Impact:**
- Other browser-based origins may access the API through cross-origin requests.
- It increases exposure when combined with missing authentication.

**Recommended Solution:**
- Configure an origin allowlist.
- Allow only trusted frontend domains.
- Remember that CORS is not a replacement for authentication.

#### 3. Missing Rate Limiting – Medium Risk

The application does not currently implement API rate limiting.

**Potential Impact:**
- Repeated requests may consume server resources.
- Anonymous users may repeatedly submit records.
- Database performance may be affected.

**Recommended Solution:**
- Implement API rate limiting.
- Apply reasonable limits to write and read endpoints.
- Monitor database usage.

#### 4. Missing HTTP Security Headers – Low Risk

The backend does not configure security headers such as `X-Content-Type-Options` and frame protections.

**Recommended Solution:**
- Use Helmet middleware.
- Configure suitable HTTP security headers.
- Apply an appropriate Content Security Policy where required.

#### 5. Hardcoded DNS Resolver – Low Risk

The database configuration overrides Node.js DNS settings with public Google DNS servers.

**Potential Impact:**
- Database hostname lookup metadata is sent to the configured resolver.
- It may bypass organizational DNS policies.

**Recommended Solution:**
- Prefer the deployment environment's configured DNS resolver unless the override is specifically required.

## 5. Other Security Areas Reviewed

| Area | Analysis Result |
|---|---|
| Environment Variables | `.env` files are excluded through `.gitignore`, but previously committed secrets were not verified. |
| MongoDB Security | Database user permissions, network allowlist, and effective TLS settings require deployment-side verification. |
| Input Validation | Writable fields are allowlisted, enums are checked, and search text is escaped. |
| MongoDB Injection | No confirmed injection path was identified in the reviewed operations. |
| XSS | React renders user-provided text normally; no `dangerouslySetInnerHTML` usage was found. |
| External URLs | Job links are restricted to HTTP(S) and use `noopener noreferrer`. |
| Error Handling | Generic server-error responses are returned to API clients. |
| GitHub Security | `.gitignore` excludes environment files, but GitHub secret scanning and repository protection settings require verification. |

## 6. Recommended Security Improvements

Based on the analysis, the following improvements are recommended:

1. Implement JWT-based authentication.
2. Add user ownership and authorization for job records.
3. Restrict CORS to trusted frontend origins.
4. Implement API rate limiting.
5. Add Helmet security middleware.
6. Add maximum field-length validation.
7. Validate external URLs on the backend.
8. Use least-privilege MongoDB credentials.
9. Restrict MongoDB network access.
10. Enable GitHub secret scanning and dependency alerts.
11. Rotate credentials that may have been exposed.

## 7. Learning Outcomes

Through this activity, I learned:

- Why authentication and authorization are important in MERN applications.
- How unrestricted CORS can increase API exposure.
- Why API rate limiting is necessary.
- How input validation helps prevent injection attacks.
- How React handles user-provided text.
- Why environment variables must be protected.
- How security headers improve application protection.
- How CodeZero helps identify potential security weaknesses in existing source code.

## 8. Final Assessment

**Overall Security Risk: High if the API is reachable by untrusted users.**

The most important finding was the absence of authentication and per-user authorization. Other improvements include restricting CORS, adding rate limiting, and configuring security headers.

The application is suitable for local demonstration and testing. However, the identified access-control issues should be addressed before public production deployment.

## 9. Conclusion

The CodeZero security analysis helped identify potential vulnerabilities and evaluate the existing security implementation of the HireTrack MERN application.

This activity improved my understanding of application security, secure API development, database protection, and the importance of security reviews during software development.

**Analysis Type:** Read-only

**Project Files Modified:** None