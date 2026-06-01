# Physics Simulation Website Generation Prompt

This document outlines the systematic prompts and engineering requirements used to build the Physics Simulation Website based on the "Analyzing Energy in Systems" curriculum.

## Objective
Create a unified, educational, and interactive web platform that simulates physics concepts from the HMH "Analyzing Energy in Systems" textbook (Lesson 2.2).

## Core Requirements

### 1. Visual Consistency & Architecture
- **Theme:** Use a "Professional Educational" aesthetic.
  - Primary Color: `#004d71` (Deep Teal/Blue)
  - Secondary Color: `#f9a825` (Amber/Orange)
  - Consistent typography (Sans-serif, e.g., Segoe UI).
- **Structure:**
  - `index.html`: Landing page with a 10-slot grid for simulations. Use card-based UI with thumbnails.
  - Each simulation resides in its own folder: `simulations/[name]/`.
  - Maintainability: Enforce strict separation of concerns—`index.html`, `style.css`, and `script.js` in each folder.
- **Navigation:** Every simulation must have a clear "Back to Home" link.

### 2. Frontpage Logic
- Display high-quality previews for active simulations.
- Include placeholders for future expansion (up to 10 total slots).
- Use a responsive grid layout.

### 3. Simulation Engineering Specs

#### Simulation A: Energy Transformation
- **Concept:** Gravitational Potential Energy (GPE) vs. Kinetic Energy (KE) vs. Thermal Energy.
- **Visuals:** A falling object with a ground line. Real-time dynamic bar charts for energy types.
- **Physics:** 
  - $PE = m \cdot g \cdot h$
  - $KE = \frac{1}{2}m \cdot v^2$
  - Include optional Air Resistance (Drag) that generates Thermal Energy (Heat).
- **Controls:** Sliders for Mass, Initial Height, and Friction Coefficient. Play/Pause/Reset buttons.

#### Simulation B: Elastic Collisions
- **Concept:** Conservation of Momentum and Kinetic Energy.
- **Visuals:** Two balls on a 1D horizontal frictionless track. Data table for momentum and KE.
- **Physics:**
  - $v_1' = \frac{(m_1 - m_2)v_1 + 2m_2v_2}{m_1 + m_2}$
  - $v_2' = \frac{(m_2 - m_1)v_2 + 2m_1v_1}{m_1 + m_2}$
- **Controls:** Sliders for Mass and Initial Velocity for both objects. Play/Pause/Reset buttons.

#### Simulation C: Impulse and Momentum (Safety Engineering)
- **Concept:** The Impulse-Momentum Theorem ($F\Delta t = \Delta p$).
- **Visuals:** A car crashing into a wall. Optional animations for crumple zones and airbags.
- **Physics:** 
  - $Impulse (I) = F \cdot \Delta t = \Delta p$
  - Show how increasing $\Delta t$ significantly reduces the average impact force ($F$).
- **Controls:** 
  - Slider for Initial Velocity.
  - Checkboxes for "Crumple Zone" and "Airbag".
- **Logic:** Calculate $F$ based on $v$, $m$, and the sum of $\Delta t$ bonuses provided by safety features.

## Technical Prompts for Developers

### Prompt 1: The Landing Page
> "Generate a responsive landing page (`index.html`) for a Physics Simulation suite. Use a color palette of #004d71 (primary) and #f9a825 (secondary). Create a grid of 10 simulation cards. The first three cards should be 'Live' and link to specific subfolders. The remaining 7 should be styled as 'Coming Soon' placeholders with relevant physics titles. Ensure the header is professional and the footer contains copyright info."

### Prompt 2: The Energy Transformation Sim
> "Create an interactive falling object simulation. 
> 1. HTML: A canvas-like area for the animation and a control panel with sliders for mass, height, and air resistance.
> 2. CSS: Professional layout with real-time bar charts using colored divs for PE (green), KE (blue), and Heat (red).
> 3. JS: Implement a physics engine using Euler integration. Calculate energy conservation: $Total Energy = PE + KE + Heat$. Ensure the bars update every frame. Handle the collision with the ground correctly."

### Prompt 3: The Impulse and Momentum Sim
> "Design a 'Crash Test' simulation.
> 1. HTML: A track with a car and a wall. Data display for Momentum, Collision Time, and Force.
> 2. CSS: Use transitions to animate car deformation (crumple zone).
> 3. JS: Use the Impulse-Momentum Theorem to calculate impact force. Provide different collision times based on user-selected safety features (None = 0.05s, Crumple Zone = +0.15s, Airbag = +0.10s). Display safety warnings if forces exceed survivability thresholds."

### Prompt 4: The Elastic Collision Sim
> "Develop a 1D elastic collision simulator. 
> 1. HTML: A horizontal track with two circular objects. A table showing Mass, Velocity, Momentum ($mv$), and Kinetic Energy ($\frac{1}{2}mv^2$) for each ball and the system total.
> 2. CSS: Differentiate balls with blue and orange colors. Use a data table for scientific analysis.
> 3. JS: Implement the 1D elastic collision equations. Ensure momentum and KE are conserved perfectly in the calculations. Handle wall reflections and ball-to-ball collision detection."


## Project Structure
```text
/
├── index.html (Frontpage)
├── simulations/
│   ├── energy-transformation/
│   │   ├── index.html
│   │   ├── style.css
│   │   └── script.js
│   └── elastic-collisions/
│       ├── index.html
│       ├── style.css
│       └── script.js
└── prompt.md (This file)
```
