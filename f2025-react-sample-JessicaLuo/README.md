### API Flow:

- When a user submits a review, it will make a post request to `/reviews` which will include JSON data concerning which role and their experience in the role
- The user can then view all reviews for a role as the frontend will call a GET to `/reviews/:roleId`. 
- To get visual information about the role, the frontend will make a request to `role/trend/:roleId` which will return statistical information about the role which is used to construct graphs. 

## Input Data:

- sample data in the `/input` directory. This data about roles and reviews associated with them.

- temporary database that gets initialized from the static JSON files provided. The database is reset each time backend is restarted, and changes to the database while running the backend iis not persisted to the JSON files

## Running the Frontend:

1. Inside the repository, run `npm install`. This requires you to have `npm`, you can refer to the documentation here to download `npm`: [How to install npm](https://www.npmjs.com/get-npm). 
2. Run `npm run start`, this will start up the frontend at `localhost:3000`.
