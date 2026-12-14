# EXPENSE TRACKER - TECHNICAL DOCUMENTATION

## 1. Overall System Architecture
The application follows a monolithic client-server architecture using a standard 3-tier model.
- **Frontend Architecture:** Vanilla HTML/CSS/JavaScript. It operates as a Single Page Application (SPA) feel, with different HTML files but shared logic. Uses Fetch API to communicate with the backend.
- **Backend Architecture:** Spring Boot layered architecture (Controller -> Service -> Repository -> Entity) following RESTful API principles.
- **Database Architecture:** Relational database (MySQL) accessed via Hibernate/Spring Data JPA(Java Persistence API)Java Objects ↔ JPA ↔ MySQL Tables.
- **API Communication Flow:** Frontend scripts intercept user events, format payloads into JSON, and use asynchronous `fetch` requests. The backend parses incoming JSON to DTOs, executes business logic, and responds with JSON.
- **Authentication Flow:** Token-based architecture using JWT. The user submits credentials to `/api/auth/login`. The backend verifies the credentials and returns a JWT. The frontend stores this token in `localStorage` and includes it as a Bearer token in the `Authorization` header for subsequent requests.
- **Request/Response Lifecycle:** 
  1. Frontend Client -> 2. Spring Security Filter Chain (JWT Validation) -> 3. Controller (Routing & Payload mapping) -> 4. Service (Business Logic) -> 5. Repository (DB operations via JPA) -> 6. Service maps Entity to DTO -> 7. Controller returns ResponseEntity (JSON) -> 8. Frontend Client renders DOM updates.

## 2. Technologies Used
- **Java 17:** Primary programming language for backend business logic.
- **Spring Boot 3.2.3:** Core backend framework handling auto-configuration, embedded server (Tomcat), and application context.
- **Spring Security:** Used to secure REST endpoints, handle CORS, and establish stateless session management.
- **Hibernate / Spring Data JPA:** Object-Relational Mapping (ORM) to map Java classes (`@Entity`) to MySQL tables and handle SQL generation (`@Query` and method-based queries).
- **JWT (jjwt 0.11.5):** Used for stateless, secure user authentication across requests without keeping session state on the server.
- **Maven:** Dependency management and build tool (`pom.xml`).
- **MySQL (mysql-connector-j):** Primary database storage system holding structured data.
- **Lombok:** Reduces boilerplate Java code (e.g., Getters, Setters, Builders, RequiredArgsConstructor).
- **HTML/CSS/Vanilla JavaScript:** Used for UI rendering, DOM manipulation, and styling without heavy frameworks. 
- **Fetch API / AJAX:** Used in the frontend `api.js` to perform asynchronous HTTP calls to the backend endpoints.
- **Chart.js:** Used to visualize statistical data (e.g., expenses by category on the dashboard).
- **Springdoc OpenAPI:** Generates Swagger UI for testing and exploring backend APIs interactively.

## 3. Complete Module Analysis
### Authentication Module
- **Purpose:** Handle user registration, login, and secure access.
- **Workflow:** User submits credentials -> AuthService checks/creates user -> JwtService generates token -> returns token to client.
- **Controllers:** `AuthController`
- **Services:** `AuthService`, `JwtService`
- **Repositories:** `UserRepository`
- **Entities:** `User`, `Role`
- **Frontend Files:** `login.html`, `register.html`, `auth-login.js`, `auth-register.js`, `api.js`
- **APIs Used:** `/api/auth/register`, `/api/auth/login`
- **Database Tables:** `users`

### Expense Module
- **Purpose:** Manage financial outflow records.
- **Workflow:** CRUD operations restricted to the authenticated user's ID.
- **Controllers:** `ExpenseController`
- **Services:** `ExpenseService`
- **Repositories:** `ExpenseRepository`
- **Entities:** `Expense`, `Category`, `User`
- **Frontend Files:** `expenses.html`, `expenses.js`, `app.js`
- **APIs Used:** `/api/expenses` (GET, POST, PUT, DELETE)
- **Database Tables:** `expenses`, `categories`, `users`

### Income Module
- **Purpose:** Manage financial inflow records.
- **Workflow:** Parallel logic to expenses but applied to the Income entity.
- **Controllers:** `IncomeController`
- **Services:** `IncomeService`
- **Repositories:** `IncomeRepository`
- **Entities:** `Income`, `Category`, `User`
- **Frontend Files:** `incomes.html`, `incomes.js`
- **APIs Used:** `/api/incomes` (GET, POST, PUT, DELETE)
- **Database Tables:** `incomes`

### Category Module
- **Purpose:** Categorize transactions (Expense/Income) using global or user-specific categories.
- **Workflow:** Allows users to create/view custom categories and fetches categories by transaction type.
- **Controllers:** `CategoryController`
- **Services:** `CategoryService`
- **Repositories:** `CategoryRepository`
- **Entities:** `Category`, `TransactionType` (Enum)
- **Frontend Files:** `categories.html`, `categories.js`
- **APIs Used:** `/api/categories`, `/api/categories/type/{type}`
- **Database Tables:** `categories`

### Dashboard Module
- **Purpose:** Aggregate financial data and provide summaries.
- **Workflow:** DashboardService aggregates sums for incomes, expenses, balances, and recent transactions.
- **Controllers:** `DashboardController`
- **Services:** `DashboardService`
- **Repositories:** All repositories
- **Entities:** All entities
- **Frontend Files:** `index.html`, `dashboard.js`
- **APIs Used:** `/api/dashboard`
- **Database Tables:** `incomes`, `expenses`

### Security Module
- **Purpose:** Enforce authentication and CORS policies.
- **Workflow:** Intercepts all `/api/**` requests (excluding auth/swagger), validates Bearer token, sets SecurityContext.
- **Controllers:** Filter Chain (no direct controller)
- **Services:** `JwtService`, `JwtAuthenticationFilter`
- **Config Classes:** `SecurityConfig`, `CorsConfig`

## 4. Backend Architecture Analysis
- **Controllers:** Sit at the top layer, annotated with `@RestController` and `@RequestMapping`. They handle HTTP routing and return `ResponseEntity` wrappers around DTOs.
- **Services:** Annotated with `@Service` and `@Transactional`. They contain the core business logic, user contextualization (fetching user from SecurityContext), entity-to-DTO mapping, and validations.
- **Repositories:** Interfaces extending Spring Data interfaces (like JpaRepository). Define data access abstractions and query derivations.
- **DTOs:** Data Transfer Objects (`ExpenseDTO`, `IncomeDTO`, etc.) separate the database entity structure from the API payload structure, preventing infinite recursion during JSON serialization.
- **Entities:** Model classes mapped to database tables using `@Entity`. They define relationships and constraints.
- **Config Classes:** Handle application setup (e.g., `ApplicationConfig` for beans, `CorsConfig`).
- **Security Configuration:** Defines `SecurityFilterChain`, disables CSRF, sets session policy to `STATELESS`, opens `/api/auth/**`, and registers `JwtAuthenticationFilter`.
- **JWT Authentication Flow:** `JwtAuthenticationFilter` extends `OncePerRequestFilter`. It extracts the Bearer token, checks username via `JwtService`, validates the token, and populates `SecurityContextHolder`.
- **Exception Handling:** Handled centrally by `@ControllerAdvice` in `GlobalExceptionHandler`. It traps `RuntimeException` to return `400 Bad Request` and `Exception` to return `500 Internal Server Error` with a standardized JSON error response.
- **Dependency Injection:** Utilizes constructor injection via Lombok's `@RequiredArgsConstructor`.
- **Entity Relationships:** Extensive use of `@ManyToOne` (e.g., `Expense -> User`, `Expense -> Category`). `FetchType.LAZY` is applied universally to prevent the N+1 problem and optimize loading.
- **Serialization Handling:** DTO pattern is heavily used. Services explicitly map Entities to DTOs before passing them to Controllers, avoiding Hibernate LazyInitializationExceptions and circular references.

## 5. Frontend Architecture Analysis
- **HTML Structure:** Semantic layout using `<aside>` for navigation and `<main>` for content. The `index.html` serves as a master layout template structure replicated across other pages.
- **CSS Organization:** Centrally managed in `css/style.css` utilizing custom variables (`--primary-color`), modern grid/flexbox layouts, and glassmorphism styling parameters.
- **JavaScript Architecture:** Modular Vanilla JS. `api.js` acts as the core HTTP client wrapper handling token injection and 401/403 redirects. Page-specific scripts (`dashboard.js`, `expenses.js`) import API functionality and handle DOM updates.
- **API Integration Layer:** The `apiCall` wrapper function standardizes `fetch` parameters, injects `Authorization` headers, and automatically manages JSON parsing/error handling.
- **Dynamic Rendering:** Uses JS template literals to build dynamic table rows (`innerHTML`).
- **State/Data Handling:** UI state is maintained in script-level variables (e.g., `let expenses = [];`). `localStorage` stores the JWT and basic user info.
- **Form Submission Flow:** Event listeners intercept submit events (`e.preventDefault()`), collect values, construct payloads, call the API layer, reset the form, and re-fetch list data.

## 6. Database Analysis
### Tables and Entities
- **`users`**
  - Columns: `id` (PK, BigInt), `name` (Varchar), `email` (Varchar, Unique), `password` (Varchar), `role` (Enum), `created_at` (Datetime).
  - Relationships: One-to-Many to `expenses`, `incomes`, `categories`.
- **`categories`**
  - Columns: `id` (PK, BigInt), `name` (Varchar), `type` (Enum: INCOME/EXPENSE), `icon` (Varchar), `color` (Varchar), `user_id` (FK to `users`, nullable for global defaults).
  - Relationships: Many-to-One to `users`. One-to-Many to `expenses`/`incomes`.
- **`expenses`**
  - Columns: `id` (PK, BigInt), `title` (Varchar), `amount` (Double), `date` (Date), `description` (Varchar, len 500), `category_id` (FK to `categories`), `user_id` (FK to `users`).
  - Relationships: Many-to-One to `users`, Many-to-One to `categories`.
- **`incomes`**
  - Columns: `id` (PK, BigInt), `title` (Varchar), `amount` (Double), `date` (Date), `description` (Varchar), `category_id` (FK to `categories`), `user_id` (FK to `users`).
  - Relationships: Many-to-One to `users`, Many-to-One to `categories`.

*ER Context:* A `User` acts as the root of the data graph. `Expenses` and `Incomes` belong strictly to a `User` and are classified by a `Category`. `Categories` can be shared (if `user_id` is NULL) or user-specific. 

## 7. API Documentation
*Base URL:* `http://localhost:8081`

- **POST `/api/auth/register`**: Register a new user. Payload: `RegisterRequest` (name, email, password). Returns JWT. (Public)
- **POST `/api/auth/login`**: Authenticate user. Payload: `AuthenticationRequest` (email, password). Returns JWT. (Public)
- **POST `/api/categories`**: Create category. Payload: `CategoryDTO`. (Protected)
- **GET `/api/categories`**: Fetch user categories. (Protected)
- **GET `/api/categories/type/{type}`**: Fetch categories by type (INCOME/EXPENSE). (Protected)
- **DELETE `/api/categories/{id}`**: Delete category. (Protected)
- **GET `/api/dashboard`**: Returns aggregated `DashboardDTO`. (Protected)
- **POST `/api/expenses`**: Add an expense. Payload: `ExpenseDTO`. (Protected)
- **GET `/api/expenses`**: Fetch all expenses for auth user. (Protected)
- **PUT `/api/expenses/{id}`**: Update expense. Payload: `ExpenseDTO`. (Protected)
- **DELETE `/api/expenses/{id}`**: Remove expense. (Protected)
- **POST `/api/incomes`**, **GET `/api/incomes`**, **PUT `/api/incomes/{id}`**, **DELETE `/api/incomes/{id}`**: Parallel API structure to expenses. (Protected)

## 8. Security Analysis
- **Authentication Flow:** Passwords are encrypted on registration using `PasswordEncoder` (BCrypt). Upon login, Spring AuthenticationManager authenticates against DB via `UserDetailsService`.
- **JWT:** Standard header/payload/signature generated using `io.jsonwebtoken`. It asserts claims (subject=email, expiration, issuedAt) and is signed using an HMAC-SHA hash.
- **Authorization Flow:** Handled via context parsing. `SecurityContextHolder` holds the current user's email. Service layers dynamically fetch the `User` from the DB using this context and explicitly authorize edits/deletes: `if (!entity.getUser().getId().equals(user.getId())) throw Unauthorized;`
- **Filter Chain:** Disables CSRF (safe for stateless REST APIs using authorization headers) and processes `JwtAuthenticationFilter` prior to standard authentication filters.
- **CORS Config:** Configured globally using both `CorsConfig` (`WebMvcConfigurer`) and `UrlBasedCorsConfigurationSource` inside `SecurityConfig`, allowing all methods and headers to prevent browser pre-flight blockages.

## 9. Runtime/Data Flow Example
**Expense Creation Flow:**
1. User clicks "Add Expense". JS `handleFormSubmit()` fires.
2. Extracts DOM values, creates JSON payload.
3. `apiCall('/expenses', {method: 'POST', body: JSON})` reads JWT from localStorage, appends `Authorization: Bearer <token>`, and makes the network request.
4. Tomcat Server receives HTTP request. `JwtAuthenticationFilter` intercepts, parses token, extracts "email", validates token, sets `SecurityContext`.
5. Request routes to `ExpenseController.addExpense(@RequestBody ExpenseDTO)`.
6. Controller calls `ExpenseService.addExpense()`.
7. `ExpenseService` gets current user from DB based on SecurityContext, retrieves `Category` by ID.
8. Builds `Expense` entity, calls `ExpenseRepository.save(expense)`.
9. Hibernate translates to `INSERT INTO expenses...` and executes against MySQL.
10. `ExpenseService` maps saved entity back to `ExpenseDTO`. Controller returns `200 OK` JSON.
11. Frontend `apiCall` resolves. `showMessage()` updates UI, `fetchExpenses()` runs to refresh the table.

## 10. Project Structure Analysis
- `/backend/pom.xml`: Maven configuration, dependencies, plugins.
- `/backend/src/main/resources/application.properties`: DB string, credentials, Hibernate configs.
- `/backend/src/main/java/com/expensetracker`: Root backend package.
  - `/config`: Security, CORS, Exceptions, JWT tools.
  - `/controller`: REST API endpoints.
  - `/dto`: Data transfer objects (Request/Response shapes).
  - `/entity`: Database models.
  - `/repository`: JPA interfaces.
  - `/service`: Core business logic.
- `/frontend/index.html` & `.html` pages: View templates.
- `/frontend/css/style.css`: Unified styling sheet.
- `/frontend/js/`: Logic modules. `api.js` (HTTP client), `dashboard.js`, `expenses.js`, `app.js` (legacy/alternative handler).

## 11. Technical Issues and Fixes
- **Port Conflicts:** `app.js` incorrectly references `http://localhost:8080/expenses` while backend and `api.js` correctly utilize `8081`. 
  - *Fix:* Ensure uniform usage of `api.js` and port `8081` across the frontend to align with `application.properties` `server.port=8081`.
- **Lazy Loading Issues:** Using `FetchType.LAZY` inside entities can cause Jackson JSON Serialization errors (`LazyInitializationException`) if entities are returned directly from controllers.
  - *Fix:* The project mitigates this by mapping Entities to DTOs inside `@Transactional` service methods before returning to controllers.
- **CORS Issues:** Browsers inherently block cross-origin requests.
  - *Fix:* Resolved via `CorsConfig` and explicitly registering `CorsConfigurationSource` in Spring Security to authorize API requests from frontend `file://` or local server origins.

## 12. Code Quality Analysis
- **Architecture Quality:** The 3-tier REST architecture is clean, standardized, and separation of concerns is strictly followed (Entities vs DTOs vs Responses).
- **Maintainability:** The codebase leverages Lombok to minimize clutter. However, the frontend has some duplicated template HTML that could be abstracted using a template engine or component framework.
- **Security Practices:** Password hashing and JWT are implemented well. Explicit resource ownership checks (`expense.getUser().getId().equals(user.getId())`) prevent Indirect Object Reference vulnerabilities.
- **Refactoring Improvements:** 
  1. Consolidate `app.js` and `expenses.js` in frontend.
  2. Implement a centralized API error response DTO rather than raw `Map<String, String>` in `GlobalExceptionHandler`.
  3. Introduce caching layer (Redis) for frequently accessed `getDashboardData()` queries.


Things i have learned:

  ->Spring Boot = Builds the application
  ->Tomcat = Runs the web application(default server provided by spring).
  
  ->Object Relational Mapping(ORM) = It is a technique or concept that maps the database tables to the java objects.
  ->JPA(Java Persistence API) = It is an API or specification that provides a way to map the java objects to the database tables.
    It defines:
      rules
      interfaces
      annotations
    for ORM in Java.
  ->Hibernate = It is an implementation of JPA.Hibernate is the actual ORM framework/implementation.


pom.xml
POM means:Project Object Model

| Java Ecosystem   | JavaScript Ecosystem |
| ---------------- | -------------------- |
| Maven            | npm                  |
| pom.xml          | package.json         |
| `.jar` libraries | npm packages         |
| Maven Central    | npm registry         |
| `mvn install`    | `npm install`        |

Dependencies are external libraries/packages that a project relies on to provide functionality.
Apache Maven is a build automation and dependency management tool for Java projects.
    It is used to:
      download and manage libraries/dependencies
      compile Java code
      build/package applications
      run projects
      standardize project structure
Other Java build tools:
    Gradle
    Apache Ant
Modern Spring projects often use Maven or Gradle.