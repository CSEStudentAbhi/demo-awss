# Orbit — MERN role-based access workspace

A starter application for role-based access control using MongoDB, Express, React, and Node.js. Users can register as viewers, while administrators can promote members, manage accounts, and view the member directory.

## Roles

| Role | Access |
| --- | --- |
| Admin | Workspace dashboard, member directory, role changes, member removal, and document management |
| Editor | Workspace dashboard and document management |
| Viewer | Workspace dashboard and read-only document access |

Authorization is enforced by the API, not only by the React interface. Public registration always assigns the `viewer` role. Editors and admins can create, edit, and delete shared documents.

## Requirements

- Node.js 20+
- A MongoDB Atlas cluster and its connection string

## Run locally

1. Install dependencies from the project root:

   ```sh
   npm install
   ```

2. Set `MONGODB_URI` in `server/.env` to your Atlas `mongodb+srv://` connection string, optionally set `MONGODB_DATABASE` to select the database, replace `JWT_SECRET` with a random value of at least 32 characters, and allow your development machine's IP in the cluster network access settings.
3. Start the API and React development server:

   ```sh
   npm run dev
   ```

   The UI runs at `http://localhost:5173` and the API at `http://localhost:5000`.

4. To create or promote an administrator, add `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (at least 12 characters) to `server/.env`, then run:

   ```sh
   npm run seed:admin -w server
   ```

   Remove the admin password from the environment after seeding. A seeded admin can then sign in through the UI.

New users may self-register and receive the Viewer role. An administrator can promote them to Editor or Admin from Members.

## Checks

```sh
npm test
npm run build
```

## Security notes

- Session JWTs are stored in `HttpOnly`, `SameSite=Strict` cookies; they are not exposed to browser JavaScript.
- Passwords are hashed with bcrypt. Authentication requests are rate limited.
- Set `NODE_ENV=production` behind HTTPS so session cookies are marked `Secure`.
- For a temporary HTTP-only demo, `COOKIE_SECURE=false` can override that setting; do not use it for real credentials or sensitive data.
- Restrict `CLIENT_URL` to the exact trusted frontend origin. For a production deployment, also consider email verification, password recovery, audit logging, and a managed secrets store.
