# 8. Use Pulumi for Infrastructure as Code

**Status:** Proposed

## Context

We need to manage cloud infrastructure (Google Cloud Run, Secret Manager, Turso databases) as code to ensure:
- Reproducible deployments
- Version-controlled infrastructure changes
- Consistency across environments
- Reduced manual configuration errors

### Alternatives Considered

**Terraform (2014):**
- Mature ecosystem with 3000+ providers
- Massive community and enterprise adoption
- HCL DSL (domain-specific language)
- State management via external state files
- Fragile state handling (corruption/lock issues)
- No real testing story ("plan" isn't testing)
- Industry standard, most DevOps engineers know it

**Pulumi (2018):**
- Real programming languages (TypeScript, Python, Go, etc.)
- Better testing capabilities (use standard test frameworks)
- Still uses state files (but better state management)
- Smaller community than Terraform
- Modern alternative gaining traction
- True abstraction via programming constructs

**AWS CDK (2019):**
- TypeScript/Python to CloudFormation
- AWS-only (not suitable for multi-cloud)
- Actually good for AWS-exclusive projects

**CDKTF (2020):**
- Terraform's attempt to copy Pulumi
- Use TypeScript/Python to generate Terraform
- "Worst of both worlds" - adds abstraction over Terraform
- Still inherits Terraform's limitations

**SST (2021):**
- TypeScript-first, designed for serverless
- Live Lambda debugging
- Limited to serverless architectures

**Winglang (2022):**
- Cloud-portable language
- Compiles to Terraform/CloudFormation
- Academic experiment, not production-ready

## Decision

We will use **Pulumi** for infrastructure as code.

Pulumi provides:
- **Real programming languages** - TypeScript/Python instead of DSL
- **Better abstraction** - functions, classes, modules, packages
- **Proper testing** - use standard test frameworks (Jest, pytest, etc.)
- **Type safety** - IDE autocomplete and compile-time checking
- **Proven provider support** - Google Cloud and Turso providers exist
- **Modern developer experience** - designed for cloud-native workflows

### Rationale for Pulumi Over Terraform

While Terraform is the industry standard:
- **This is a greenfield project** - no existing Terraform to migrate
- **Real language benefits** - loops, conditionals, functions without DSL hacks
- **Better testing story** - critical for infrastructure reliability
- **Team preference** - stronger TypeScript skills than HCL
- **Lower long-term maintenance** - programming constructs vs. DSL workarounds

We acknowledge Terraform has larger community and more team familiarity industry-wide, but Pulumi's benefits outweigh this for our use case.

### Why Not CDKTF?

CDKTF claims to give "Pulumi benefits" while using Terraform:
- Still generates HCL under the hood
- Inherits Terraform state management issues
- Adds abstraction layer over already complex tool
- "Worst of both worlds" approach

## Consequences

**Positive:**
- Infrastructure written in real programming languages
- Standard testing frameworks can test infrastructure code
- Type safety catches errors at compile time
- Better abstraction and code reuse (functions, classes, packages)
- Modern developer experience with good IDE support
- State management more robust than Terraform

**Negative:**
- **Smaller community** than Terraform (fewer Stack Overflow answers)
- **Less industry adoption** - fewer engineers know Pulumi
- **Still uses state files** - not eliminating state complexity entirely
- **Provider maturity varies** - some providers less mature than Terraform equivalents
- **Higher switching cost** if we need to migrate to Terraform later

## Open Questions

- [ ] Where will we store Pulumi state? (Pulumi Cloud vs. self-managed backend)
- [ ] Which language should we use? (TypeScript vs. Python)
- [ ] What's our testing strategy? (unit tests for infrastructure code)
- [ ] What CI/CD pipeline will run Pulumi? (GitHub Actions, Cloud Build)
- [ ] Should we create reusable component resources for common patterns?
- [ ] How do we handle secrets? (Pulumi ESC, Google Secret Manager, or both)
- [ ] What's our stack organization strategy? (stack per environment, stack per app)
- [ ] Do we need to document Pulumi patterns for team onboarding?