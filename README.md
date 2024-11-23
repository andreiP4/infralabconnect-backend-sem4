# InfralabConnect Backend.

InfralabConnect is an IAM solution for students to obtain credentials for OpenVPN to access the InfraLab securely.

# Local development

## Prerequisites

- Node.js
- MariaDB installed and running on your machine.
MariaDB was not on the VM MYSQL was installed and set to autostart (ea-23-11)

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Start the server

```bash
npm run dev
```

# Deployment

In order to keep this Node.js app running in the background as a service, we use a CLI tool called [forever](https://www.npmjs.com/package/forever).

## Step 1: SSH into the server

Use the following command to connect to the server via SSH:

```bash
ssh student@192.168.254.100
```

## Step 2: Check and stop currently running processes

To check the currently running processes, use:

```bash
sudo forever list
```

To stop all currently running processes (if any):
```bash
sudo forever stopall
```

## Step 3: Navigate to the GitLab runner folder

Change directory to the location where the CI/CD pipeline is set up:

```bash
cd /home/gitlab-runner/builds/BGKvbrH3/0/I514409/iam-group-a/dist/src
```

## Step 4: Start the server in the background

Start the server using the following command:

```bash
sudo forever start index.js
```

Forever should restart the app whenever it crashes or stops for some reason. To restrict restarts to 5 you can use:

```bash
sudo forever start -m5 index.js
```

# Troubleshooting

We found that the CI/CD pipeline will sometimes fail due to insufficient permissions of the runner.

A command which will temporarily fix this is:

```bash
sudo chown -R gitlab-runner:gitlab-runner /home/gitlab-runner/builds/BGKvbrH3/0/I514409/iam-group-a/
```

For more information about the CI/CD pipeline, DB connection and environment variables, refer to the `Build and Implementation` document.


#Another way of starting the application:
sudo npm i

sudo cp /var/www/backend/.env .

sudo cp /var/www/backend/db.ts .

sudo forever node dist/src/index.js

sudo forever start dist/src/index.js

