# ADR-0006: Event Storming Grammar Configuration Format

**Status:** Proposed
**Date:** 2025-10-09
**Context:** Implementing Event Storming grammar foundation (Roadmap: Now)

## Context

We need to define Event Storming grammar as a two-level structure:
1. **Semantic elements** (Domain Events, Commands, etc.) - the "what" in Event Storming
2. **Sticky types** (physical properties: color, size, stickiness) - the "how" to represent them

This separation allows:
- Defining a **canonical sticky type** for each semantic element
- Specifying **ordered alternatives** when the canonical type is unavailable
- Reusing sticky type definitions across multiple semantic elements

**Semantic Elements** (Event Storming concepts):
- Domain Events, Commands, Policies, Read Models, External Systems, Aggregates, Hotspots, Opportunities, etc.

**Sticky Types** (physical products):
- **Color** (orange, blue, yellow, pink, purple, red, green, lilac)
- **Size** (76×76mm, 76×127mm, etc.) - primary distinguishing factor

**Initial Scope Constraints:**
- **Super-sticky only** - standard stickiness deferred to later
- **Standard format only** - z-notes (accordion-style) deferred to later
- **Plain only** - ruled variants deferred to later
- Glue on same side (top edge for Event Storming)

This simplification reduces initial data model complexity while covering the most common Event Storming use case.

Different workshop types (Big Picture, Process Modeling, Design Level) use the same grammar but may emphasize different semantic elements.

**Common Sticky Note Sizes (Post-it reference):**
- 76×76mm (3×3in) - Classic square, most common for Event Storming
- 76×127mm (3×5in) - Rectangular, "index card size"
- 102×102mm (4×4in) - Large square
- 102×152mm (4×6in) - Large rectangular
- 35×48mm (1.5×2in) - Small/mini
- Other available sizes: 2×2in, 2.8×2.8in, 3.8×7.8in, 3.9×2.9in, 5×8in, 11×11in

**Post-it Product Varieties (for future SKU mapping):**
- **Colors**: Event Storming uses solid colors (orange, blue, red, pink, purple, yellow, green, lilac)
  - Post-it offers: Canary Yellow, Candy Apple Red, Positively Pink, Blue Paradise, etc.
  - Collections: Supernova Neons, Energy Boost, Playful Primaries, Wanderlust Pastels, etc.
- **Stickiness**: Super Sticky (2x adhesive), Extreme Notes, standard
- **Format**: Standard, Pop-Up Notes (Z-notes), Cube Notes
- **Surface**: Plain (most common), Ruled/lined
- **Specialty**: Recycled Notes, Greener Notes, Shaped Notes, Tabbed Notes
- **Packaging**: 1-36 pads/pack, 30-400 sheets/pad (typical: 100 sheets)

**Deferred to later iterations:**
- Z-Notes/Pop-Up Notes (accordion-style pop-up format)
- Standard stickiness variants
- Ruled/lined variants
- Color collections and specialty variants
- Packaging variations and multi-packs

**Open questions:**
- Size notation: Use metric (mm) as primary? Most Event Storming practitioners are international.
- Should we support both metric and imperial representations?

Requirements:
- Define sticky types with color and size (v1 scope)
- Associate semantic meanings with sticky types
- Specify substitution rules (substitution model to be explored during implementation)
- Human-readable and editable (developer-focused)
- Machine-parseable for application logic
- Version-controllable
- Build-time configuration (no runtime reloading needed initially)

**Future Extensions** (not in initial scope):
- Stickiness variants (super-sticky vs. regular)
- Format variants (standard vs. z-notes)
- Surface variants (plain vs. ruled/lined)
- **Product/SKU mapping**: Associate sticky types with actual purchasable products (SKUs)
  - One sticky type may map to multiple SKUs from different suppliers
  - One SKU may contain multiple sticky types (multi-packs)
  - SKU data includes: supplier, product code, quantity, price, availability
  - This becomes the bridge between grammar and actual supply purchasing
- These can be added as additional properties on sticky types when needed

## Options Considered

### 1. YAML

```yaml
stickyTypes:
  - id: orange-76x76-ss
    color: orange
    size: 76x76mm
    stickiness: super-sticky
    format: standard
  - id: red-76x76-ss
    color: red
    size: 76x76mm
    stickiness: super-sticky
    format: standard
  - id: blue-76x76-ss
    color: blue
    size: 76x76mm
    stickiness: super-sticky
    format: standard

semanticElements:
  - name: Domain Events
    canonical: orange-76x76-ss
    alternatives: [red-76x76-ss]
  - name: Commands
    canonical: blue-76x76-ss
    alternatives: []
```

**Pros:**
- Widely adopted, well-understood
- Good TypeScript parsing libraries (js-yaml, yaml)
- Clean syntax for nested structures
- Comments supported

**Cons:**
- Whitespace-sensitive (can cause errors)
- More verbose than some alternatives
- Needs external dependency

### 2. JSON5

```json5
{
  stickyTypes: [
    {
      id: "orange-76x76-ss",
      color: "orange",
      size: "76x76mm",
      stickiness: "super-sticky",
      format: "standard"
    },
    {
      id: "red-76x76-ss",
      color: "red",
      size: "76x76mm",
      stickiness: "super-sticky",
      format: "standard"
    }
  ],
  semanticElements: [
    {
      name: "Domain Events",
      canonical: "orange-76x76-ss",
      alternatives: ["red-76x76-ss"]
    },
    {
      name: "Commands",
      canonical: "blue-76x76-ss",
      alternatives: []
    }
  ]
}
```

**Pros:**
- JSON with comments and trailing commas
- Familiar to JavaScript developers
- Good parsing library (json5)

**Cons:**
- Less readable than YAML for humans
- Needs external dependency
- More punctuation noise

### 3. TOML

```toml
[[stickyTypes]]
id = "orange-76x76-ss"
color = "orange"
size = "76x76mm"
stickiness = "super-sticky"
format = "standard"

[[stickyTypes]]
id = "red-76x76-ss"
color = "red"
size = "76x76mm"
stickiness = "super-sticky"
format = "standard"

[[semanticElements]]
name = "Domain Events"
canonical = "orange-76x76-ss"
alternatives = ["red-76x76-ss"]

[[semanticElements]]
name = "Commands"
canonical = "blue-76x76-ss"
alternatives = []
```

**Pros:**
- Very readable
- Explicit sections
- Good parsing support (@iarna/toml)

**Cons:**
- Less mainstream than YAML/JSON
- Array-of-tables syntax can be confusing
- Needs external dependency

### 4. Custom DSL

```
sticky orange-76x76-ss {
  color: orange
  size: 76x76mm
  stickiness: super-sticky
  format: standard
}

sticky red-76x76-ss {
  color: red
  size: 76x76mm
  stickiness: super-sticky
  format: standard
}

element "Domain Events" -> orange-76x76-ss [red-76x76-ss]
element "Commands" -> blue-76x76-ss
```

**Pros:**
- Minimal syntax
- Domain-specific, very readable
- No external dependencies (custom parser)

**Cons:**
- Requires writing and maintaining parser
- Less tooling support (syntax highlighting, validation)
- Learning curve for contributors

### 5. TypeScript Configuration

```typescript
export const eventStormingGrammar = {
  stickyTypes: [
    {
      id: "orange-76x76-ss",
      color: "orange",
      size: "76x76mm",
      stickiness: "super-sticky",
      format: "standard"
    },
    {
      id: "red-76x76-ss",
      color: "red",
      size: "76x76mm",
      stickiness: "super-sticky",
      format: "standard"
    }
  ],
  semanticElements: [
    {
      name: "Domain Events",
      canonical: "orange-76x76-ss",
      alternatives: ["red-76x76-ss"]
    },
    {
      name: "Commands",
      canonical: "blue-76x76-ss",
      alternatives: []
    }
  ]
} as const;
```

**Pros:**
- No parsing needed - native TypeScript
- Type safety built-in
- No external dependencies
- IDE support (autocomplete, refactoring)

**Cons:**
- Requires TypeScript compilation
- Less "configuration" feel, more "code"
- Harder for non-developers to edit (though audience is developers)

## Decision

**[To be determined]**

## Consequences

### If YAML
- Add js-yaml dependency
- Create YAML schema for validation
- Provide example config file

### If TypeScript Config
- Create typed interfaces for grammar
- Export as const for immutability
- Simple import in application code

### If Custom DSL
- Implement parser (could be TDD'd)
- Create syntax documentation
- Consider grammar evolution

## Questions Answered

1. **Who will edit this file?** Developers only (for now)
2. **How often will it change?** Often initially, then less frequently
3. **Should it support multiple grammar files?** No - single grammar, different workshop types use different sticky types from same grammar
4. **Do we need runtime reloading?** No - build-time is sufficient initially
5. **Is the substitution model correct?** To be explored during implementation

## Appendix

### Colors
White
Black
Gray
Red: Candy Apple Red
Pink: Positively Pink, Papaya Fizz, Power Pink, Tropical Pink, Guava
Blue: Fresh Mint, Blue Paradise, Aqua Splash, Sea Glass, Washed Denim
Yellow: Canary Yellow, Citron, Sunnyside
Purple: Iris Infusion, Moonstone
Green: Acid Lime, Lucky Green, Limeade
Orange: Vital Orange[37]

### Collections
Beachside Café
Oasis
Summer Joy
Simply Serene
Supernova Neons
Energy Boost
Floral Fantasy
Playful Primaries
Wanderlust Pastels
Poptimistic
Sweet Sprinkles[37]

### Paper ruling
Post-it notes come in both lined and non-lined varieties, with the non-lined variant being the more common of the two.[37]

### Product variety
Varying types of Post-it notes are available on the market that vary in material, functionality, or stickiness.[37] The currently available varieties are listed: Super Sticky Notes, Extreme Notes, Greener Notes, Cube Notes, Recycled Notes, Pop-Up Notes, Assorted Shapes and Size Notes, Notes with a Tab

### Dimensions
The typical Post-it is 3 inches by 3 inches, but a variety of sizes are now offered.[37] The currently available dimensions in inches include:13⁄8 x 17⁄8, 2 x 2, 2.8 x 2.8, 3 x 3, 3 x 5, 3.8 x 7.8, 3.9 x 2.9, 4 x 4, 4 x 6, 5 x 8, and 11 x 11.[37]

### Pads per pack
Post-its are sold in various quantities, ranging from smaller packs with 1 to 6 pads per pack and larger packs that contain from 12 to 36 pads per pack.[37] The currently available quantities are listed: 1, 2, 3, 4, 5, 6, 12, 14, 18, 24, 27, and 36 pads/pack.[37]

### Sheets per pad
The number of sheets per pad also varies, with the typical pad containing 100 sheets.[37] The available sheets per pad include: 30, 45, 50, 70, 75, 90, 100, and 400 sheets per pad.[37]