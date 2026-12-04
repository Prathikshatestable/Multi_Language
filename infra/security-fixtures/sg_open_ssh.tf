# Synthetic Terraform — insecure security group for scanner validation only.

terraform {
  required_version = ">= 1.5.0"
}

resource "aws_security_group" "fixture_open_ssh" {
  name        = "fixture-open-ssh"
  description = "Deliberately open SSH (fixture only)"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}