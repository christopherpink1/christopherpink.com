terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  # State lives in a private, versioned S3 bucket. setup.sh creates it and
  # passes the name in, so no account details are stored in this public repo.
  backend "s3" {
    key          = "christopherpink.com/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

# CloudFront only accepts certificates from us-east-1, so everything lives there.
provider "aws" {
  region = "us-east-1"

  default_tags {
    tags = {
      Project   = "christopherpink.com"
      ManagedBy = "terraform"
    }
  }
}
