const pulumi = require("@pulumi/pulumi");
const aws = require("@pulumi/aws");

// Create VPC
const vpc = new aws.ec2.Vpc("dev-vpc", {
    cidrBlock: "10.0.0.0/16",
    enableDnsHostnames: true,
    enableDnsSupport: true,
    tags: { Name: "Dev-VPC" }
});

// Create Internet Gateway
const igw = new aws.ec2.InternetGateway("dev-igw", {
    vpcId: vpc.id,
    tags: { Name: "Dev-IGW" }
});

// Create Public Subnets
const publicSubnet1 = new aws.ec2.Subnet("public-subnet-1", {
    vpcId: vpc.id,
    cidrBlock: "10.0.1.0/24",
    availabilityZone: "us-east-1a",
    mapPublicIpOnLaunch: true,
    tags: { Name: "Public-Subnet-1" }
});

const publicSubnet2 = new aws.ec2.Subnet("public-subnet-2", {
    vpcId: vpc.id,
    cidrBlock: "10.0.2.0/24",
    availabilityZone: "us-east-1b",
    mapPublicIpOnLaunch: true,
    tags: { Name: "Public-Subnet-2" }
});

// Create Private Subnets
const privateSubnet1 = new aws.ec2.Subnet("private-subnet-1", {
    vpcId: vpc.id,
    cidrBlock: "10.0.3.0/24",
    availabilityZone: "us-east-1a",
    tags: { Name: "Private-Subnet-1" }
});

const privateSubnet2 = new aws.ec2.Subnet("private-subnet-2", {
    vpcId: vpc.id,
    cidrBlock: "10.0.4.0/24",
    availabilityZone: "us-east-1b",
    tags: { Name: "Private-Subnet-2" }
});

// Create NAT Gateway
const natEip = new aws.ec2.Eip("nat-eip", {
    domain: "vpc",
    tags: { Name: "NAT-EIP" }
});

const natGateway = new aws.ec2.NatGateway("nat-gateway", {
    allocationId: natEip.id,
    subnetId: publicSubnet1.id,
    tags: { Name: "NAT-Gateway" }
});

// Create Route Table for Public Subnets
const publicRouteTable = new aws.ec2.RouteTable("public-rt", {
    vpcId: vpc.id,
    tags: { Name: "Public-Route-Table" }
});

// Create Route to Internet Gateway
const publicRoute = new aws.ec2.Route("public-route", {
    routeTableId: publicRouteTable.id,
    destinationCidrBlock: "0.0.0.0/0",
    gatewayId: igw.id
});

// Associate Public Subnets with Route Table
const publicRtAssoc1 = new aws.ec2.RouteTableAssociation("public-rt-assoc-1", {
    subnetId: publicSubnet1.id,
    routeTableId: publicRouteTable.id
});

const publicRtAssoc2 = new aws.ec2.RouteTableAssociation("public-rt-assoc-2", {
    subnetId: publicSubnet2.id,
    routeTableId: publicRouteTable.id
});

// Create Route Table for Private Subnets
const privateRouteTable = new aws.ec2.RouteTable("private-rt", {
    vpcId: vpc.id,
    tags: { Name: "Private-Route-Table" }
});

// Create Route to NAT Gateway
const privateRoute = new aws.ec2.Route("private-route", {
    routeTableId: privateRouteTable.id,
    destinationCidrBlock: "0.0.0.0/0",
    natGatewayId: natGateway.id
});

// Associate Private Subnets with Route Table
const privateRtAssoc1 = new aws.ec2.RouteTableAssociation("private-rt-assoc-1", {
    subnetId: privateSubnet1.id,
    routeTableId: privateRouteTable.id
});

const privateRtAssoc2 = new aws.ec2.RouteTableAssociation("private-rt-assoc-2", {
    subnetId: privateSubnet2.id,
    routeTableId: privateRouteTable.id
});

// Security Group for Bastion Host
const bastionSg = new aws.ec2.SecurityGroup("bastion-sg", {
    vpcId: vpc.id,
    description: "Security group for bastion host",
    ingress: [
        { protocol: "tcp", fromPort: 22, toPort: 22, cidrBlocks: ["0.0.0.0/0"] }
    ],
    egress: [{ protocol: "-1", fromPort: 0, toPort: 0, cidrBlocks: ["0.0.0.0/0"] }],
    tags: { Name: "Bastion-Security-Group" }
});

// Security Group for Private EC2
const privateSg = new aws.ec2.SecurityGroup("private-sg", {
    vpcId: vpc.id,
    description: "Security group for private EC2",
    ingress: [
        { protocol: "tcp", fromPort: 22, toPort: 22, securityGroups: [bastionSg.id] },
        { protocol: "tcp", fromPort: 80, toPort: 80, cidrBlocks: ["10.0.0.0/16"] },
        { protocol: "tcp", fromPort: 3000, toPort: 3000, cidrBlocks: ["10.0.0.0/16"] }
    ],
    egress: [{ protocol: "-1", fromPort: 0, toPort: 0, cidrBlocks: ["0.0.0.0/0"] }],
    tags: { Name: "Private-Security-Group" }
});

// Security Group for RDS
const dbSg = new aws.ec2.SecurityGroup("db-sg", {
    vpcId: vpc.id,
    description: "Security group for RDS MySQL",
    ingress: [
        { protocol: "tcp", fromPort: 3306, toPort: 3306, securityGroups: [privateSg.id] }
    ],
    tags: { Name: "DB-Security-Group" }
});

// Bastion Host (Public EC2)
const bastionHost = new aws.ec2.Instance("bastion-host", {
    instanceType: "t3.micro",
    ami: "ami-0c02fb55956c7d316", // Amazon Linux 2023
    subnetId: publicSubnet1.id,
    vpcSecurityGroupIds: [bastionSg.id],
    tags: { Name: "Bastion-Host" }
});

// Private EC2 Instance
const privateInstance = new aws.ec2.Instance("private-server", {
    instanceType: "t3.micro",
    ami: "ami-0c02fb55956c7d316", // Amazon Linux 2023
    subnetId: privateSubnet1.id,
    vpcSecurityGroupIds: [privateSg.id],
    tags: { Name: "Private-Server" }
});

// RDS Subnet Group
const dbSubnetGroup = new aws.rds.SubnetGroup("db-subnet-group", {
    subnetIds: [privateSubnet1.id, privateSubnet2.id],
    tags: { Name: "DB-Subnet-Group" }
});

// RDS MySQL Instance
const rdsInstance = new aws.rds.Instance("mysql-db", {
    engine: "mysql",
    engineVersion: "8.0",
    instanceClass: "db.t3.micro",
    allocatedStorage: 20,
    dbName: "devdb",
    username: "admin",
    password: "password123",
    vpcSecurityGroupIds: [dbSg.id],
    dbSubnetGroupName: dbSubnetGroup.name,
    skipFinalSnapshot: true,
    tags: { Name: "MySQL-Dev-DB" }
});

// S3 Bucket
const s3Bucket = new aws.s3.Bucket("dev-storage-bucket", {
    tags: { Name: "Dev-Storage" }
});

// Exports
exports.vpcId = vpc.id;
exports.bastionHostPublicIp = bastionHost.publicIp;
exports.privateInstancePrivateIp = privateInstance.privateIp;
exports.natGatewayId = natGateway.id;
exports.rdsEndpoint = rdsInstance.endpoint;
exports.s3BucketName = s3Bucket.id;
