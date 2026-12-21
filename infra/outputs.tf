output "nameservers" {
  description = "Enter these four at Porkbun."
  value       = aws_route53_zone.site.name_servers
}

output "AWS_ROLE_ARN" {
  description = "GitHub secret: the role GitHub uses to deploy."
  value       = aws_iam_role.deploy.arn
}

output "SITE_BUCKET" {
  description = "GitHub secret: where the site files go."
  value       = aws_s3_bucket.site.id
}

output "DISTRIBUTION_ID" {
  description = "GitHub secret: the CloudFront distribution to refresh."
  value       = aws_cloudfront_distribution.site.id
}
