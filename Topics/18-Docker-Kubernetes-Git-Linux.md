# 18 — Docker, Kubernetes, Git and Linux

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. What is Docker and why do we use it

There is an old problem that every developer knows, "it works on my machine". The app runs fine on your laptop, but it fails on the server, because the Java version is different, a library is missing, or the config is not the same. Docker solves this by packing the app with everything it needs, like the code, the Java runtime, the libraries and the config, into one package. A running package is called a container. Wherever Docker is installed, the container runs the same way, on a laptop, on a test server or on the cloud. It is like a shipping container. It does not matter what is inside, because the ship, the truck and the crane all handle the same box.

How is this different from a virtual machine? A virtual machine has its own full operating system, with its own kernel, so it is heavy. It takes gigabytes of space and starts in minutes. A container shares the kernel of the host machine, so it is light, usually only a few megabytes, and it starts in seconds. A virtual machine keeps things more separate. A container uses two Linux features called namespaces and cgroups to keep itself apart from other containers. Namespaces give each container its own view of processes and network, and cgroups limit how much CPU and memory it can use. This is enough for most apps, and you can run many more containers than virtual machines on one machine. Linux containers need a Linux kernel, so on Windows, Docker runs inside WSL 2, which is a small Linux system inside Windows. In my project Rendra I use Docker every day, and on my Windows laptop Docker runs inside WSL.

---

### 2. Image, container, layers and cache

An image is a read-only template that has your app, the runtime and the config. A container is a running copy of that image. It is just like a class and an object in Java. You write the class once, and you can make many objects from it. In the same way, you build one image and run many containers from it. An image is made of layers. Each instruction in the Dockerfile, like `RUN` or `COPY`, makes one read-only layer. Layers are shared between images, so they save disk space. When a container runs, Docker puts one thin writable layer on top. If you delete the container, this layer and the data in it are gone. Docker also uses a build cache. It remembers every layer, so the next build is fast. But if one step changes, that step and all the steps after it run again. So you should put the things that rarely change, like the dependencies, first. Put the things that change every day, like your source code, later. That way, a small code change does not download all the dependencies again.

---

### 3. Dockerfile instructions

A Dockerfile is a text file with the steps to build an image. It starts with `FROM`, which picks the base image, like a Java runtime. `WORKDIR` sets the working folder inside the container, and it creates the folder if it is not there. `COPY` copies files from your machine into the image. There is also `ADD`, which can unpack tar files and download from a URL, but you should normally use `COPY`. `RUN` runs a command at build time, for example to install a package. `ENV` sets an environment variable that is also available when the container runs, while `ARG` is only for build time. `EXPOSE` only documents which port the app listens on. It does not open the port. To open it, you use `-p` when you run the container. `USER` says which user runs the process. Then there are two instructions that start the app, and people mix them up. `ENTRYPOINT` is the fixed main command. `CMD` is only a default. If you write another command after `docker run image`, it replaces `CMD`, but to replace `ENTRYPOINT` you need the `--entrypoint` flag. If both are present, the value of `CMD` becomes the arguments of `ENTRYPOINT`.

Always write them in the exec form, which is a JSON array, like in the example below. Then Java runs as the main process, with process ID 1, and it gets the SIGTERM signal from `docker stop`, so the app shuts down properly. In the shell form, Java runs inside a shell, and the signal never reaches Java. Last, a `.dockerignore` file works like `.gitignore`. You put `target/`, `node_modules/` and `.git` in it, so they stay out of the build and the build is faster.

```dockerfile
ENTRYPOINT ["java", "-jar", "app.jar"]
```

---

### 4. Multi-stage Dockerfile for Spring Boot

To build a Spring Boot app you need Maven and the full JDK. But to run it, you only need a small JRE and the jar file. If you keep everything in one image, the image is big and less safe. A multi-stage build fixes this. It is a Dockerfile with more than one `FROM`, and each `FROM` starts a new stage. The first stage uses a Maven image and builds the jar. The last stage uses a small JRE image and copies only the jar from the first stage, with `COPY --from=build`. So the final image has no Maven and no source code. It is smaller, safer, and faster to push and pull. Look at the example. We copy `pom.xml` first and download the dependencies. Because of layer caching, when only the code changes, the dependency layer comes from the cache and the build is fast. In the last stage, we create a normal user with `USER appuser`, so the app does not run as root. We also use `-DskipTests` because the tests have already run in the CI pipeline.

```dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
RUN useradd -r -u 1001 appuser
USER appuser
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

---

### 5. Everyday Docker commands

You will use a small set of commands every day. You build an image from the Dockerfile in the current folder, then you run it, look at it, and stop it. The `-d` flag runs the container in the background, and `-p host:container` connects a port on your machine to a port in the container. Images are stored in a registry. Docker Hub is the public registry, and on Azure the registry is called ACR. You `pull` an image from a registry and `push` an image to it. One more thing to know is the `latest` tag. It does not mean "the newest". It is just a name. In production, always use a version tag like `1.0.3`, so you know exactly what is running and you can roll back easily.

```bash
docker build -t order-service:1.0 .                          # build an image
docker run -d -p 8080:8080 --name order order-service:1.0    # run it in the background
docker ps                                                    # running containers (-a for all)
docker logs -f order                                         # watch the logs live
docker exec -it order sh                                     # open a shell inside the container
docker stop order && docker rm order                         # stop it and remove it
docker images                                                # list images (docker rmi removes one)
docker inspect order                                         # full details: IP, env, mounts
```

---

### 6. Volumes and networks

The data of a container lives in its writable layer, and it is lost when the container is removed. This is not acceptable for a database. So we use a volume, which keeps the data outside the container. A named volume is managed by Docker, and it is the right choice for database data. For example, you can run Mongo with `-v mongo-data:/data/db`. Even if you delete the container and make a new one, the data is still there. A bind mount maps a folder from your machine into the container. It is good for config files and for development. There is also `tmpfs`, which keeps data only in RAM, and the data is gone when the container stops. It is good for temporary files. Now about networks. If you create your own network with `docker network create app-net`, the containers on it can find each other by name. For example, your app can connect to `mongo:27017`. The default bridge network does not give this name lookup, so you should create your own. There is one big trap. Inside a container, `localhost` means that same container, not your machine. If you make a network with the `--internal` flag, it has no way out to the internet. In Rendra, the sandbox runs on an internal network that has no internet.

---

### 7. Docker Compose

A real app needs many containers, for example the Spring Boot app, Postgres, Redis and Mongo. Writing a long `docker run` command for each one is hard. Docker Compose lets you describe all the services in one YAML file, and one command starts everything. `docker compose up -d` starts all of them, `docker compose down` stops all of them, and `docker compose logs -f app` shows the logs. Compose also creates one network for the services, so the `app` service can reach the `mongo` service by its name. There is one thing you must know. `depends_on` only decides the start order. It does not wait until the database is really ready. For that, you add a `healthcheck` and use `condition: service_healthy`, or you keep a retry in the app. In Rendra, I run local Mongo and MinIO with Docker Compose.

```yaml
services:
  mongo:
    image: mongo:7
  app:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_DATA_MONGODB_URI: mongodb://mongo:27017/appdb
    depends_on:
      - mongo
```

---

### 8. Environment variables and secrets

The same image should run in dev, test and prod. So the things that change, like the database URL and the password, should come from outside the image, when the container runs. You can use `-e` or `--env-file` with `docker run`, or the `environment` section in Compose. Spring Boot reads environment variables by itself. For example, `SPRING_DATASOURCE_URL` sets `spring.datasource.url`. Be careful with secrets. Never put a password in the Dockerfile with `ENV`. It stays inside the image, and `docker inspect` shows it. Also, do not commit your `.env` file to git. In production, use a proper secret store, like a Kubernetes Secret, Azure Key Vault or Docker secrets, which appear as files under `/run/secrets/`.

---

### 9. Container security basics

The main rule is least privilege. Give the container only the power it needs. Then, if there is a hole in the app, the attacker can do very little. You run the process as a non-root user, with `USER` or `--user 1000:1000`. You remove all the extra Linux powers, called capabilities, with `--cap-drop ALL`. You add `--security-opt no-new-privileges`, so the process cannot get more power later. You make the filesystem read-only with `--read-only`, and you give a small `--tmpfs /tmp` for temporary files, which lives in RAM. You also set limits with `--memory`, `--cpus` and `--pids-limit`, so one container cannot eat all the RAM, CPU or processes of the machine. An internal network means no internet, so data cannot go out. On top of this, use a small and trusted base image, pin the version, scan the image with a tool like Trivy, and keep secrets out of the image. Rendra runs code written by AI, which is untrusted, so its sandbox uses all of these, which are user 1000:1000, `--cap-drop ALL`, `no-new-privileges`, `--read-only` with tmpfs, CPU, memory and process limits, and an internal network with no internet.

---

### 10. Why Kubernetes

Docker runs containers on one machine. But in production, you may have 20 services, each with 3 copies, spread over 10 machines. Who restarts a container when it crashes? Who adds more copies when the load grows? How do you release a new version without downtime? Kubernetes, also called K8s, answers these. It is a container orchestrator, which means a tool that manages many containers for you. You tell it the desired state, like "run 3 copies of order-service", and it keeps that state all the time. If a container dies, it starts a new one. It can scale the copies up and down, even automatically. It does rolling updates and rollbacks, and it gives service discovery and load balancing. A cluster has two parts. The control plane is the brain. It has the API server, etcd, which stores the cluster data, the scheduler, which decides which node a pod goes to, and the controllers. The worker nodes are the machines where the pods run. On Azure, the managed Kubernetes service is called AKS.

---

### 11. Pod, ReplicaSet and Deployment

A Pod is the smallest unit in Kubernetes. It runs one container, and sometimes more, and they share the same IP and volumes. A Pod is temporary. If it dies, a new Pod comes with a new IP. A ReplicaSet makes sure that a fixed number of Pods are always running. A Deployment manages ReplicaSets, and it gives you rolling updates and rollback. So in practice, you create Deployments, and you do not create Pods or ReplicaSets directly. In a Deployment, you also set requests and limits for each container. A request is the amount of CPU and memory that the container is sure to get, and the scheduler uses it to choose a node. A limit is the most it can use. If it goes over the memory limit, the container is killed, and the status is OOMKilled. If it goes over the CPU limit, it is only slowed down. For databases, you do not use a Deployment. You use a StatefulSet, which gives stable names and stable storage.

---

### 12. Service and Ingress

Pods come and go, and their IPs keep changing. A Service gives them one stable name and IP. It finds the Pods by their labels, and it shares the traffic between them. So one service can call another just by name, like `http://order-service`. There are three main types. ClusterIP is the default, and it works only inside the cluster, which is good for internal microservices. NodePort opens one port, between 30000 and 32767, on every node, and it is good for testing. LoadBalancer asks the cloud to create an external load balancer, so you can open one service to the outside. For HTTP and HTTPS traffic, we usually use an Ingress. It is one entry point with rules, like `/api/orders` goes to the order service and `/api/users` goes to the user service. It can also handle HTTPS, which is TLS. So you do not need one LoadBalancer for each service. An Ingress needs an Ingress controller in the cluster to work, for example NGINX.

---

### 13. ConfigMap, Secret and Namespace

A ConfigMap stores normal config, like URLs and feature flags. It reaches the Pod as environment variables or as files. The good thing is that you can change the config without building the image again. A Secret stores sensitive data like passwords and keys, and it reaches the Pod in the same ways. But be careful. By default, a Secret is only base64 encoded. It is not encrypted, and anyone can decode base64. So you should limit who can read it with RBAC, which is role-based access control, turn on encryption in etcd, or use an outside store like Azure Key Vault. A Namespace splits one cluster into separate parts, for example `dev`, `qa` and `prod`, or one for each team. You can also set resource limits for each namespace.

---

### 14. Liveness and readiness probes

A probe is a health check that Kubernetes runs on your app. A liveness probe asks, is the app alive, or is it stuck? If it fails, Kubernetes restarts the container. For example, when the app is stuck in a deadlock. A readiness probe asks, is the app ready to take traffic? If it fails, the Pod stops getting traffic, but it is not restarted. For example, when the app is still starting and loading its cache. There is also a startup probe for slow apps. Until it passes, the other probes do not run, so the liveness probe does not kill a slow app while it is still starting. Spring Boot Actuator gives ready-made endpoints, `/actuator/health/liveness` and `/actuator/health/readiness`. One mistake to avoid is putting a database check in the liveness probe. If the database goes down, all the Pods will restart again and again for no reason.

---

### 15. Rolling update, rollback and HPA

By default, Kubernetes updates in a rolling way. It replaces the Pods a few at a time. A new Pod must pass its readiness probe before an old Pod is removed, so users see no downtime. Two settings control the speed. `maxSurge` says how many extra Pods are allowed, and `maxUnavailable` says how many can be missing. The other strategy is Recreate, which stops all the old Pods first, so it has downtime. If the new version has a problem, you roll back with `kubectl rollout undo deployment/order-service`. The old ReplicaSet comes back, and the app returns to the previous version. HPA means Horizontal Pod Autoscaler. It changes the number of Pods based on load. For example, keep the CPU around 70%, with 2 to 10 Pods. For the CPU percentage to work, the Pods need CPU requests set, and the cluster needs a metrics server. Horizontal scaling means more Pods. Vertical scaling means giving one Pod more CPU and RAM.

---

### 16. kubectl commands and common Pod problems

`kubectl` is the command line tool for Kubernetes. You will use a few commands again and again. When a Pod has a problem, look at `describe` first, because its events tell you why the Pod did not start. Then read the logs. There are four common problems. CrashLoopBackOff means the container keeps crashing and Kubernetes keeps restarting it, so check `logs --previous` and `describe`. Common causes are a wrong config, a missing secret, or a database that is not reachable. ImagePullBackOff means the image cannot be found, because of a wrong name or tag, or no access to the registry. OOMKilled means the container used more memory than its limit. Pending means no node had enough CPU or RAM for the Pod.

```bash
kubectl get pods -n prod -o wide                          # list pods with node and IP
kubectl describe pod <name>                               # details and events
kubectl logs -f <pod>                                     # logs (--previous for a crashed container)
kubectl exec -it <pod> -- sh                              # shell inside a pod
kubectl apply -f deployment.yaml                          # create or update from YAML
kubectl scale deployment order-service --replicas=5       # change the number of copies
kubectl rollout undo deployment/order-service             # roll back (also: rollout status, history)
kubectl port-forward svc/order-service 8080:80            # test a service from your machine
```

---

### 17. CI/CD

CI means Continuous Integration. On every push or pull request, the code is built and tested automatically, so problems are caught early. CD means the tested code is packaged and deployed automatically. It has two meanings. In Continuous Delivery, a person approves before production. In Continuous Deployment, even that step is automatic. A typical pipeline goes like this. You push the code, it builds, the unit tests run, the jar is packaged into a Docker image, the image is pushed to a registry, it is deployed to a dev or test environment, and after approval, it goes to production. In Azure DevOps, the pipeline lives in a YAML file in the repo, called `azure-pipelines.yml`. The `trigger` says which branch starts it, the `pool` says which machine, called an agent, runs it, and the `steps` say what to do. Bigger pipelines have `stages`, like Build, Test and Deploy. In my company, our Java repos have Azure Pipelines YAML files, so CI/CD runs on Azure DevOps, and the PLMS deployments happen at night, so the plants are not affected.

```yaml
trigger:
  - main

pool:
  vmImage: ubuntu-latest

steps:
  - script: mvn -B clean verify
    displayName: Build and test
  - script: docker build -t myregistry.azurecr.io/order-service:$(Build.BuildId) .
    displayName: Build image
```

---

### 18. Git: basic flow and branching

Git is a distributed version control system. That means every developer has a full copy of the history. GitHub, GitLab and Azure Repos only host Git repos. The flow is simple. You change files in the working directory, `git add` moves the changes to the staging area, `git commit` saves them in your local repo, and `git push` sends them to the remote. Then you raise a Pull Request, called a PR. The team reviews it and the CI runs. After approval, it is merged into main. For branching, one common way is Git Flow. `main` always has production-ready code. Some teams also have a `develop` branch where everyone's work comes together. Each task gets its own `feature/...` branch, and it is merged with a PR. A `hotfix/...` branch is an urgent production fix, and it starts from main. A `release/...` branch is for getting a release ready. The other way is trunk-based development, where the branches are very short and are merged into main quickly.

```bash
git pull origin main
git switch -c feature/login-page      # new branch for the task
git add .
git commit -m "Add login page"
git push -u origin feature/login-page
```

---

### 19. merge, rebase, cherry-pick and stash

Merge and rebase both bring the work of one branch into another, but in different ways. Merge creates a new merge commit, and it keeps the history as it really happened. Rebase takes your commits and replays them on top of the other branch. So the history becomes a straight line, which looks clean. But the commit hashes change, so rebase rewrites history. That gives a golden rule. Never rebase a branch that other people use. It is fine for updating your own local feature branch, for example with `git pull --rebase`. A squash merge is another option. It turns all the commits of a PR into one commit. Cherry-pick takes one specific commit from another branch and applies it to your branch, with `git cherry-pick <hash>`. For example, you can apply a hotfix from main to the release branch too. Stash is for when you are in the middle of some work and you must switch to an urgent task. `git stash` puts your uncommitted changes aside, and `git stash pop` brings them back. For new files that git does not track yet, use `git stash -u`.

---

### 20. reset, revert, fetch and pull

`git reset` moves the branch back to an older commit. So it changes history, and you should use it only for commits that are not pushed yet. It has three modes. `--soft` removes the commit but keeps the changes staged. `--mixed` is the default, and it keeps the changes but unstaged. `--hard` also deletes the changes. If you run `reset --hard` by mistake, `git reflog` keeps a record of the old commits, so you can get them back. `git revert <hash>` is safer. It creates a new commit that undoes an old commit, so the history stays safe. On a branch that is already pushed, always use revert. Now about fetch and pull. `git fetch` only downloads the new commits from the remote. It does not change your branch or your files, so it is safe, and it lets you look first at what changed. `git pull` does a fetch and then a merge into your current branch, or a fetch and then a rebase if you add `--rebase`. Because pull changes your branch, it can create a merge commit or even a conflict right away.

---

### 21. Merge conflicts, .gitignore and tags

A merge conflict happens when two people change the same lines of the same file. Git cannot decide which version is right, so it puts both versions in the file, between the markers `<<<<<<<`, `=======` and `>>>>>>>`. To solve it, open the file and keep the correct code. Then remove the markers, and build and test. After that, run `git add` and commit, or `git rebase --continue` if you are in a rebase. If you are not sure which code is right, talk to the person who wrote the other change. To avoid conflicts, keep your pull requests small and pull from main often. The `.gitignore` file lists the files that Git should not track, like `target/`, `node_modules/`, `.env`, `*.log` and `.idea/`. But if a file is already tracked, `.gitignore` will not ignore it. You must first run `git rm --cached <file>`. A tag is a permanent name on a commit, like the release `v1.2.0`. You create an annotated tag, which also stores the author, date and message, with `git tag -a v1.2.0 -m "Release 1.2.0"`. Tags are not pushed automatically, so you push one with `git push origin v1.2.0`.

---

### 22. Linux basics for a backend developer

Most production servers run Linux, so looking at logs, checking processes and checking ports are daily work. For logs, `tail -f app.log` shows them live, and `grep "ERROR" app.log` finds the errors. Add `-A 5 -B 5` to see the lines around an error. For a big file, `less` is better, because you can search inside it with `/word` and quit with `q`.

To find a process, use `ps -ef | grep java`, and `top` shows live CPU and memory use. To stop a process, `kill <PID>` sends SIGTERM. The app catches it, runs its shutdown hooks and closes its connections properly. `kill -9 <PID>` sends SIGKILL, which kills it at once with no cleanup. So try the normal `kill` first, and use `-9` only as the last option. To find which process uses a port, use `ss -tulnp | grep 8080`. The older `netstat -tulnp` also works. `df -h` shows how full the disks are, `du -sh *` shows which folders are big, and `free -h` shows the RAM. For permissions, read is 4, write is 2 and execute is 1, and the three digits are for the owner, the group and others. So `chmod 755` gives the owner everything, and gives the others read and execute. `chmod 644` gives the owner read and write, and the others only read. If the app runs as a service, `systemctl` controls it and `journalctl -u myapp -f` shows its logs. In PLMS, the central server is a Linux VM on Azure, so I log in with `ssh`, copy files with `scp`, and check logs with `tail -f` and `grep`.

```bash
ls -la                                    # files with hidden ones and permissions
tail -n 100 app.log                       # last 100 lines
tail -f app.log                           # live logs
grep -n "ERROR" app.log                   # search, with line numbers
ps -ef | grep java                        # find the java process
ss -tlnp | grep 8080                      # who uses port 8080
chmod +x run.sh                           # make a script executable
systemctl status myapp                    # service status (also start, stop, restart)
ssh azureuser@<ip>                        # log in to a server
scp app.jar azureuser@<ip>:/home/azureuser/   # copy a file to a server
curl http://localhost:8080/actuator/health    # quick API check
```

---

### Quick revision

- Docker packs the app and everything it needs into one container, so it runs the same everywhere
- Image is like a class, container is like an object
- Put the things that rarely change first (pom.xml), and the code later, for a fast build
- ENTRYPOINT is fixed, CMD is a default, and the exec form is best
- `EXPOSE` is only documentation, and the port is published with `-p`
- Multi-stage build gives a small image with no Maven and no source code
- Use a volume for data, and inside a container `localhost` means that same container
- Give secrets at runtime, never put them in the image
- Container security means non-root, cap-drop ALL, no-new-privileges, read-only, limits and an internal network
- Liveness fail means restart, readiness fail means no traffic, and a Secret is only base64
- merge keeps history, rebase rewrites it, reset changes history, revert adds an undo commit, fetch only downloads
- `tail -f` and `grep` for logs, `ss -tulnp` for ports, `kill` first and `kill -9` last

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What is Docker and why do we use it?**
Docker is a tool that packs an application with everything it needs. That means the runtime, the libraries and the config. This package is called a container.

The container runs the same way everywhere. It works on my laptop, on a test server and on the cloud. So it solves the "it works on my machine" problem.

In my project Rendra, I use Docker every day. On my Windows laptop, Docker runs inside WSL.

**If they ask more:** A container isn't a full operating system. It shares the host's kernel, so it's light and starts in seconds.

**⭐ Q2. What is the difference between an image and a container?**
An image is a read-only template. It has the app, the runtime and the config. A container is a running instance of that image.

It's like a class and an object in Java. One image can run many containers. Each container gets a thin writable layer on top.

For example, I build an order-service image once. Then I can run three containers from it.

**If they ask more:** When a container is deleted, its writable layer is gone too. So the data inside is lost. For permanent data, I use a volume.

**⭐ Q3. What is the difference between Docker and a virtual machine?**
A virtual machine has its own full operating system, with its own kernel. So it's heavy. It takes GBs and starts in minutes.

A container shares the host's kernel. So it's light, usually only MBs, and it starts in seconds. Docker uses Linux namespaces and cgroups to keep containers separate.

A VM gives stronger isolation. But for most applications, containers are enough. And we can run many more of them on one machine.

**If they ask more:** Linux containers need a Linux kernel. So on Windows, Docker runs inside WSL 2.

**Q4. What are image layers, and how does the build cache work?**
Instructions like RUN and COPY each create a read-only layer. Docker caches these layers. If one step changes, that step and all the steps after it run again.

So I copy pom.xml and download the dependencies first. I copy the source code later. Then a code change doesn't download the dependencies again.

**If they ask more:** I also use a `.dockerignore` file. It keeps `target/` and `node_modules/` out of the build, so the build is faster.

**⭐ Q5. What is the difference between CMD and ENTRYPOINT?**
ENTRYPOINT is the fixed main command of the container. CMD is only a default. If I write another command after `docker run image`, it replaces CMD.

If both are present, CMD becomes the arguments of ENTRYPOINT. To change ENTRYPOINT, I need the `--entrypoint` flag.

For a Spring Boot app, I write `ENTRYPOINT ["java", "-jar", "app.jar"]`. This is the JSON array form, also called exec form.

**If they ask more:** Why exec form? Because then Java runs as PID 1. It gets the SIGTERM signal from `docker stop`, so the app shuts down properly. In shell form, the signal doesn't reach Java.

**⭐ Q6. What is a multi-stage build?**
It's a Dockerfile with more than one `FROM`. Each `FROM` starts a new stage.

The first stage uses a Maven image with the JDK, and it builds the jar. The last stage uses a small JRE image and copies only the jar from the first stage, with `COPY --from=build`.

So the final image has no Maven and no source code. It's smaller and safer. A smaller image is also faster to push and pull.

**If they ask more:** Inside the build stage, I copy pom.xml first and download the dependencies. Because of layer caching, a code change doesn't download them again.

**⭐ Q7. How would you write a Dockerfile for a Spring Boot app?**
I use a multi-stage build. The first stage uses a Maven image. It copies pom.xml, downloads the dependencies, then copies the source and runs `mvn package`.

The second stage uses a JRE image. It copies the jar, creates a non-root user, exposes 8080 and starts the app.

```dockerfile
FROM eclipse-temurin:21-jre
COPY --from=build /app/target/*.jar app.jar
USER appuser
ENTRYPOINT ["java", "-jar", "app.jar"]
```

**If they ask more:** I don't put the DB URL or passwords in the Dockerfile. I pass them as environment variables when the container runs. Also, `EXPOSE` is only documentation. The port is published with `-p`.

**⭐ Q8. What is a Docker volume, and why do we need it?**
A container's data is lost when the container is removed. A volume keeps the data outside the container. So the data survives restarts and deletes.

We need it for databases. For example, I can run Mongo with `-v mongo-data:/data/db`. Even if I delete the container and create a new one, the data is still there.

A named volume is managed by Docker. A bind mount maps a folder from the host. I use bind mounts mostly for config files and in development.

**If they ask more:** There's also tmpfs. It keeps data only in RAM, and the data is gone when the container stops. It's good for temporary files.

**Q9. How do two containers talk to each other?**
I put them on the same user-defined network. Then they can reach each other by container name, like `mongo:27017`. Docker Compose creates this network for me automatically.

One trap is `localhost`. Inside a container, `localhost` means that same container, not the host machine.

**If they ask more:** The default bridge network doesn't give name lookup between containers. So I create my own network.

**⭐ Q10. What is Docker Compose?**
Docker Compose lets me define many containers in one YAML file. For example, the app, the database and Redis. Then `docker compose up -d` starts everything, and `docker compose down` stops it.

Compose creates one network for them. So the app reaches the database by its service name, like `mongo`. This is much easier than writing a long `docker run` for each container.

In my project Rendra, I run local Mongo and MinIO with Docker Compose.

**If they ask more:** `depends_on` only controls the start order. It doesn't wait for the database to be ready. So I add a health check with `condition: service_healthy`, or I keep a retry in the app.

**⭐ Q11. How do you pass configuration and secrets to a container?**
I pass them at runtime, not inside the image. I use `-e`, an `--env-file`, or the environment section in Compose. Spring Boot reads them automatically. For example, `SPRING_DATASOURCE_URL` sets `spring.datasource.url`.

This way, one image runs in dev, test and prod. Only the values change.

I never put passwords in the Dockerfile with `ENV`. They stay inside the image, and `docker inspect` shows them. I also don't commit .env files to git.

**If they ask more:** In production, secrets should come from a secret store. For example, a Kubernetes Secret, Azure Key Vault or Docker secrets.

**⭐ Q12. How do you make a container secure?**
I follow the rule of least privilege. The container gets only the power it needs. So if there's a hole in the app, the attacker can do very little.

I run it as a non-root user and drop all Linux capabilities with `--cap-drop ALL`. I add `no-new-privileges`. I make the filesystem read-only, with a small tmpfs for temporary files. I also set CPU, memory and process limits.

In my project Rendra, AI-generated code runs in a sandbox container with all of these. It also runs on an internal network with no internet.

**If they ask more:** I also use a small, trusted base image and a fixed version tag. And I scan images with a tool like Trivy.

**⭐ Q13. What is Kubernetes, and why do we need it?**
Kubernetes is a container orchestrator. Docker runs containers on one machine. But in production, we have many services, and many copies of each, on many machines.

I give Kubernetes the desired state, like three replicas of a service. It keeps that state all the time. If a container fails, it starts a new one. It can also scale the copies up or down, and it does rolling updates without downtime.

**If they ask more:** The cluster has a control plane and worker nodes. The control plane decides what runs where. The pods run on the worker nodes. On Azure, the managed Kubernetes service is called AKS.

**⭐ Q14. What is the difference between a Pod, a ReplicaSet and a Deployment?**
A Pod is the smallest unit. It runs one or more containers that share the same IP. A Pod is temporary. If it dies, a new Pod comes with a new IP.

A ReplicaSet makes sure a fixed number of Pods are always running. A Deployment manages ReplicaSets. It gives rolling updates and rollback.

In practice, we create Deployments, not Pods or ReplicaSets directly.

**If they ask more:** For databases, we use a StatefulSet instead of a Deployment. It gives stable names and storage.

**⭐ Q15. What is a Service, and what are its types?**
Pods come and go, and their IPs change. A Service gives them a stable name and IP. It also load balances the traffic between the matching Pods. It finds the Pods by their labels.

ClusterIP is the default. It works only inside the cluster. NodePort opens a port on every node. LoadBalancer asks the cloud to create an external load balancer.

For example, one service can call another just by name, like `http://order-service`.

**If they ask more:** For HTTP traffic from outside, we usually use an Ingress. It's one entry point for many services, so we don't need one LoadBalancer for each service.

**Q16. What is an Ingress?**
An Ingress is one entry point for HTTP and HTTPS traffic. It routes requests to different services by path or host. For example, `/api/orders` goes to the order service. It can also handle TLS.

It needs an Ingress controller to work, like NGINX.

**⭐ Q17. What is the difference between a ConfigMap and a Secret?**
A ConfigMap stores normal config, like URLs and feature flags. A Secret stores sensitive data, like passwords and keys. Both can reach the Pod as environment variables or as files.

But a Secret is only base64 encoded by default. It's not encrypted. Anyone can decode base64.

So we should limit access with RBAC and enable encryption in etcd. Or we can use an external store like Azure Key Vault.

**If they ask more:** The good thing about a ConfigMap is that I can change config without building the image again.

**⭐ Q18. What is the difference between liveness and readiness probes?**
A liveness probe checks if the app is alive. If it fails, Kubernetes restarts the container. For example, when the app is stuck in a deadlock.

A readiness probe checks if the app is ready to take traffic. If it fails, the Pod stops getting traffic, but it isn't restarted. For example, when the app is still starting.

Spring Boot Actuator gives ready-made endpoints for both.

**If they ask more:** There's also a startup probe for slow apps. And I don't put a database check in the liveness probe. If the DB goes down, all Pods would restart for no reason.

**⭐ Q19. How does a rolling update work, and how do you roll back?**
Kubernetes replaces the Pods a few at a time. A new Pod must pass its readiness probe before an old Pod is removed. So users see no downtime.

If the new version has a problem, I run `kubectl rollout undo deployment/order-service`. The old ReplicaSet comes back, and the app goes to the previous version.

**If they ask more:** The speed is controlled by `maxSurge` and `maxUnavailable`. The other strategy is Recreate. It stops all old Pods first, so it has downtime.

**Q20. What is HPA?**
HPA is the Horizontal Pod Autoscaler. It increases or decreases the number of Pods based on load, like CPU usage. For example, keep CPU around 70%, with 2 to 10 Pods.

For CPU percentage to work, the Pods need CPU requests set. The cluster also needs a metrics server.

**Q21. A pod is in CrashLoopBackOff. What will you do?**
It means the container keeps crashing and Kubernetes keeps restarting it. First, I check `kubectl logs --previous` to see why it crashed. Then I run `kubectl describe pod` and look at the events, like OOMKilled or a failed probe.

Common causes are a wrong config, a missing secret, or a database that isn't reachable.

**Q22. Have you worked with Kubernetes?**
Honestly, not in production. In my current company, our central server runs on an Azure Linux VM. But I use Docker, and I understand the main Kubernetes concepts, like deployments, services, probes and rolling updates. I can pick it up quickly.
> Note: If you practised on minikube or any cluster yourself, say that too. Do not say what you have not done.

**⭐ Q23. What is CI/CD?**
CI means Continuous Integration. Every push or pull request is built and tested automatically. So problems are caught early.

CD means the tested code is packaged and deployed automatically. A typical pipeline is: build, run tests, build a Docker image, push it to a registry, deploy to test, and after approval, deploy to production.

**If they ask more:** In Continuous Delivery, a person approves before production. In Continuous Deployment, even that step is automatic. In my company, our Java repos have Azure Pipelines YAML files.

**Q24. Have you worked with any CI/CD tool?**
In my company, our Java repos have Azure Pipelines YAML files, so CI/CD runs on Azure DevOps. A pipeline YAML defines the trigger branch, the agent and the steps, like build and test. We do production deployments at night, so the plants aren't affected.
> Note: Say honestly what you did yourself in the pipeline, like editing the YAML or only using it.

**⭐ Q25. What is the difference between git merge and git rebase?**
Merge combines two branches with a new merge commit. It keeps the history as it happened.

Rebase takes my commits and replays them on top of the other branch. So the history becomes a straight line. But the commit hashes change, so it rewrites history.

I never rebase a shared branch. I use it only to update my own local feature branch.

**If they ask more:** For my own branch, I use `git pull --rebase`. And a squash merge turns all the commits of a pull request into one commit.

**⭐ Q26. What is the difference between git reset and git revert?**
Reset moves the branch back to an older commit. So it rewrites history. I use it only for commits that aren't pushed yet.

Revert creates a new commit that undoes an old commit. The old history stays safe. On a shared branch, I always use revert.

For example, if a bad commit is already pushed to main, I run `git revert <hash>` and push.

**If they ask more:** Reset has three modes. `--soft` keeps the changes staged. `--mixed` is the default and keeps them unstaged. `--hard` deletes the changes. If I do `reset --hard` by mistake, `git reflog` can bring the commits back.

**⭐ Q27. What is the difference between git fetch and git pull?**
Fetch only downloads the new commits from the remote. It doesn't change my branch or my files.

Pull does a fetch and then a merge into my current branch. With `--rebase`, it does a fetch and then a rebase.

I like fetch when I want to look first at what changed. Then I decide how to bring those changes in.

**If they ask more:** Pull can create a merge commit or even a conflict right away, because it changes my branch. Fetch is the safe one.

**Q28. What is git cherry-pick?**
It applies one specific commit from another branch onto my current branch. I run `git cherry-pick <hash>`. For example, if a hotfix is on main, I can cherry-pick it to the release branch too.

**Q29. What is git stash?**
It saves my uncommitted changes and gives me a clean working directory. It's useful when I'm in the middle of work and need to switch branches for an urgent fix. Later, `git stash pop` brings my changes back.

**If they ask more:** For new untracked files, I use `git stash -u`.

**⭐ Q30. How do you resolve a merge conflict?**
A conflict happens when two people change the same lines of the same file. Git can't decide which one is right. So it puts both versions in the file, between the markers `<<<<<<<`, `=======` and `>>>>>>>`.

I open the file and keep the correct code. Then I remove the markers, and build and test it. After that, I run `git add` and commit. In a rebase, I run `git rebase --continue`.

If I'm not sure which code is right, I talk to the person who wrote the other change.

**If they ask more:** To avoid conflicts, I keep pull requests small, and I pull from main often.

**Q31. What branching strategy do you follow?**
Main always has production-ready code. For every task, I create a feature branch from main, push it, and raise a pull request. After review and a successful build, it's merged. Urgent production fixes go in a hotfix branch.
> Note: Say exactly what your team follows, and whether there is a develop branch or not.

**⭐ Q32. How do you check application logs on a Linux server?**
I log in with `ssh`. Then I use `tail -f app.log` to see the logs live. And I use `grep "ERROR" app.log` to find the errors.

For a big file, I use `less`. It lets me search with `/word`. To see the lines around an error, I use `grep -A 5 -B 5`.

In PLMS, our central server is a Linux VM on Azure. So this is the kind of work I do on such a server.

**If they ask more:** If the app runs as a service, I use `journalctl -u myapp -f`. And I can use `tail -n 100` to see just the last lines.

**⭐ Q33. How do you find which process is using port 8080 and stop it?**
I run `ss -tulnp | grep 8080`. The `netstat` command also works. It shows the process ID.

Then I run `kill <PID>`. That sends SIGTERM, so the app can shut down properly. It closes connections and runs its shutdown hooks.

If it doesn't stop, I use `kill -9 <PID>` as the last option. That kills it immediately, with no cleanup.

**If they ask more:** I check `ps -ef | grep java` first, to be sure I'm stopping the right process.

**Q34. How do you check disk space and memory on Linux?**
`df -h` shows how full each disk is. `du -sh *` shows which folders are big. `free -h` shows the RAM. And `top` shows live CPU and memory usage for each process.

**Q35. What does chmod 755 mean?**
Read is 4, write is 2 and execute is 1. The three digits are for the owner, the group and others. So 755 means the owner can read, write and execute. Everyone else can only read and execute.

**If they ask more:** 644 means the owner can read and write, and others can only read.
