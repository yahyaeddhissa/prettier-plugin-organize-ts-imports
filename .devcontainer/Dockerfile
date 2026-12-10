FROM mcr.microsoft.com/devcontainers/base:alpine3.23

RUN apk add --no-cache bash curl git libgcc libstdc++

SHELL ["/bin/bash", "-o", "pipefail", "-c"]

USER vscode
ENV NVM_DIR=/home/vscode/.nvm
ARG NVM_VERSION=v0.41.0
ARG NODE_VERSION=26.15.0
ARG NPM_VERSION=12.2.3

RUN mkdir -p "$NVM_DIR" && curl -fsSL "https://raw.githubusercontent.com/nvm-sh/nvm/${NVM_VERSION}/nvm.sh" --output "$NVM_DIR/nvm.sh" \
    && source "$NVM_DIR/nvm.sh" \
    && nvm install "$NODE_VERSION" \
    && nvm alias default "$NODE_VERSION" \
    && npm install -g "npm@${NPM_VERSION}" \
    && ln -s "$NVM_DIR/versions/node/v${NODE_VERSION}" "$NVM_DIR/current"

RUN echo "export NVM_DIR=/home/vscode/.nvm" | tee -a /home/vscode/.bashrc
RUN echo ". /home/vscode/.nvm/nvm.sh" | tee -a /home/vscode/.bashrc
ENV PATH=/home/vscode/.nvm/current/bin:$PATH
