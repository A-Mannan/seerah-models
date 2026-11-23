# Spec Delta

## Purpose

The Atlas entry puts the real three-dimensional model first and makes all nine fields legible, selectable and enterable by touch, keyboard and pointer without relying on hover or invented promotional content.

## ADDED Requirements

### Requirement: Dominant selected field

The Atlas gate SHALL present one selected field as the dominant visual surface, with its real existing model image, name, date/year and place descriptor, and a single clearly labelled entry action.

#### Scenario: Desktop selection
- **WHEN** the gate opens at 1440×900
- **THEN** one real model view occupies the dominant stage area, a chronological register shows all nine fields, and the primary entry action opens the field currently displayed

#### Scenario: Selected row and action agree
- **WHEN** the visitor selects a different field in the register
- **THEN** the stage, name, year, place descriptor and primary entry destination all update to that same field

### Requirement: Chronological register

The gate SHALL expose all nine live fields in their historical order as directly focusable links, each with its English name, Arabic name and date/year.

#### Scenario: Keyboard traversal
- **WHEN** the visitor moves through the register with Tab
- **THEN** every field is reachable in order, receives visible focus, and can be opened with Enter without selecting it first

#### Scenario: Touch identification
- **WHEN** the gate is viewed at 390×844 or 320×640
- **THEN** all nine fields remain identifiable and reachable by touch, with no information available only on hover and no clipped or hidden row

### Requirement: No invented editorial content

The gate SHALL contain no fabricated testimonial, metric, feature section, pricing, count, availability claim or placeholder for a future field.

#### Scenario: Content inspection
- **WHEN** the gate is reviewed at any supported viewport
- **THEN** every statement refers to an existing model, an existing ledger-backed label or a real navigation action

### Requirement: Responsive and reversible state

The gate SHALL preserve its selected field, language, focus and deep-link behaviour across viewport changes, and SHALL provide a working direct route for every model.

#### Scenario: Viewport change
- **WHEN** the viewport is resized from desktop to portrait while a field is selected
- **THEN** the same field remains selected and its entry action still opens the correct route

#### Scenario: Direct route fallback
- **WHEN** a visitor opens a generated model route directly rather than through the gate
- **THEN** the model boots without requiring the gate to have been visited

### Requirement: Truthful loading and failure presentation

The gate and model shell SHALL not show a broken hero, blank stage or apparently loaded model while its required asset or scene is unavailable.

#### Scenario: Image or model failure
- **WHEN** a gate image or model boot fails
- **THEN** the visitor sees an honest fallback or error with a retry or return path, and no claim that the missing experience is ready