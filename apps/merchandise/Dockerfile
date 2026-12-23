# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
# Builds the merch generator (packages/web) into a static nginx image, with its link-preview server
# (packages/preview), which charts/static runs as a second Deployment from this same image.
#
# Build context: the repository's root (packages/web's "docker:build"). Dockerfile.dockerignore, next to this file,
# replaces the root's .dockerignore for this image: the workspace's manifests, the merchandise's packages and the files
# its site reads. The site reads designs/, brand/, the portraits' finishes and the tee photos straight from the app's
# folder at build time, so the image always ships what is committed.
#
# The site is served from the root of its own subdomain.
ARG NODE_IMAGE=node:26.15.1-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33
ARG PNPM_VERSION=12.14.0
ARG TURBO_VERSION=2.11.9

# ------ pnpm: shared by the stages below (npm/npx refuse the repo's pnpm-only devEngines) ------
FROM ${NODE_IMAGE} AS pnpm
ARG PNPM_VERSION
ENV CI=true HUSKY=0 TURBO_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@${PNPM_VERSION}

# ------ prune: only the site, the preview server and the workspace packages they depend on ------
FROM pnpm AS prune
ARG TURBO_VERSION
WORKDIR /repo
COPY . .
RUN pnpm dlx turbo@${TURBO_VERSION} prune @pauseai-es/merch-web @pauseai-es/merch-preview --docker

# ------ build ------
FROM pnpm AS build
WORKDIR /repo
COPY --from=prune /repo/out/json/ ./
RUN PACKAGED=true pnpm install --frozen-lockfile
COPY --from=prune /repo/out/full/ ./

WORKDIR /repo/apps/merchandise
# Design sources, brand assets, the portraits' finishes and the six tee photos the site composes onto.
COPY apps/merchandise/designs ./designs
COPY apps/merchandise/brand ./brand
COPY apps/merchandise/illustrations/portraits ./illustrations/portraits
COPY apps/merchandise/mockups/ ./mockups/
# Front renders on the three tees: the link previews of the share pages (packages/web/scripts/share-pages.ts).
COPY apps/merchandise/renders ./renders

# Public address of the site, for absolute links in the social preview tags.
ARG VITE_SITE_URL=https://merchandise.pauseai.es
RUN cd packages/web && VITE_SITE_URL="${VITE_SITE_URL}" pnpm build

# Everything world-readable: the nginx worker runs as non-root.
RUN cp -r packages/web/dist /output && chmod -R a+rX /output

# The preview server: one bundled file, resvg's native module for this platform, and the app's files it draws from.
RUN pnpm --filter @pauseai-es/merch-preview build \
 && mkdir -p /preview/node_modules/@resvg /preview/repo/mockups \
 && cp packages/preview/dist/server.mjs /preview/ \
 && cp -rL /repo/node_modules/.pnpm/@resvg+resvg-js@*/node_modules/@resvg/resvg-js /preview/node_modules/@resvg/ \
 && for d in /repo/node_modules/.pnpm/@resvg+resvg-js-linux-*@*/node_modules/@resvg/*; do cp -rL "$d" /preview/node_modules/@resvg/; done \
 && tar -cf - designs/*/design.json designs/*/*.orange.front.svg designs/*/*.orange.front.short.svg \
      brand/logos brand/fonts/files \
      illustrations/portraits/*/lines.svg illustrations/portraits/*/halftone.svg illustrations/portraits/*/tone.svg \
    | tar -xf - -C /preview/repo \
 && cp mockups/tshirt-*-front.jpg /preview/repo/mockups/ \
 && chmod -R a+rX /preview

# ------ serve ------
FROM nginx:alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8

COPY --from=build /output /usr/share/nginx/html

# The preview server's runtime: the build stage's Node, and the shared
# libraries it links (x86-64 builds need libatomic too, arm64 ones don't).
RUN apk add --no-cache libstdc++ libatomic
COPY --from=build /usr/local/bin/node /usr/local/bin/node
COPY --from=build /preview /preview
ENV REPO_ROOT=/preview/repo STATIC_ROOT=/usr/share/nginx/html

EXPOSE 80
