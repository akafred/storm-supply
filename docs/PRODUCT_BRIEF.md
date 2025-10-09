# Product Brief: Storm Supply

## Problem
Running Event Storming workshops (Alberto Brandolini's collaborative modeling technique) requires specific materials that are difficult to procure efficiently:

**The Challenge:**
- **Strict Color Grammar**: Event Storming uses specific colors with semantic meaning (orange for domain events, blue for commands, yellow for actors/aggregates, pink for hotspots, etc.). Using wrong colors breaks the visual language.
- **Quality Matters**: Super Sticky Post-its are strongly preferred (regular adhesive fails on walls). Specific sizes needed (typically 3x3" and 4x6" or 3x5").
- **European Supply Gap**: The exact color combinations in required sizes are harder to find in Europe vs. USA. Limited local supplier options.
- **Multi-Supplier Complexity**: No single supplier stocks everything needed. Must compare across multiple vendors for sticky notes, markers, flip charts, masking tape, roll paper.
- **Wasteful Bundling**: Vendors package colors differently (e.g., multi-packs with colors you don't need), leading to expensive leftovers with minimal residual value.
- **Session Type Variations**: Different workshop formats (Big Picture Event Storming, Process Modeling, Design Level) require different color sets and quantities.
- **Cost Optimization**: Must balance price, shipping costs, delivery time, and availability. Sometimes substituting a "close enough" color is acceptable if it doesn't collide with other grammar colors in use.

## Users
**Primary User**: Event Storming facilitators who organize physical workshops
- Running workshops soon, need timely procurement
- Working with budgets, need cost control
- Already own some supplies, want to avoid over-purchasing
- Must respect Event Storming color semantics
- May need to choose between domestic (fast, limited selection) vs international (slow, better selection) suppliers

**Secondary Users (Future)**: Broader facilitator community, training organizations

## Solution
A **procurement optimization tool** that helps facilitators:

1. **Input Requirements**
   - Specify workshop type or manually define needed colors/quantities
   - Declare existing inventory to avoid redundancy

2. **Product Catalog**
   - Database of sticky note products (colors, sizes, adhesive types) from major brands (3M Post-it, etc.)
   - Track prices across suppliers (web scraping where possible, manual entry as fallback)
   - Include shipping costs and delivery time estimates

3. **Intelligent Optimization**
   - Suggest optimal purchase combinations across suppliers
   - Handle color substitutions while preventing grammar conflicts (e.g., don't substitute orange event with red if red is used for hotspots)
   - Allow user to set constraints: max budget, delivery deadline, required vs. optional colors, Super Sticky vs. alternatives
   - Account for wasteful multi-packs vs. single colors

4. **Actionable Output**
   - Shopping list: what to buy from which supplier
   - Cost breakdown (items + shipping)
   - Delivery timeline
   - Color substitution explanations

## Success Metrics
- **Core Value**: Input workshop needs + existing inventory → get optimized shopping list in <30 minutes
- **Immediate Need**: Can answer "Can I source this workshop's supplies in time domestically, or do I need to order from abroad?"
- Cost transparency and control
- Minimize excess inventory from forced multi-pack purchases
- Confidence that color grammar is preserved

## Constraints
- **Technical Simplicity**: Start lean - prefer JSON file storage over full database initially
- **Mixed Technology Stack**: May use different languages for different components (e.g., Python for web scraping, TypeScript for UI)
- **Incremental Value Delivery**: Get useful output early, iterate based on real usage
- **Immediate Need**: Upcoming workshop means we need at least basic sourcing answers soon
- **Data Availability**: Some supplier prices may not be scrapable - must support manual entry
- **Pricing Complexity**: Business accounts vs. retail pricing differs; support price overrides in future

---

## User Stories
- As a facilitator, I want to input my workshop supply needs so that I get an optimized purchasing plan
- As a facilitator, I want to specify what supplies I already have so that I don't over-purchase
- As a facilitator, I want to see if required colors are available domestically so that I can meet delivery deadlines
- As a facilitator, I want to allow color substitutions so that I can reduce costs while avoiding Event Storming grammar conflicts
- As a facilitator, I want to see total costs including shipping so that I can stay within budget
- As a facilitator, I want to compare domestic vs. international supplier options so that I can decide on price vs. delivery tradeoffs

## Out of Scope (V1)
- Automatic order placement (future version)
- Complete price scraping automation for all suppliers
- Residual value calculation for excess inventory
- Business vs. retail pricing differentiation
- Multi-user/team inventory management
- Inventory tracking over time (what you used in past workshops)

## Open Questions
- How to model Event Storming color grammar rules for substitution validation?
- What's the minimum viable product catalog to provide useful optimization?
- Should we start with Norway-specific suppliers or aim for broader European coverage?
- What's the right balance between scraping automation vs. manual price entry?
- What persistence strategy gives best simplicity-to-value ratio for V1?
- How to handle multi-pack waste in optimization (minimize count? cost? flag as issue?)
