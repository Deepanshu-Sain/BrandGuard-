# BrandGuard – Automated Design Governance + Pattern Generation

**BrandGuard** is a first-of-its-kind in-editor "Design Governance Engine" for Adobe Express that audits designs in real time for brand compliance, accessibility, and content issues.

## Features

### 🎯 Design Health Score (0–100)
Transparent, weighted scoring system:
- **Brand Compliance** (40%): Color and font violations
- **Accessibility** (25%): WCAG AA contrast ratio compliance
- **Layout** (15%): Layout quality (stubbed OK for MVP)
- **Copy/Tone** (10%): Banned words detection
- **Asset Integrity** (10%): Asset quality (stubbed OK for MVP)

### 🔍 Layer-Level Violation Detection
- Traverses full document node tree
- Detects off-brand colors, unauthorized fonts, low contrast text, and banned words
- Returns structured, severity-sorted violations mapped to individual layers

### ⚡ One-Click Auto-Fix
- Fix individual violations or all violations in batch
- Automatically replaces colors with brand-approved alternatives
- Updates fonts to brand font stack
- Adjusts contrast to meet WCAG AA standards
- Recomputes score post-fix

### 🎨 Pattern Powerhouse
- Select any icon/logo layer
- Generate SVG pattern backgrounds instantly
- Pattern types: Grid (fully implemented), Brick/Scatter (stubbed → grid fallback)
- Export-ready, crisp SVG output

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Adobe Express Add-on development environment

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd BrandGuard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the project**
   ```bash
   npm run build
   ```

4. **Development mode**
   ```bash
   npm run dev
   ```

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for Adobe Express Add-on integration.

## Demo Script (< 3 minutes)

### Step 1: Load Brand Rules (30 seconds)
1. Open Adobe Express with a sample design
2. Launch BrandGuard add-on
3. Observe default brand rules loaded (Acme Corp)
4. Optionally upload custom brand rules JSON

### Step 2: View Design Health Score (30 seconds)
1. BrandGuard automatically scans the document
2. Display shows Design Health Score (e.g., 45/100)
3. Breakdown shows:
   - Brand Compliance: 20/40 (color violations)
   - Accessibility: 10/25 (contrast issues)
   - Layout: 15/15 ✓
   - Copy/Tone: 5/10 (banned words)
   - Asset Integrity: 10/10 ✓

### Step 3: Review Violations (45 seconds)
1. Violations list shows:
   - "Off-Brand Color" on Header Text layer (Critical)
   - "Unauthorized Font" on Header Text layer (Critical)
   - "Low Contrast" on Body Text layer (Critical)
   - "Banned Word: lorem" on Body Text layer (Warning)
2. Click on violation → highlights layer in Adobe Express
3. Show layer mapping is accurate

### Step 4: Auto-Fix Demonstration (45 seconds)
1. Click "Fix" on color violation → color changes to brand primary (#0066CC)
2. Click "Fix" on font violation → font changes to Helvetica Neue
3. Click "Fix" on contrast violation → text color adjusted
4. Click "Fix All" → all fixable violations resolved
5. **Score improves from 45 → 85** (visible improvement!)

### Step 5: Pattern Generation (30 seconds)
1. Select logo/icon layer
2. Choose pattern type: Grid
3. Adjust scale: 1.0x, opacity: 30%
4. Click "Generate Pattern"
5. **Instant SVG pattern background created!** (wow factor)

## Architecture

### File Structure
```
src/
 ├── core/              # Core business logic
 │   ├── rules.ts       # Brand rules engine
 │   ├── scoring.ts     # Design Health Score algorithm
 │   ├── violations.ts  # Violation detection
 │   ├── autofix.ts     # Auto-fix logic
 │   └── patternGenerator.ts  # SVG pattern generation
 ├── adobe/             # Adobe API wrappers
 │   ├── documentApi.ts # Document API wrappers
 │   └── domWalker.ts   # DOM traversal utilities
 ├── ui/                # React UI components
 │   ├── panel.tsx      # Main panel
 │   ├── scoreDisplay.tsx
 │   ├── violationsList.tsx
 │   ├── patternControls.tsx
 │   └── styles.css
 ├── data/              # Sample data
 │   └── sampleBrand.json
 └── index.ts           # Entry point
```

### Technology Stack
- **Language**: TypeScript (strict mode)
- **UI Framework**: React 18
- **Build Tool**: Vite
- **Persistence**: localStorage
- **Dependencies**: `color-contrast-checker` for WCAG validation

## Technical Specifications

### Brand Rules Schema
```typescript
interface BrandRules {
  brandName: string;
  colors: {
    allowed: string[];      // Hex codes
    forbidden: string[];     // Hex codes
    primary: string;         // Primary brand color
  };
  fonts: {
    allowed: string[];       // Font family names
    forbidden: string[];     // Font family names
    primary: string;         // Primary brand font
  };
  contrast: {
    text: number;           // WCAG AA: 4.5
    largeText: number;      // WCAG AA: 3.0
  };
  bannedWords: string[];    // Words to flag
}
```

### Error Handling
- All Adobe API calls wrapped in try/catch
- localStorage quota checks with graceful fallback
- JSON schema validation before use
- SVG XML validation before insertion
- Layer existence checks before read/write operations

## Development

### Git Commit Strategy
Each feature = one atomic commit:
- Format: `type(scope): description`
- Types: `feat`, `fix`, `docs`, `chore`, `test`
- Scopes: `core`, `adobe`, `ui`, `data`, `config`, `glue`

### Code Quality
- TypeScript strict mode enabled
- Zero `any` types
- Comprehensive error handling
- All async calls wrapped in try/catch

## Success Criteria

✅ Score improves visibly after auto-fix (demo-able)  
✅ Violations clearly mapped to layers (clickable)  
✅ Pattern generator creates instant visual impact  
✅ UI clean, responsive, professional (Spectrum-aligned)  
✅ Demo runs smoothly in < 3 minutes  
✅ Repo builds and runs in < 5 minutes  

## License

MIT License - Hackathon Submission

## Team

- **Developer A**: Core Logic & Adobe API
- **Developer B**: UI & Presentation

---

**Built in 24 hours for Adobe Express Hackathon**
