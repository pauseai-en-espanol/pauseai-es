# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
# Builds every presentation, in every language it has, and the landing into a single nginx image.
#
# Build context: the repository's root (packages/landing's "docker:build"). Dockerfile.dockerignore, next to this
# file, replaces the root's .dockerignore for this image: the workspace's manifests and the presentations' app.
#
# Every directory under presentations/ with a package.json is a presentation, served at /presentaciones/<slug>/, and
# each of its other languages at /presentaciones/<slug>/<lang>/ (the addon's build-deck.mjs). The landing
# (packages/landing) is served at /presentaciones/, and in each other language at /presentaciones/<lang>/. Override
# the prefix with --build-arg BASE_PREFIX=/other-prefix/.
ARG NODE_IMAGE=node:26.15.1-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33
ARG PNPM_VERSION=12.14.0
ARG TURBO_VERSION=2.11.9

# ------ pnpm: shared by the stages below (npm/npx refuse the repo's pnpm-only devEngines) ------
# The build's output is static files, so it runs on the builder's own platform, never under emulation.
FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS pnpm
ARG PNPM_VERSION
ENV CI=true HUSKY=0 TURBO_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@${PNPM_VERSION}

# ------ prune: the landing, the Slidev addon and every presentation, with what they depend on ------
FROM pnpm AS prune
ARG TURBO_VERSION
WORKDIR /repo
COPY . .
RUN names=$(for f in apps/presentaciones/presentations/*/package.json; do node -p "require('./$f').name"; done) \
 && pnpm dlx turbo@${TURBO_VERSION} prune @pauseai-es/landing slidev-addon-pauseai $names --docker

# ------ build ------
FROM pnpm AS build
WORKDIR /repo
# Draws the pictures that shared links show (packages/landing/share.js); the typefaces, for what a slide has none for.
RUN apk add --no-cache chromium font-liberation font-noto-emoji
ENV CHROME=/usr/bin/chromium-browser
COPY --from=prune /repo/out/json/ ./
RUN PACKAGED=true pnpm install --frozen-lockfile
COPY --from=prune /repo/out/full/ ./

ARG BASE_PREFIX=/presentaciones/
WORKDIR /repo/apps/presentaciones

# Each presentation with its absolute base path, so internal asset URLs resolve.
RUN for dir in presentations/*/; do \
      name=$(basename "$dir"); \
      if [ ! -f "$dir/package.json" ]; then continue; fi; \
      echo "=== Building $name ===" && \
      (cd "$dir" && BASE="${BASE_PREFIX}${name}/" pnpm build) || exit 1; \
    done

# The landing, in every language (reads each presentation.json, emits static HTML/CSS and the logos).
RUN echo "=== Building the landing ===" && (cd packages/landing && node build.js)

# The outputs, under BASE_PREFIX, so the container's files match the public addresses: the presentations first (into
# their folders), then the landing at the prefix's root. Everything world-readable: some assets come in with 600
# permissions, and the nginx worker (not root) would answer 404 for them.
RUN mkdir -p "/output${BASE_PREFIX}" && \
    for dir in presentations/*/; do \
      name=$(basename "$dir"); \
      if [ -d "$dir/dist" ]; then cp -r "$dir/dist" "/output${BASE_PREFIX}$name"; fi; \
    done && \
    cp -r packages/landing/dist/. "/output${BASE_PREFIX}"

# What a link to them shows when it's shared, from all of it as it's served. Without internet, so that what this draws
# never depends on where it runs.
RUN --network=none echo "=== Drawing the shared links' pictures ===" && \
    (cd packages/landing && node share.js /output --prefix "${BASE_PREFIX}") && \
    chmod -R a+rX /output

# ------ serve ------
FROM nginx:alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8

COPY --from=build /output /usr/share/nginx/html

EXPOSE 80
