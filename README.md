# AWS Infrastructure with Pulumi - Dev Environment

This project sets up a complete AWS development environment using Pulumi Infrastructure as Code (IaC).

## 🏗️ Infrastructure Components

- **Custom VPC** (10.0.0.0/16) - Isolated network environment
- **Bastion Host** (t3.micro) - Public EC2 for secure SSH access
- **Private EC2 Instance** (t3.micro) - Application server in private subnet
- **NAT Gateway** - Internet access for private instances
- **RDS MySQL Database** (db.t3.micro) - MySQL 8.0 in private subnets
- **S3 Bucket** - Storage bucket
- **Security Groups** - Layered security controls

## 📋 Prerequisites

### 1. Install Node.js 18+
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2. Install Pulumi
```bash
curl -fsSL https://get.pulumi.com | sh
echo 'export PATH=$PATH:$HOME/.pulumi/bin' >> ~/.bashrc
source ~/.bashrc
```

### 3. Configure AWS Credentials
Choose one option:

**Option A: AWS CLI**
```bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Default region: us-east-1
# Default output format: json
```

**Option B: Environment Variables**
```bash
export AWS_ACCESS_KEY_ID=your-access-key
export AWS_SECRET_ACCESS_KEY=your-secret-key
export AWS_DEFAULT_REGION=us-east-1
```

## 🚀 Quick Start

### 1. Clone and Setup
```bash
cd IAC-With-Pulumi
chmod +x setup.sh
./setup.sh
```

### 2. Deploy Infrastructure
```bash
export PULUMI_CONFIG_PASSPHRASE=dev123
pulumi up
```

### 3. View Outputs
After deployment, you'll see:
- VPC ID
- Bastion Host Public IP
- Private Instance Private IP
- NAT Gateway ID
- RDS Database Endpoint
- S3 Bucket Name

## 🔧 Configuration Details

### Network Architecture
- **Public Subnets** (10.0.1.0/24, 10.0.2.0/24) - For bastion host and NAT gateway
- **Private Subnets** (10.0.3.0/24, 10.0.4.0/24) - For private EC2 and RDS
- **Internet Gateway** - Public internet access
- **NAT Gateway** - Outbound internet for private instances

### Security Groups
- **Bastion Security Group**: SSH (22) from anywhere
- **Private Security Group**: SSH (22) from bastion only, HTTP/Node.js from VPC
- **Database Security Group**: MySQL (3306) from private EC2 only

### Database Configuration
- **Engine**: MySQL 8.0
- **Username**: admin
- **Password**: password123
- **Database Name**: devdb

### EC2 Configuration
- **Bastion Host**: Public subnet, SSH access from internet
- **Private Instance**: Private subnet, SSH via bastion only
- **AMI**: Amazon Linux 2023
- **Instance Type**: t3.micro

### Access Pattern
```
Internet → Bastion Host → Private EC2 → RDS Database
Private EC2 → NAT Gateway → Internet (for updates)
```

## 📁 Project Structure
```
IAC-With-Pulumi/
├── index.js          # Main infrastructure code
├── package.json      # Dependencies
├── Pulumi.yaml       # Project configuration
├── setup.sh          # Setup script
├── .gitignore        # Git ignore rules
└── README.md         # This file
```

## 🛠️ Management Commands

### View Stack Info
```bash
pulumi stack
```

### Update Infrastructure
```bash
pulumi up
```

### Destroy Infrastructure
```bash
pulumi destroy
```

### View Outputs
```bash
pulumi stack output
```

## 🔒 Security Notes

- RDS database is not publicly accessible
- Database only accepts connections from web servers
- Default passwords should be changed in production
- Security groups follow least privilege principle

## 🐛 Troubleshooting

### Node.js Version Error
Ensure Node.js 18+ is installed:
```bash
node --version  # Should show v18.x.x or higher
```

### AWS Credentials Error
Verify AWS configuration:
```bash
aws sts get-caller-identity
```

### Pulumi Not Found
Add to PATH:
```bash
export PATH=$PATH:$HOME/.pulumi/bin
```

## 💰 Cost Estimation

**Monthly costs (approximate):**
- EC2 t3.micro (2 instances): ~$16
- NAT Gateway: ~$45
- RDS db.t3.micro: ~$15
- S3 storage: ~$1-5
- **Total**: ~$77-81/month

## 🔄 Next Steps

1. **Connect to Bastion Host:**
   ```bash
   ssh -i your-key.pem ec2-user@<bastion-public-ip>
   ```

2. **Connect to Private Instance via Bastion:**
   ```bash
   ssh -i your-key.pem -J ec2-user@<bastion-public-ip> ec2-user@<private-instance-ip>
   ```

3. Install your application on private server
4. Configure database connection
5. Set up load balancer (optional)
6. Implement CI/CD pipeline

## 📞 Support

For issues or questions:
1. Check AWS CloudFormation console for detailed errors
2. Review Pulumi logs: `pulumi logs`
3. Verify AWS permissions and quotas

### !! Happy Learning !!
### Shyam Rughani (Cloud Man)
 
