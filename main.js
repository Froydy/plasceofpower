document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch('/api/data');
    if (!res.ok) throw new Error('Network response was not ok');
    const data = await res.json();
    
    window._mainScheduleData = data.scheduleMain;
    window._summerScheduleData = data.scheduleSummer;
    window._trainersData = data.trainers;
    
    // 1. Render Pricing
    const pricingGrid = document.getElementById('pricingGrid');
    if (pricingGrid) {
      pricingGrid.innerHTML = data.pricing.map((p, i) => `
        <div class="price-card${p.isPopular ? ' popular' : ''} reveal-scale" data-delay="${i * 100}">
          ${p.isPopular ? '<div class="popular-ribbon"></div>' : ''}
          <div class="price-badge">${p.badge}</div>
          <div class="price-tag">
            <span class="price-amount">${p.amount}</span>
            <span class="price-curr">${p.curr}</span>
          </div>
          <ul class="price-features">
            ${p.features.map(f => `<li>${f}</li>`).join('')}
          </ul>
          <a href="${p.btnHref}" target="_blank" rel="noopener" class="btn ${p.isPopular ? 'btn-primary' : 'btn-outline'} price-btn">${p.btnText}</a>
        </div>
      `).join('');
    }
    
    // 2. Render Trainers
    const trainersGrid = document.getElementById('trainersGrid');
    if (trainersGrid) {
      let delay = 0;
      const trainersList = Object.entries(data.trainers).map(([id, t]) => ({ id, ...t }));
      trainersList.sort((a, b) => (a.order || 0) - (b.order || 0));

      trainersGrid.innerHTML = trainersList.map(t => {
        const id = t.id;
        const photo = t.images && t.images[0] ? t.images[0] : '';
        const d = delay;
        delay += 50;
        if(delay > 500) delay = 0;
        return `
          <div class="trainer-card reveal-up" data-delay="${d}">
            <div class="trainer-photo">
              <img src="${photo}" alt="${t.name} — ${t.role}" loading="lazy" decoding="async">
              <div class="trainer-overlay">
                <a href="${t.instagram ? 'https://instagram.com/' + t.instagram.replace('@','') : 'https://www.instagram.com/place_of_power.odesa/'}" target="_blank" rel="noopener" class="trainer-insta">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
              </div>
            </div>
            <div class="trainer-info">
              <h3 class="trainer-name">${t.name}</h3>
              <span class="trainer-role">${t.role}</span>
              <button class="btn btn-outline trainer-more-btn" data-trainer="${id}" style="margin-top: 1rem; width: 100%; padding: 0.5rem; font-size: 0.85rem;">Про тренера</button>
            </div>
          </div>
        `;
      }).join('');
    }
    
    // 3. Render Gallery
    const galleryGrid = document.getElementById('galleryGrid');
    if (galleryGrid) {
      const isSummer = window.location.pathname.includes('summer.html');
      const galleryData = isSummer ? data.gallerySummer : data.galleryMain;
      
      const getLabel = (cat) => {
        if (cat === 'gym') return 'Зал';
        if (cat === 'group') return 'Групові тренування';
        if (cat === 'bar') return 'Бар';
        if (cat === 'sauna') return 'Солярій';
        if (cat === 'reception') return 'Рецепція';
        return 'Літній майданчик';
      };

      galleryGrid.innerHTML = galleryData.map(g => {
        const label = g.label || getLabel(g.cat);
        const alt = g.alt || getLabel(g.cat);
        return `
        <div class="gal-item" data-cat="${g.cat}">
          <img src="${g.src}" alt="${alt}" loading="lazy" decoding="async" />
          <div class="gal-item-overlay"><span>${label.toUpperCase()}</span></div>
        </div>
        `;
      }).join('');
    }
    
    // 4. Render Videos
    const videoTrack = document.getElementById('videoTrack');
    if (videoTrack) {
      const isSummer = window.location.pathname.includes('summer.html') || document.getElementById('summerTitle');
      const videosData = isSummer ? data.videosSummer : data.videosMain;
      if (videosData && videosData.length > 0) {
        videoTrack.innerHTML = videosData.map(v => `
          <div class="video-slide" data-video="${v.videoId}">
            <div class="video-thumb">
              <img src="https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg" alt="Video" loading="lazy" decoding="async">
              <button class="play-btn" aria-label="Відтворити відео">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
            </div>
          </div>
        `).join('');
      }
    }
    
  } catch (err) {
    console.error('Error fetching dynamic data:', err);
  } finally {
    // Finally load the original script so event listeners bind to the injected elements
    const script = document.createElement('script');
    script.src = 'main_orig.js?v=2';
    document.body.appendChild(script);
  }
});
