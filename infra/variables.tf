variable "domain" {
  description = "The website's domain name."
  type        = string
  default     = "christopherpink.com"
}

variable "github_repo" {
  description = "The only GitHub repo allowed to deploy, as owner/name."
  type        = string
}

variable "github_owner_id" {
  description = "GitHub's permanent ID for the repo owner."
  type        = number
}

variable "github_repo_id" {
  description = "GitHub's permanent ID for the repo."
  type        = number
}

variable "alert_email" {
  description = "Where budget alerts are sent. Kept out of the repo."
  type        = string
  sensitive   = true
}

variable "monthly_budget_usd" {
  description = "Send an alert when monthly spending approaches this amount."
  type        = number
  default     = 5
}

variable "google_verification" {
  description = "Google Search Console code, starting with google-site-verification="
  type        = string
  default     = ""
}
