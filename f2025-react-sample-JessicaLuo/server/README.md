# Codebase here: 

## How to run my backend implementation

1. Install dependencies:

```
cd server
npm install
```

2. Start the backend:

```
node index.js
```

3. Run the frontend (provided in the challenge) and access the site at [http://localhost:3000](http://localhost:3000).

## How I designed my backend

Since this is a simplified version of a larger app, I designed the backend following a controller-service architecture in the server directory. I then manually tested the API endpoints using curl.

### Backend File Structure

- **Controllers** - Handle incoming API requests and send responses. Calls Services for data.
- **Services** - Services handle main logic and database queries. Handles errors and gives structured responses.
- **Database** - SQLite used for storing role and review data, with a temporary database that is reset.
- **index.js** - Entry point that initializes the app and sets up middleware. This uses Express for routing and connects controllers to handle API requests.

## Technical Problems I overcame

1. Working with SQLite - Using this for the database came with a lot of difficulties, particularly in calculating key salary metrics including percentiles. There seemed to be a lot of SQLite limitations so I tried various other SQL approaches.

2. Repetitive code - I noticed while coding that was a lot of repeating code, but it wasn't until after I finished coding entire sections that I realized there was a way to make the code cleaner. For example, I could have centralized the controller-level try/catch errors using an express error handling middleware. I found it a bit hard writing reusable, structured code from the beginning since its later on that I see a better approach for future development, such as encapsulating server logic.

3. Error Handling - I often ran into the error "Cannot read properties of undefined", so I had to ensure more API validation in the backend before querying the database.

## Approximate time to completion

8-9 hours - Including the time it took to research and learn about backend development

## Future Developments

1. I think providing a brief description of what future developments/features on this app would look like would be a good idea so that developers can take into consideration how these new features would fit into their codebase as they develop. For instance, if Cooper is planning on extending the server, adding authentication, etc.
2. I think it'd be an improvement if Cooper decides to use AI and summarize/analyze the reviews or have the user get real-time notifications of co-op roles they're really interested in.
