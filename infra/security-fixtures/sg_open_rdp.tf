# Synthetic Terraform — insecure RDP security group (fixture only).

terraform {
  required_version = ">= 1.5.0"
}

resource "aws_security_group" "fixture_open_rdp" {
  name        = "fixture-open-rdp"
  description = "Deliberately open RDP (fixture only)"

  ingress {
    from_port   = 3389
    to_port     = 3389
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}