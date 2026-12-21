#!/usr/bin/env bash
# Builds the site's AWS setup from AWS CloudShell.
#   bash setup.sh dns    step 1: create the DNS zone and print its nameservers
#   bash setup.sh site   step 2: build everything else (after Porkbun is updated)
set -euo pipefail

STEP="${1:-}"
[[ "$STEP" == dns || "$STEP" == site ]] || { echo "Usage: bash setup.sh dns   or   bash setup.sh site"; exit 1; }

REPO="${GITHUB_REPO:-christopherpink1/christopherpink.com}"
DOMAIN="christopherpink.com"
export AWS_PAGER="" TF_DATA_DIR=/tmp/christopherpink-terraform TF_IN_AUTOMATION=1
cd "$(dirname "$0")/infra"

ARN=$(aws sts get-caller-identity --query Arn --output text)
if [[ "$ARN" == *:root ]]; then
  echo "You're signed in as root. Sign in with your admin login instead, then run this again."
  exit 1
fi
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)

if ! command -v terraform >/dev/null; then
  echo "Installing Terraform..."
  sudo dnf install -y -q dnf-plugins-core
  sudo dnf config-manager --add-repo https://rpm.releases.hashicorp.com/AmazonLinux/hashicorp.repo
  sudo dnf install -y -q terraform
fi

# A private, versioned bucket for Terraform's own records.
STATE_BUCKET="christopherpink-tfstate-$ACCOUNT"
if ! aws s3api head-bucket --bucket "$STATE_BUCKET" 2>/dev/null; then
  echo "Creating the Terraform state bucket..."
  aws s3api create-bucket --bucket "$STATE_BUCKET" --region us-east-1 >/dev/null
fi
aws s3api put-public-access-block --bucket "$STATE_BUCKET" --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws s3api put-bucket-versioning --bucket "$STATE_BUCKET" --versioning-configuration Status=Enabled

if [[ ! -f terraform.tfvars ]]; then
  INFO=$(curl -fsS "https://api.github.com/repos/$REPO") || { echo "Can't find github.com/$REPO. Is it created and public?"; exit 1; }
  read -r -p "Email address for budget alerts: " EMAIL
  cat > terraform.tfvars <<EOF
github_repo     = "$(jq -r .full_name <<<"$INFO")"
github_owner_id = $(jq -r .owner.id <<<"$INFO")
github_repo_id  = $(jq -r .id <<<"$INFO")
alert_email     = "$EMAIL"
EOF
fi

terraform init -input=false -reconfigure -backend-config="bucket=$STATE_BUCKET" >/dev/null

if [[ "$STEP" == dns ]]; then
  terraform apply -target=aws_route53_zone.site
  echo
  echo "Enter these four nameservers at Porkbun:"
  terraform output -json nameservers | jq -r '.[]'
else
  WANT=$(terraform output -json nameservers | jq -r '.[]' | sort)
  HAVE=$(curl -fsS "https://dns.google/resolve?name=$DOMAIN&type=NS" | jq -r '.Answer[]?.data' | sed 's/\.$//' | sort)
  if [[ "$WANT" != "$HAVE" ]]; then
    echo "Porkbun's nameserver change hasn't reached the internet yet. Try again in 30 minutes."
    exit 1
  fi
  terraform apply
  echo
  echo "Add these three as GitHub repository secrets:"
  for NAME in AWS_ROLE_ARN SITE_BUCKET DISTRIBUTION_ID; do echo "  $NAME = $(terraform output -raw "$NAME")"; done
fi
