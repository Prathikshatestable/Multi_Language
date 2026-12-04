# Synthetic Terraform — public unencrypted bucket (fixture only).

terraform {
  required_version = ">= 1.5.0"
}

resource "aws_s3_bucket" "fixture_public" {
  bucket = "psc-fixture-public-bucket-example"
  acl    = "public-read"
}

resource "aws_s3_bucket_public_access_block" "fixture_public" {
  bucket                  = aws_s3_bucket.fixture_public.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}