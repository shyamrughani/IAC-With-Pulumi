#!/bin/bash

echo "Setting up Pulumi AWS Dev Environment..."

# Install dependencies
npm install

# Initialize Pulumi stack
pulumi login --local
export PULUMI_CONFIG_PASSPHRASE=dev123
pulumi stack init dev

# Set AWS region
pulumi config set aws:region us-east-1

echo "Setup complete! Run 'pulumi up' to deploy your infrastructure."