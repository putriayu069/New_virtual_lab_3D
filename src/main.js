
import './styles/style.css';
import { createLaboratoryScene } from './scenes/LaboratoryScene.js';

const app = document.querySelector('#app');

app.innerHTML = `
  <header class="header">
    <div class="logo">Virtual Lab 3D</div>
    <div class="subtitle">Computer Laboratory</div>
  </header>

  <main class="laboratory-container">
    <div id="laboratory"></div>

    <div class="info-panel">
      <h2>Virtual Computer Laboratory</h2>
      <p>Jelajahi laboratorium komputer dalam lingkungan 3D.</p>

      <div class="controls-info">
        <span>🖱️ Klik dan geser untuk memutar</span>
        <span>🔍 Scroll untuk zoom</span>
        <span>↔️ Klik kanan untuk menggeser</span>
      </div>
    </div>
  </main>
`;

const container = document.querySelector('#laboratory');

createLaboratoryScene(container);
