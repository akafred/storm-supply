# TDD Plan: Event Storming Grammar Configuration

## Feature Description
Define Event Storming grammar as a declarative configuration file that can be loaded by the application. The grammar includes colors, their semantic meanings, and substitution rules.

## Test Checklist

- [ ] Should parse empty YAML config
- [ ] Should parse single color definition with name and meaning
- [ ] Should parse multiple color definitions
- [ ] Should parse color with substitution alternatives (single)
- [ ] Should parse color with multiple substitution alternatives
- [ ] Should parse complete Event Storming color grammar
- [ ] Should validate color exists when referenced in substitutions
- [ ] Should reject missing required fields (name)
- [ ] Should provide default empty substitutions list
- [ ] Should detect circular substitution references
- [ ] Should load grammar from file path
- [ ] Should export grammar back to YAML format

## Notes
- YAML structure proposal:
  ```yaml
  colors:
    - name: orange
      meaning: Domain Events
      substitutions: [red]
    - name: blue
      meaning: Commands
      substitutions: []
    - name: red
      meaning: Hotspots
      substitutions: [orange]
  ```
- Focus on parsing and validation logic
- No database, no CRUD UI - just config file + loader
- Standard Event Storming palette provided as default config file
- Substitutions reference color names (strings), validated at load time
- Consider if DSL would be simpler than YAML (can evaluate during implementation)