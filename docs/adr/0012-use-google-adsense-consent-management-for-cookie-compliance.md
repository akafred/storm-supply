# 12. Use Google AdSense Consent Management for Cookie Compliance

**Status:** Proposed

## Context

ADR-0010 identified cookie consent as a **legal prerequisite** for AdSense deployment. Without proper consent management:
- **GDPR violations** (EU/EEA/UK) - fines up to 4% global revenue or €20M
- **CCPA violations** (California) - recent $350K fine for broken cookie banner
- **Google AdSense contract breach** - requires "commercially reasonable efforts" for consent
- **Google Consent Mode v2 mandatory** since January 16, 2024 for EEA/UK users

Without certified CMP, AdSense stops showing ads to European users (direct revenue impact).

### Legal Requirements Summary

**GDPR (EU/EEA/UK):**
- Explicit opt-in required BEFORE setting tracking cookies
- Must technically block cookies until consent given
- Cannot just show banner while setting cookies

**CCPA/CPRA (California):**
- Opt-out model (can set cookies initially)
- Must provide "Do Not Sell My Personal Information" mechanism
- Enforcement increasing in 2025

**Google Requirements:**
- Google Consent Mode v2 mandatory (since Jan 16, 2024)
- Must use Google-certified CMP for EEA/UK traffic
- Requires IAB TCF v2.2 integration

### Alternatives Considered

**Osano Cookie Consent (Open Source):**
- Fully free JavaScript library
- Basic consent banner
- Manual script blocking implementation
- No automatic Google Consent Mode v2 integration
- High implementation effort, no liability coverage

**Consentmanager:**
- Free up to 5,000 pageviews/month
- Google-certified CMP with IAB TCF v2.2
- Automated cookie scanning
- Automatically stops (doesn't bill) after limit
- EUR 59/month for paid tier (1M pageviews)

**Cookiebot:**
- Free for sites <50 subpages
- Google-certified, automated scanning
- EUR 12/month/domain for paid tier
- Popular, well-documented

**CookieYes:**
- Free tier available
- Google Consent Mode v2 support
- English-only on free tier (limits international sites)
- Trusted by 1.4M websites

**OneTrust:**
- Enterprise-focused CMP
- No free tier
- Expensive for small sites
- Overkill for our use case

**Complianz (WordPress only):**
- Free tier available
- Automatic Google Consent Mode v2 integration
- WordPress-specific (not applicable to Cloud Run apps)

**Google AdSense Built-in Consent Management:**
- Free, integrated directly into AdSense Auto Ads
- Google-certified (IAB TCF v2.1)
- Zero configuration effort
- **Limitation:** Only manages AdSense consent, not other tracking (analytics, etc.)

## Decision

We will use **Google AdSense's built-in Consent Management** for initial cookie compliance.

AdSense provides:
- **Free** - no additional cost
- **Pre-integrated** - already part of AdSense Auto Ads
- **Google-certified** - complies with Google Consent Mode requirements
- **IAB TCF v2.1 compliant** - meets industry standards
- **Zero implementation effort** - enabled in AdSense settings
- **Automatic updates** - Google maintains compliance with changing regulations

### Migration Path

As applications mature and require broader tracking:
1. **Start:** AdSense built-in consent (covers AdSense only)
2. **If adding GA4/other tracking:** Upgrade to **Consentmanager free tier** (5k pageviews)
3. **If exceeding free limits:** Pay for **Consentmanager** (EUR 59/month) or **Cookiebot** (EUR 12/month/domain)
4. **Enterprise needs:** Consider OneTrust (if legal team requires)

### Implementation

**Enable in AdSense:**
1. Log into AdSense account
2. Navigate to Privacy & messaging → GDPR
3. Enable consent management for EEA/UK traffic
4. Configure IAB TCF v2.1 settings

**Regional behavior:**
- EEA/UK users: See consent banner, ads blocked until consent
- California users: See CCPA opt-out notice
- Other regions: No banner (unless required by local law)

### Known Limitations

**AdSense consent ONLY covers AdSense:**
- Does NOT cover Google Analytics
- Does NOT cover other third-party tracking
- If adding GA4 or other analytics, must upgrade to full CMP

**Privacy Policy Required:**
- Must disclose AdSense tracking and data collection
- Must provide link to Google's privacy policy
- Must explain user rights (access, deletion, opt-out)

## Consequences

**Positive:**
- **Zero cost** - included with AdSense
- **Zero implementation effort** - one-click enable
- **Legal compliance** - meets GDPR/CCPA requirements for AdSense
- **Google-maintained** - automatic regulatory updates
- **Protects revenue** - keeps ads showing to EU users
- **Scales with usage** - no pageview limits

**Negative:**
- **AdSense-only** - doesn't cover GA4 or other tracking
- **Must upgrade if expanding tracking** - will need full CMP eventually
- **Privacy policy still required** - legal document needed
- **Limited customization** - banner design controlled by Google
- **Vendor lock-in** - tied to AdSense (but we're already using AdSense)

## Open Questions

- [ ] **Do we need a privacy policy generator?** (TermsFeed, iubenda, custom)
- [ ] **What's our privacy policy hosting strategy?** (static page, separate domain)
- [ ] **When do we upgrade to full CMP?** (if adding GA4, other tracking)
- [ ] **Should we use Consentmanager from day one** if we plan to add analytics soon?
- [ ] **What testing is required?** (verify consent blocking in EEA, CCPA opt-out in CA)
- [ ] **Do we need legal review of implementation?** (consult lawyer for first deployment)
- [ ] How do we handle apps that need analytics from launch? (start with full CMP instead)

## Related ADRs

- **ADR-0010** - Use Google AdSense for Initial Monetization (identified consent as blocking requirement)