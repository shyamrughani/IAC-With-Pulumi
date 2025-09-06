# Pulumi State Management Guide

## State Storage Locations

### Current Setup (Local)
```
~/.pulumi/
├── credentials.json          # Login credentials
├── stacks/
│   └── dev-environment/
│       └── dev.json         # Your stack state
└── workspaces/
    └── dev-environment-xxx/ # Workspace data
```

## Migration for Organization Handover

### Option 1: Export/Import State
```bash
# Export current state
pulumi stack export --file state-backup.json

# In new organization
pulumi stack import --file state-backup.json
```

### Option 2: Migrate to S3 Backend
```bash
# Create S3 bucket for state
aws s3 mb s3://your-org-pulumi-state

# Migrate existing stack
pulumi login s3://your-org-pulumi-state
pulumi stack select dev
# State automatically migrates
```

### Option 3: Pulumi Cloud Organization
```bash
# Create organization account
pulumi login
pulumi org set-default your-organization

# Transfer stack
pulumi stack export --file backup.json
pulumi stack init your-org/dev-environment/dev
pulumi stack import --file backup.json
```

## State File Contents
- **Resources**: All created AWS resources
- **Outputs**: Exported values (IPs, endpoints)
- **Configuration**: Stack settings
- **History**: Deployment history and diffs
- **Secrets**: Encrypted sensitive data

## Best Practices for Organizations

### 1. Use Remote Backend
```bash
# S3 backend with versioning
pulumi login s3://company-pulumi-state?region=us-east-1&versioning=true
```

### 2. State Encryption
```bash
# Set encryption key
export PULUMI_CONFIG_PASSPHRASE_FILE=/path/to/keyfile
```

### 3. Access Control
```bash
# S3 bucket policy for team access
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::ACCOUNT:role/PulumiRole"
      },
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::company-pulumi-state/*"
    }
  ]
}
```

## Commands for State Management

### View State
```bash
pulumi stack                    # Show current stack info
pulumi stack output            # Show outputs
pulumi stack history           # Show deployment history
```

### Backup State
```bash
pulumi stack export > backup.json
```

### Restore State
```bash
pulumi stack import < backup.json
```

### State Inspection
```bash
pulumi stack graph            # Show resource dependencies
pulumi state delete <resource> # Remove resource from state
```

## Comparison with Terraform

| Feature | Terraform | Pulumi |
|---------|-----------|---------|
| State Storage | `.tfstate` file | JSON in backend |
| Remote Backends | S3, Azure, GCS | S3, Azure, GCS, Pulumi Cloud |
| State Locking | Yes | Yes |
| Encryption | Yes | Yes |
| History | Limited | Full deployment history |
| Collaboration | Via remote backend | Built-in with Pulumi Cloud |

## Migration Checklist

- [ ] Choose backend (S3/Azure/GCS/Pulumi Cloud)
- [ ] Set up access permissions
- [ ] Export current state
- [ ] Configure new backend
- [ ] Import state to new backend
- [ ] Test deployment
- [ ] Update team documentation
- [ ] Set up CI/CD with new backend