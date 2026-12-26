# DocPlus

A doctor directory and appointment scheduler with a patient portal, a staff portal and an Express API. The two React apps use Vite. The API stores doctors, patients and appointments in MongoDB.

| Portal | Features | Demo |
| --- | --- | --- |
| Patient | Search by name or specialty, compare fees, choose a time, manage visits and edit your profile | [Patient portal](https://docplus-user.vercel.app/) |
| Doctor | Update availability, consultation fees and profile details, complete or cancel visits | [Staff portal](https://docplus-admin.vercel.app/) |
| Admin | Add doctors, change availability and review or cancel appointments | [Staff portal](https://docplus-admin.vercel.app/) |

Demo deployments may run a previous version. Use fictional data only. The homepage portrait is an AI-generated illustration and does not represent a doctor in the directory.

## Local setup

Use a current Node.js LTS release and MongoDB. Each folder has its own lockfile.

```sh
git clone https://github.com/Keerthan024/Docplus.git
cd Docplus
npm ci --prefix backend
npm ci --prefix frontend
npm ci --prefix admin
```

Create `backend/.env` with local credentials. Use a new random secret for JWT signing. The API selects the database named `Doc+`.

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017
JWT_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD=
PORT=4000

# Required for photo uploads, including creating a doctor
CLOUDINARY_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_SECRET_KEY=

# Optional online checkout
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
CURRENCY=INR
```

Both Vite apps default to `http://localhost:4000` during development and same-origin API paths in production. For a separate API deployment, set `VITE_BACKEND_URL` to the API origin in each app before building. To enable checkout, set the public `VITE_RAZORPAY_KEY_ID` in the patient app to match the backend key. Keep secrets in the backend only.

Run these commands in three terminals from the repository root.

```sh
npm start --prefix backend
npm run dev --prefix frontend
npm run dev --prefix admin -- --port 5174
```

Open the [staff portal](http://localhost:5174) and sign in as an admin to add a doctor with a photo up to 5 MB. Register a fictional patient in the [patient portal](http://localhost:5173). An empty database has no doctors. Configure the support addresses in the contact page for your own installation. The contact form opens a draft in the visitor’s mail app.

## Appointment rules

- Slots are in India Standard Time. The API offers seven calendar days, with half-hour start times from 10 am to 8:30 pm and at least one hour of notice.
- Clinic, phone and video appointments use the consultation fee set by the doctor. Arrange remote calls separately. DocPlus records the appointment type and does not create meeting links.
- A partial unique index prevents concurrent reservations for the same doctor and time. Cancelling the appointment releases the reservation. Older appointments with 12-hour labels remain visible and block the corresponding slot.
- Payment confirmation uses Razorpay. Cancelling an appointment does not initiate a refund.

## Verification

```sh
npm test --prefix frontend
npm test --prefix backend
npm run lint --prefix frontend
npm run lint --prefix admin
npm run build --prefix frontend
npm run build --prefix admin
```

For the booking integration test, run a disposable local MongoDB instance and set `TEST_MONGO_PORT` to its port before running the backend tests. The test uses a randomly named test database on loopback and removes only that database. Without a port, the integration test is skipped.

## Upgrade notes

Deploy the API and both portals together. Existing sessions require a new sign-in because tokens now carry the account role and expire. Ensure MongoDB permits index creation. Availability comes from appointment documents, so legacy doctor slot caches no longer block cancelled visits. Check any external integrations that directly read those caches.

Before publishing a fork, replace the support contacts and chat configuration, rotate any previously shared demo credentials, and verify uploads and checkout with test accounts.
