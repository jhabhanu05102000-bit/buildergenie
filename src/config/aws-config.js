import { RDSDataService } from '@aws-sdk/client-rds-data';
import { S3Client } from '@aws-sdk/client-s3';
import { SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

// AWS Configuration
const AWS_CONFIG = {
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
};

// RDS Data Service Client (for Aurora Serverless)
export const rdsClient = new RDSDataService(AWS_CONFIG);

// S3 Client
export const s3Client = new S3Client(AWS_CONFIG);

// Secrets Manager Client
export const secretsClient = new SecretsManagerClient(AWS_CONFIG);

// RDS Configuration
export const RDS_CONFIG = {
  resourceArn: process.env.AWS_RDS_CLUSTER_ARN,
  secretArn: process.env.AWS_RDS_SECRET_ARN,
  database: process.env.AWS_RDS_DATABASE_NAME || 'tacoapp',
};

// S3 Configuration
export const S3_CONFIG = {
  bucket: process.env.AWS_S3_BUCKET_NAME,
  region: process.env.AWS_REGION || 'us-east-1',
}; 